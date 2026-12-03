/* ═══════════════════════════════════════════
 * NOTES FLAGS — pure helpers for the Notes journal (no DOM).
 *   analyze(title) → { cc, label, manual }  country detection for note titles
 *   countCards(text) → number               card numbers inside a note
 *   flagUrl(cc) → string|null               flag image (same CDN as isoToFlag in app.js)
 * Flags are rendered as images because Windows does not draw flag emoji.
 * ═══════════════════════════════════════════ */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.NotesFlags = factory();
})(typeof window !== 'undefined' ? window : globalThis, function () {
    'use strict';

    const ISO2 = new Set(('AD AE AF AG AI AL AM AO AR AT AU AW AZ BA BB BD BE BF BG BH BI BJ BM BN BO BR BS BT BW BY BZ '
        + 'CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE GH GI '
        + 'GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC '
        + 'LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM '
        + 'PA PE PG PH PK PL PR PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ '
        + 'TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VN VU WS YE ZA ZM ZW').split(' '));

    // Uppercase 2-letter tokens that are far more often words/abbreviations than countries.
    const STOP2 = new Set(['OK', 'NO', 'ID', 'IT', 'AM', 'PM', 'TV', 'PC', 'AI', 'ME', 'IS', 'TO', 'CC', 'MC', 'AD', 'MO', 'BY']);
    const ALIAS2 = { UK: 'GB' };

    const ISO3 = {
        USA: 'US', CAN: 'CA', ESP: 'ES', JPN: 'JP', GBR: 'GB', DEU: 'DE', FRA: 'FR', ITA: 'IT', MEX: 'MX', BRA: 'BR',
        AUS: 'AU', NLD: 'NL', POL: 'PL', TUR: 'TR', KOR: 'KR', IND: 'IN', CHE: 'CH', SWE: 'SE', NOR: 'NO', DNK: 'DK',
        FIN: 'FI', IRL: 'IE', PRT: 'PT', AUT: 'AT', BEL: 'BE', CZE: 'CZ', ROU: 'RO', HUN: 'HU', GRC: 'GR', ISR: 'IL',
        ARE: 'AE', SGP: 'SG', NZL: 'NZ', ZAF: 'ZA', ARG: 'AR', CHL: 'CL', COL: 'CO', UKR: 'UA', KAZ: 'KZ', THA: 'TH',
    };

    // Country names (lowercase). Multi-word names are matched as phrases.
    const NAMES = {
        'canada': 'CA', 'spain': 'ES', 'españa': 'ES', 'espana': 'ES', 'united states': 'US', 'america': 'US',
        'japan': 'JP', 'united kingdom': 'GB', 'great britain': 'GB', 'england': 'GB', 'britain': 'GB',
        'germany': 'DE', 'deutschland': 'DE', 'france': 'FR', 'italy': 'IT', 'mexico': 'MX', 'brazil': 'BR',
        'australia': 'AU', 'netherlands': 'NL', 'holland': 'NL', 'poland': 'PL', 'turkey': 'TR', 'türkiye': 'TR',
        'south korea': 'KR', 'korea': 'KR', 'india': 'IN', 'switzerland': 'CH', 'sweden': 'SE', 'norway': 'NO',
        'denmark': 'DK', 'finland': 'FI', 'ireland': 'IE', 'portugal': 'PT', 'austria': 'AT', 'belgium': 'BE',
        'czechia': 'CZ', 'romania': 'RO', 'hungary': 'HU', 'greece': 'GR', 'israel': 'IL', 'emirates': 'AE',
        'singapore': 'SG', 'new zealand': 'NZ', 'south africa': 'ZA', 'argentina': 'AR', 'chile': 'CL',
        'colombia': 'CO', 'ukraine': 'UA', 'kazakhstan': 'KZ', 'thailand': 'TH', 'hong kong': 'HK', 'taiwan': 'TW',
        'канада': 'CA', 'испания': 'ES', 'сша': 'US', 'америка': 'US', 'япония': 'JP', 'великобритания': 'GB',
        'англия': 'GB', 'британия': 'GB', 'германия': 'DE', 'франция': 'FR', 'италия': 'IT', 'мексика': 'MX',
        'бразилия': 'BR', 'австралия': 'AU', 'нидерланды': 'NL', 'голландия': 'NL', 'польша': 'PL', 'турция': 'TR',
        'корея': 'KR', 'индия': 'IN', 'швейцария': 'CH', 'швеция': 'SE', 'норвегия': 'NO', 'дания': 'DK',
        'финляндия': 'FI', 'ирландия': 'IE', 'португалия': 'PT', 'австрия': 'AT', 'бельгия': 'BE', 'чехия': 'CZ',
        'румыния': 'RO', 'венгрия': 'HU', 'греция': 'GR', 'израиль': 'IL', 'оаэ': 'AE', 'сингапур': 'SG',
        'украина': 'UA', 'казахстан': 'KZ', 'таиланд': 'TH',
    };
    const NAME_RES = Object.keys(NAMES)
        .sort((a, b) => b.length - a.length)
        .map(n => [new RegExp('(?:^|[^\\p{L}])' + n.replace(/ /g, '\\s+') + '(?=$|[^\\p{L}])', 'iu'), NAMES[n]]);

    const LEAD_FLAG = /^\s*([\u{1F1E6}-\u{1F1FF}])([\u{1F1E6}-\u{1F1FF}])\s*/u;
    const LEAD_EMOJI = /^\s*\p{Extended_Pictographic}/u;
    const RI_BASE = 0x1F1E6;

    function fromRegional(a, b) {
        return String.fromCharCode(65 + a.codePointAt(0) - RI_BASE, 65 + b.codePointAt(0) - RI_BASE);
    }

    /** Earliest country mention in `text` → ISO-2, or null. */
    function detect(text) {
        let best = null;
        const take = (idx, cc) => { if (cc && (!best || idx < best.idx)) best = { idx, cc }; };
        const tok = /[A-Za-z]+/g;
        let m;
        while ((m = tok.exec(text))) {
            const w = m[0];
            if (/^[A-Z]{2}$/.test(w)) {
                const cc = ALIAS2[w] || w;
                if (!STOP2.has(w) && ISO2.has(cc)) take(m.index, cc);
            } else if (/^[A-Z]{3}$/.test(w) && ISO3[w]) take(m.index, ISO3[w]);
        }
        NAME_RES.forEach(([re, cc]) => { const r = re.exec(text); if (r) take(r.index, cc); });
        return best ? best.cc : null;
    }

    function analyze(title) {
        const raw = String(title == null ? '' : title);
        const f = LEAD_FLAG.exec(raw);
        if (f) {
            const cc = fromRegional(f[1], f[2]);
            return { cc: ISO2.has(cc) || cc === 'GB' ? cc : null, label: raw.slice(f[0].length), manual: true };
        }
        if (LEAD_EMOJI.test(raw)) return { cc: null, label: raw, manual: true };
        return { cc: detect(raw), label: raw, manual: false };
    }

    /** Card-like numbers: 13–19 digits, optionally grouped by spaces or dashes. */
    function countCards(text) {
        const s = String(text == null ? '' : text);
        const re = /(?:^|[^\d])((?:\d[ -]?){12,18}\d)(?=$|[^\d])/g;
        let n = 0, m;
        while ((m = re.exec(s))) {
            const d = m[1].replace(/\D/g, '');
            if (d.length >= 13 && d.length <= 19 && /^[2-6]/.test(d)) n++;
        }
        return n;
    }

    const CDN = 'https://cdn.jsdelivr.net/npm/country-flag-emoji-json@2.0.0/dist/images/';
    function flagUrl(cc) {
        const c = String(cc || '').toUpperCase();
        return ISO2.has(c) ? CDN + c + '.svg' : null;
    }

    return { analyze, countCards, flagUrl };
});
