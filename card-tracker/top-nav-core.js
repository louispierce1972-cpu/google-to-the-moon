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
    const PROMOTE_MIN_CLICKS = 20;
    const PROMOTE_LEAD = 20;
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

    function dedupeViews(list) {
        if (!Array.isArray(list)) return [];
        const seen = new Set();
        const out = [];
        for (let i = 0; i < list.length; i++) {
            const v = list[i];
            if (typeof v === 'string' && v && !seen.has(v)) {
                seen.add(v);
                out.push(v);
            }
        }
        return out;
    }

    function resetUsage() {
        return { days: {}, lastAt: {}, todayOrder: { day: '', views: [] }, weekOrder: [] };
    }

    function normalizeUsage(raw) {
        const out = resetUsage();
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

        if (raw.todayOrder && typeof raw.todayOrder === 'object') {
            const dKey = typeof raw.todayOrder.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.todayOrder.day)
                ? raw.todayOrder.day
                : '';
            out.todayOrder = { day: dKey, views: dedupeViews(raw.todayOrder.views) };
        }

        if (Array.isArray(raw.weekOrder)) {
            out.weekOrder = dedupeViews(raw.weekOrder);
        }

        return out;
    }

    function pruneUsage(usage, now, retentionDays = RETENTION_DAYS) {
        const todayKey = formatDayKey(now);
        const norm = normalizeUsage(usage);
        const nextDays = {};
        const activeViews = new Set();
        Object.entries(norm.days).forEach(([dayKey, counts]) => {
            const age = diffDays(todayKey, dayKey);
            if (age >= 0 && age < retentionDays) {
                nextDays[dayKey] = counts;
                Object.keys(counts).forEach(v => activeViews.add(v));
            }
        });
        const orderAge = norm.todayOrder.day ? diffDays(todayKey, norm.todayOrder.day) : -1;
        const nextTodayOrder = (orderAge >= 0 && orderAge < retentionDays)
            ? { day: norm.todayOrder.day, views: norm.todayOrder.views.filter(v => activeViews.has(v)) }
            : { day: '', views: [] };
        return {
            days: nextDays,
            lastAt: norm.lastAt,
            todayOrder: nextTodayOrder,
            weekOrder: norm.weekOrder.filter(v => activeViews.has(v)),
        };
    }

    function buildOrderMap(canonicalOrder) {
        const orderMap = new Map();
        if (Array.isArray(canonicalOrder)) {
            canonicalOrder.forEach((v, idx) => orderMap.set(v, idx));
        }
        return orderMap;
    }

    function aggregateStats(norm, todayKey, windowDays, decay, allowed) {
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
        return agg;
    }

    function compareNatural(a, b, orderMap, mode) {
        if (mode === 'today') {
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
    }

    /** Promotes an entry upward only when > minClicks AND ahead of its upper neighbor by > lead. */
    function bubblePromoteOrder(orderViews, getCount, minClicks, lead) {
        const arr = [...orderViews];
        for (let i = 1; i < arr.length; i++) {
            let pos = i;
            const cur = arr[pos];
            const curCount = getCount(cur);
            if (curCount <= minClicks) continue;
            while (pos > 0) {
                const above = arr[pos - 1];
                if ((curCount - getCount(above)) <= lead) break;
                arr[pos - 1] = cur;
                arr[pos] = above;
                pos--;
            }
        }
        return arr;
    }

    function reconcileActiveOrder(seedViews, activeItems, getCount, orderMap, mode, minClicks, lead) {
        const activeByView = new Map(activeItems.map(item => [item.view, item]));
        const kept = [];
        const seen = new Set();
        (seedViews || []).forEach(v => {
            if (activeByView.has(v) && !seen.has(v)) {
                seen.add(v);
                kept.push(v);
            }
        });
        const additions = activeItems
            .filter(item => !seen.has(item.view))
            .sort((a, b) => compareNatural(a, b, orderMap, mode))
            .map(item => item.view);
        return bubblePromoteOrder([...kept, ...additions], getCount, minClicks, lead);
    }

    function resolveOrderThreshold(opts) {
        const minClicks = Number.isFinite(opts.minPromoteClicks) ? opts.minPromoteClicks : PROMOTE_MIN_CLICKS;
        const lead = Number.isFinite(opts.promoteLead) ? opts.promoteLead : PROMOTE_LEAD;
        return { minClicks, lead };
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
        const windowDays = Number.isFinite(opts.windowDays) ? Math.max(1, opts.windowDays) : WINDOW_DAYS;
        const decay = Number.isFinite(opts.decay) ? opts.decay : DAY_DECAY;
        const { minClicks, lead } = resolveOrderThreshold(opts);
        const orderMap = buildOrderMap(opts.canonicalOrder);
        const cleaned = pruneUsage(usage, now, opts.retentionDays || RETENTION_DAYS);

        // Preserve existing display order before incrementing so clicks 1..20 stay put
        const preStats = aggregateStats(cleaned, todayKey, windowDays, decay, allowed);
        const preAll = [...preStats.values()];
        const preTodaySeed = cleaned.todayOrder.day === todayKey && cleaned.todayOrder.views.length > 0
            ? cleaned.todayOrder.views
            : preAll.filter(x => x.todayCount > 0).sort((a, b) => compareNatural(a, b, orderMap, 'today')).map(x => x.view);
        const preWeekSeed = cleaned.weekOrder.length > 0
            ? cleaned.weekOrder
            : preAll.filter(x => x.weekCount > 0).sort((a, b) => compareNatural(a, b, orderMap, '7d')).map(x => x.view);

        const prevDay = cleaned.days[todayKey] || {};
        const nextDay = { ...prevDay, [view]: (prevDay[view] || 0) + 1 };
        const nextDays = { ...cleaned.days, [todayKey]: nextDay };
        const nextLastAt = { ...cleaned.lastAt, [view]: now.getTime() };

        const postStats = aggregateStats({ days: nextDays, lastAt: nextLastAt }, todayKey, windowDays, decay, allowed);
        const postAll = [...postStats.values()];
        const nextTodayViews = reconcileActiveOrder(
            preTodaySeed,
            postAll.filter(x => x.todayCount > 0),
            v => postStats.get(v)?.todayCount || 0,
            orderMap, 'today', minClicks, lead
        );
        const nextWeekViews = reconcileActiveOrder(
            preWeekSeed,
            postAll.filter(x => x.weekCount > 0),
            v => postStats.get(v)?.weekCount || 0,
            orderMap, '7d', minClicks, lead
        );

        return {
            days: nextDays,
            lastAt: nextLastAt,
            todayOrder: { day: todayKey, views: nextTodayViews },
            weekOrder: nextWeekViews,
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
        const { minClicks, lead } = resolveOrderThreshold(opts);
        const allowed = opts.allowedViews;
        const orderMap = buildOrderMap(opts.canonicalOrder);

        const norm = normalizeUsage(usage);
        const agg = aggregateStats(norm, todayKey, windowDays, decay, allowed);
        const items = [...agg.values()].filter(item => item.score > 0);

        let ordered;
        if (mode === 'today') {
            const todayActive = items.filter(x => x.todayCount > 0);
            const todaySeed = norm.todayOrder.day === todayKey ? norm.todayOrder.views : [];
            const activeViews = reconcileActiveOrder(
                todaySeed, todayActive, v => agg.get(v)?.todayCount || 0,
                orderMap, 'today', minClicks, lead
            );
            const prevOnly = items
                .filter(x => x.todayCount === 0)
                .sort((a, b) => compareNatural(a, b, orderMap, 'today'));
            ordered = [...activeViews.map(v => agg.get(v)), ...prevOnly];
        } else {
            const weekActive = items.filter(x => x.weekCount > 0);
            const weekViews = reconcileActiveOrder(
                norm.weekOrder, weekActive, v => agg.get(v)?.weekCount || 0,
                orderMap, '7d', minClicks, lead
            );
            ordered = weekViews.map(v => agg.get(v));
        }

        return ordered
            .slice(0, limit)
            .map(item => ({
                ...item,
                displayCount: mode === '7d' ? item.weekCount : item.todayCount,
                isToday: item.todayCount > 0,
            }));
    }

    function mergeUsage(baseUsage, incomingUsage, now) {
        const refNow = now instanceof Date ? now : new Date(now || Date.now());
        const todayKey = formatDayKey(refNow);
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

        const todayOrderSeed = a.todayOrder.day === todayKey
            ? a.todayOrder.views
            : (b.todayOrder.day === todayKey ? b.todayOrder.views : []);
        const weekOrderSeed = dedupeViews([...(a.weekOrder || []), ...(b.weekOrder || [])]);

        const pruned = pruneUsage({
            days: mergedDays,
            lastAt: mergedLastAt,
            todayOrder: { day: todayOrderSeed.length ? todayKey : '', views: todayOrderSeed },
            weekOrder: weekOrderSeed,
        }, refNow);

        const stats = aggregateStats(pruned, todayKey, WINDOW_DAYS, DAY_DECAY, null);
        const all = [...stats.values()];
        const orderMap = new Map();
        return {
            ...pruned,
            todayOrder: {
                day: pruned.todayOrder.day || (all.some(x => x.todayCount > 0) ? todayKey : ''),
                views: reconcileActiveOrder(
                    pruned.todayOrder.views,
                    all.filter(x => x.todayCount > 0),
                    v => stats.get(v)?.todayCount || 0,
                    orderMap, 'today', PROMOTE_MIN_CLICKS, PROMOTE_LEAD
                ),
            },
            weekOrder: reconcileActiveOrder(
                pruned.weekOrder,
                all.filter(x => x.weekCount > 0),
                v => stats.get(v)?.weekCount || 0,
                orderMap, '7d', PROMOTE_MIN_CLICKS, PROMOTE_LEAD
            ),
        };
    }

    return {
        STORAGE_KEY,
        MODE_STORAGE_KEY,
        MAX_TOP,
        WINDOW_DAYS,
        WEEK_DAYS,
        RETENTION_DAYS,
        DAY_DECAY,
        PROMOTE_MIN_CLICKS,
        PROMOTE_LEAD,
        formatDayKey,
        normalizeUsage,
        pruneUsage,
        resetUsage,
        recordVisit,
        computeTopSections,
        mergeUsage,
    };
});
