/* ═══════════════════════════════════════════════════════════════════
 * TOP NAV CORE — Daily & 7-day Top 5 sidebar sections tracker (no DOM).
 * Tracks per-day navigation hits and ranks up to MAX_TOP sections.
 * Default 'today' mode puts today's clicks strictly first (daily mini-stats)
 * and optionally backfills remaining slots (<5) from recent days.
 * ═══════════════════════════════════════════════════════════════════ */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.TopNavCore = factory();
})(typeof window !== 'undefined' ? window : globalThis, function () {
    'use strict';

    const STORAGE_KEY = 'ct_nav_usage_v1';
    const MODE_STORAGE_KEY = 'ct_nav_top_mode_v1';
    const MAX_TOP = 5;
    const WINDOW_DAYS = 14;
    const WEEK_DAYS = 7;
    const RETENTION_DAYS = 30;
    const DAY_DECAY = 0.7;
    const MS_PER_DAY = 86400000;

    function formatDayKey(date) {
        const d = date instanceof Date ? date : new Date(date || Date.now());
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    function parseDayKeyUtcMs(key) {
        if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return NaN;
        const [y, m, d] = key.split('-').map(Number);
        return Date.UTC(y, m - 1, d);
    }

    function diffDays(todayKey, dayKey) {
        const t = parseDayKeyUtcMs(todayKey);
        const d = parseDayKeyUtcMs(dayKey);
        if (!Number.isFinite(t) || !Number.isFinite(d)) return Infinity;
        return Math.round((t - d) / MS_PER_DAY);
    }

    function normalizeUsage(raw) {
        const out = { days: {}, lastAt: {} };
        if (!raw || typeof raw !== 'object') return out;

        if (raw.days && typeof raw.days === 'object') {
            Object.entries(raw.days).forEach(([dayKey, counts]) => {
                if (!/^\d{4}-\d{2}-\d{2}$/.test(dayKey) || !counts || typeof counts !== 'object') return;
                const cleanCounts = {};
                Object.entries(counts).forEach(([view, val]) => {
                    const n = Number(val);
                    if (view && Number.isFinite(n) && n > 0) cleanCounts[view] = Math.floor(n);
                });
                if (Object.keys(cleanCounts).length > 0) out.days[dayKey] = cleanCounts;
            });
        }

        if (raw.lastAt && typeof raw.lastAt === 'object') {
            Object.entries(raw.lastAt).forEach(([view, ts]) => {
                const n = Number(ts);
                if (view && Number.isFinite(n) && n > 0) out.lastAt[view] = n;
            });
        }
        return out;
    }

    function pruneUsage(usage, now, retentionDays = RETENTION_DAYS) {
        const todayKey = formatDayKey(now);
        const norm = normalizeUsage(usage);
        const nextDays = {};
        Object.entries(norm.days).forEach(([dayKey, counts]) => {
            const age = diffDays(todayKey, dayKey);
            if (age >= 0 && age < retentionDays) {
                nextDays[dayKey] = counts;
            }
        });
        return { days: nextDays, lastAt: norm.lastAt };
    }

    function recordVisit(usage, view, options) {
        if (!view || typeof view !== 'string') return normalizeUsage(usage);
        const opts = options || {};
        const allowed = opts.allowedViews;
        if (allowed && !(allowed instanceof Set ? allowed.has(view) : allowed.includes(view))) {
            return normalizeUsage(usage);
        }

        const now = opts.now instanceof Date ? opts.now : new Date(opts.now || Date.now());
        const todayKey = formatDayKey(now);
        const cleaned = pruneUsage(usage, now, opts.retentionDays || RETENTION_DAYS);
        const prevDay = cleaned.days[todayKey] || {};
        const nextDay = { ...prevDay, [view]: (prevDay[view] || 0) + 1 };

        return {
            days: { ...cleaned.days, [todayKey]: nextDay },
            lastAt: { ...cleaned.lastAt, [view]: now.getTime() },
        };
    }

    function computeTopSections(usage, options) {
        const opts = options || {};
        const now = opts.now instanceof Date ? opts.now : new Date(opts.now || Date.now());
        const todayKey = formatDayKey(now);
        const mode = opts.mode === '7d' ? '7d' : 'today';
        const limit = Number.isFinite(opts.limit) ? Math.max(0, opts.limit) : MAX_TOP;
        const windowDays = Number.isFinite(opts.windowDays)
            ? Math.max(1, opts.windowDays)
            : (mode === '7d' ? WEEK_DAYS : WINDOW_DAYS);
        const decay = Number.isFinite(opts.decay) ? opts.decay : DAY_DECAY;
        const allowed = opts.allowedViews;
        const orderMap = new Map();
        if (Array.isArray(opts.canonicalOrder)) {
            opts.canonicalOrder.forEach((v, idx) => orderMap.set(v, idx));
        }

        const norm = normalizeUsage(usage);
        const agg = new Map();

        Object.entries(norm.days).forEach(([dayKey, counts]) => {
            const age = diffDays(todayKey, dayKey);
            if (age < 0 || age >= windowDays) return;
            const weight = Math.pow(decay, age);

            Object.entries(counts).forEach(([view, count]) => {
                if (allowed && !(allowed instanceof Set ? allowed.has(view) : allowed.includes(view))) return;
                if (!count || count <= 0) return;
                const prev = agg.get(view) || {
                    view,
                    score: 0,
                    totalCount: 0,
                    todayCount: 0,
                    weekCount: 0,
                    lastAt: norm.lastAt[view] || 0,
                };
                prev.score += count * weight;
                prev.totalCount += count;
                if (age === 0) prev.todayCount += count;
                if (age < WEEK_DAYS) prev.weekCount += count;
                agg.set(view, prev);
            });
        });

        return [...agg.values()]
            .filter(item => item.score > 0)
            .sort((a, b) => {
                if (mode === 'today') {
                    // Today's clicks strictly lead today's mini-stats; prior days fill remaining slots.
                    if (b.todayCount !== a.todayCount) return b.todayCount - a.todayCount;
                    const diffScore = b.score - a.score;
                    if (Math.abs(diffScore) > 1e-9) return diffScore;
                } else {
                    if (b.weekCount !== a.weekCount) return b.weekCount - a.weekCount;
                    if (b.todayCount !== a.todayCount) return b.todayCount - a.todayCount;
                }
                if (b.lastAt !== a.lastAt) return b.lastAt - a.lastAt;
                const oa = orderMap.has(a.view) ? orderMap.get(a.view) : 999;
                const ob = orderMap.has(b.view) ? orderMap.get(b.view) : 999;
                return oa - ob;
            })
            .slice(0, limit)
            .map(item => ({
                ...item,
                displayCount: mode === '7d' ? item.weekCount : item.todayCount,
                isToday: item.todayCount > 0,
            }));
    }

    function mergeUsage(baseUsage, incomingUsage, now) {
        const a = normalizeUsage(baseUsage);
        const b = normalizeUsage(incomingUsage);
        const mergedDays = { ...a.days };

        Object.entries(b.days).forEach(([dayKey, counts]) => {
            const existing = mergedDays[dayKey] || {};
            const nextDay = { ...existing };
            Object.entries(counts).forEach(([view, count]) => {
                nextDay[view] = Math.max(nextDay[view] || 0, count);
            });
            mergedDays[dayKey] = nextDay;
        });

        const mergedLastAt = { ...a.lastAt };
        Object.entries(b.lastAt).forEach(([view, ts]) => {
            mergedLastAt[view] = Math.max(mergedLastAt[view] || 0, ts);
        });

        return pruneUsage({ days: mergedDays, lastAt: mergedLastAt }, now || new Date());
    }

    return {
        STORAGE_KEY,
        MODE_STORAGE_KEY,
        MAX_TOP,
        WINDOW_DAYS,
        WEEK_DAYS,
        RETENTION_DAYS,
        DAY_DECAY,
        formatDayKey,
        normalizeUsage,
        pruneUsage,
        recordVisit,
        computeTopSections,
        mergeUsage,
    };
});
