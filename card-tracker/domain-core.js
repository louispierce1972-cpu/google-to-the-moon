/* ═══════════════════════════════════════════════════════════════════
 * DOMAIN CORE — Multi-country Google-address profile & names generator.
 * Pure logic (no DOM). Works in browser and Node tests.
 * ═══════════════════════════════════════════════════════════════════ */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        const namesData = require('./domain-data-names.js');
        const part1 = require('./domain-data-1.js');
        const part2 = require('./domain-data-2.js');
        module.exports = factory(namesData, part1, part2);
    } else {
        root.DomainCore = factory(root.DomainDataNames, root.DomainDataPart1, root.DomainDataPart2);
    }
})(typeof window !== 'undefined' ? window : globalThis, function (namesData, part1, part2) {
    'use strict';

    const DEFAULT_COUNTRY = 'JP';
    const STORAGE_COUNTRY_KEY = 'ct_domain_country';

    const NAME_POOLS = (namesData && namesData.NAME_POOLS) || {};
    const COMMON_BIZ_SECOND = (namesData && namesData.COMMON_BIZ_SECOND) || ['Digital', 'Works', 'Tech', 'Labs'];
    const DOM_SUFFIXES = (namesData && namesData.DOM_SUFFIXES) || ['21', '337', '4082'];
    const COUNTRY_META = (namesData && namesData.COUNTRY_META) || {};
    const ADDRESS_DATA = Object.assign({}, part1 || {}, part2 || {});

    const CODE_ALIASES = {
        UK: 'GB', USA: 'US', JPN: 'JP', GBR: 'GB', CAN: 'CA', AUS: 'AU', DEU: 'DE', GER: 'DE',
        FRA: 'FR', ESP: 'ES', ITA: 'IT', NLD: 'NL', POL: 'PL', CHE: 'CH', SWE: 'SE', NOR: 'NO',
        DNK: 'DK', FIN: 'FI', IRL: 'IE', PRT: 'PT', BEL: 'BE', AUT: 'AT', CZE: 'CZ', ROU: 'RO',
        HUN: 'HU', TUR: 'TR', ARE: 'AE', UAE: 'AE', SAU: 'SA', KSA: 'SA', ISR: 'IL', SGP: 'SG',
        KOR: 'KR', HKG: 'HK', TWN: 'TW', IND: 'IN', IDN: 'ID', THA: 'TH', VNM: 'VN', MYS: 'MY',
        NZL: 'NZ', UZB: 'UZ', KGZ: 'KG', KAZ: 'KZ', UKR: 'UA', GEO: 'GE', ARM: 'AM', AZE: 'AZ',
        MDA: 'MD', BRA: 'BR', MEX: 'MX', ARG: 'AR', CHL: 'CL', COL: 'CO', ZAF: 'ZA'
    };

    const POPULAR_ORDER = ['JP', 'US', 'GB', 'CA', 'DE', 'AU', 'UZ', 'KG', 'KZ', 'UA'];

    function pick(arr, rng) {
        const r = typeof rng === 'function' ? rng() : Math.random();
        return arr[Math.floor(r * arr.length) % arr.length];
    }

    function randDigit(min, max, rng) {
        const r = typeof rng === 'function' ? rng() : Math.random();
        return Math.floor(r * (max - min + 1)) + min;
    }

    function normalizeCountryCode(raw) {
        const upper = String(raw || '').trim().toUpperCase();
        if (!upper) return DEFAULT_COUNTRY;
        const resolved = CODE_ALIASES[upper] || upper;
        if (COUNTRY_META[resolved] && ADDRESS_DATA[resolved]) return resolved;
        return DEFAULT_COUNTRY;
    }

    function getCountryMeta(code) {
        const norm = normalizeCountryCode(code);
        return COUNTRY_META[norm] || COUNTRY_META[DEFAULT_COUNTRY];
    }

    function getCountryData(code) {
        const norm = normalizeCountryCode(code);
        return ADDRESS_DATA[norm] || ADDRESS_DATA[DEFAULT_COUNTRY];
    }

    function getFlagEmoji(code) {
        const c = String(code || '').toUpperCase();
        if (!/^[A-Z]{2}$/.test(c)) return '';
        return String.fromCodePoint(...[...c].map(ch => 0x1F1E6 + ch.charCodeAt(0) - 65));
    }

    function getCountries() {
        const rank = new Map(POPULAR_ORDER.map((c, idx) => [c, idx]));
        return Object.keys(COUNTRY_META)
            .filter(code => ADDRESS_DATA[code] && Array.isArray(ADDRESS_DATA[code].addresses) && ADDRESS_DATA[code].addresses.length > 0)
            .sort((a, b) => {
                const ra = rank.has(a) ? rank.get(a) : 999;
                const rb = rank.has(b) ? rank.get(b) : 999;
                if (ra !== rb) return ra - rb;
                return COUNTRY_META[a].name.localeCompare(COUNTRY_META[b].name);
            })
            .map(code => {
                const meta = COUNTRY_META[code];
                const addrCount = ADDRESS_DATA[code].addresses.length;
                return {
                    code,
                    name: meta.name,
                    dial: meta.dial,
                    regionLabel: meta.regionLabel,
                    flag: getFlagEmoji(code),
                    aliases: meta.aliases || [],
                    addressCount: addrCount,
                };
            });
    }

    function searchCountries(query) {
        const all = getCountries();
        const q = String(query || '').trim().toLowerCase();
        if (!q) return all;

        const scored = [];
        all.forEach((c, idx) => {
            const codeLow = c.code.toLowerCase();
            const nameLow = c.name.toLowerCase();
            const aliasesLow = (c.aliases || []).map(a => String(a).toLowerCase());

            let tier = 99;
            if (codeLow === q) tier = 0;
            else if (aliasesLow.includes(q)) tier = 1;
            else if (codeLow.startsWith(q) || nameLow.startsWith(q)) tier = 2;
            else if (aliasesLow.some(a => a.startsWith(q))) tier = 3;
            else if (nameLow.includes(q) || aliasesLow.some(a => a.includes(q)) || String(c.dial).includes(q)) tier = 4;

            if (tier < 99) scored.push({ country: c, tier, idx });
        });

        scored.sort((a, b) => (a.tier - b.tier) || (a.idx - b.idx));
        return scored.map(s => s.country);
    }

    function generatePhone(meta, addr, rng) {
        const area = String(addr.area || '').replace(/\D/g, '');
        const totalLen = Math.max(area.length + 5, Number(meta.phoneLen) || 9);
        const rem = totalLen - area.length;
        const code = meta.code;

        if (code === 'US' || code === 'CA') {
            // NANP: avoid N11 and 555 exchanges
            let exchange = '';
            do {
                const d1 = randDigit(2, 9, rng);
                const d2 = randDigit(0, 9, rng);
                const d3 = randDigit(0, 9, rng);
                exchange = `${d1}${d2}${d3}`;
            } while (exchange === '555' || (exchange[1] === '1' && exchange[2] === '1'));
            let sub = '';
            for (let i = 0; i < 4; i++) sub += String(randDigit(0, 9, rng));
            return `${area}${exchange}${sub}`;
        }

        let tail = String(randDigit(2, 8, rng));
        for (let i = 1; i < rem; i++) {
            tail += String(randDigit(0, 9, rng));
        }
        return area + tail;
    }

    function formatFullAddress(meta, addr) {
        if (!addr) return '';
        const street = String(addr.street || '').trim();
        const city = String(addr.city || '').trim();
        const region = String(addr.stateCode || addr.region || '').trim();
        const postal = String(addr.postal || '').trim();
        const hasPostal = Boolean(postal && postal !== '00000');

        if (meta && meta.code === 'US' && addr.stateCode) {
            return `${street}, ${city}, ${addr.stateCode} ${postal}`.trim();
        }
        const tailParts = [];
        if (city) tailParts.push(city);
        const dupRegion = !region || region.toLowerCase() === city.toLowerCase() || city.toLowerCase().includes(region.toLowerCase());
        if (!dupRegion) {
            tailParts.push(hasPostal ? `${region} ${postal}` : region);
        } else if (hasPostal && tailParts.length) {
            tailParts[tailParts.length - 1] = `${tailParts[tailParts.length - 1]} ${postal}`;
        }
        if (!hasPostal && meta && meta.name) tailParts.push(meta.name);
        return [street, ...tailParts].filter(Boolean).join(', ');
    }

    function generateProfile(countryCode, rng) {
        const code = normalizeCountryCode(countryCode);
        const meta = getCountryMeta(code);
        const data = getCountryData(code);
        const pool = NAME_POOLS[meta.namePool] || NAME_POOLS.en_us;

        const bizFirst = pick(meta.bizSeeds || [meta.name], rng);
        const secondPool = COMMON_BIZ_SECOND.filter(s => s.toLowerCase() !== bizFirst.toLowerCase());
        const bizSecond = pick(secondPool.length ? secondPool : COMMON_BIZ_SECOND, rng);
        const suffixPool = (meta.bizSuffix || ['']).filter(s => !s || (s.toLowerCase() !== bizSecond.toLowerCase() && s.toLowerCase() !== bizFirst.toLowerCase()));
        const bizSuffix = pick(suffixPool.length ? suffixPool : [''], rng);
        const bizName = [bizFirst, bizSecond, bizSuffix].filter(Boolean).join(' ');

        const domPrefixes = meta.domPrefixes && meta.domPrefixes.length ? meta.domPrefixes : [bizFirst.toLowerCase().replace(/[^a-z0-9]/g, '') + 'cloud'];
        const domain = pick(domPrefixes, rng) + pick(DOM_SUFFIXES, rng);

        const addr = pick(data.addresses, rng);
        const building = addr.line2 || pick(data.line2Pool || ['Suite 200', 'Floor 3'], rng);
        const phone = generatePhone(meta, addr, rng);
        const firstName = pick(pool.first, rng);
        const lastName = pick(pool.last, rng);

        return {
            countryCode: code,
            countryName: meta.name,
            dial: meta.dial,
            regionLabel: meta.regionLabel || 'Region',
            bizName,
            domain,
            fullAddress: formatFullAddress(meta, addr),
            street: addr.street,
            building,
            city: addr.city,
            pref: addr.region,
            stateCode: addr.stateCode || '',
            postal: addr.postal,
            phone,
            firstName,
            lastName,
            username: 'admin',
            password: 'ASwsx23$#$23x'
        };
    }

    function generateNames(countryCode, count, rng) {
        const code = normalizeCountryCode(countryCode);
        const meta = getCountryMeta(code);
        const pool = NAME_POOLS[meta.namePool] || NAME_POOLS.en_us;
        const targetCount = Number.isFinite(count) ? Math.max(1, Math.min(30, count)) : 9;

        const names = [];
        const used = new Set();
        let guard = 0;
        while (names.length < targetCount && guard < 200) {
            guard++;
            const first = pick(pool.first, rng);
            const last = pick(pool.last, rng);
            const key = `${first} ${last}`;
            if (!used.has(key)) {
                used.add(key);
                names.push({ first, last });
            }
        }
        return names;
    }

    function formatProfileCopyText(p) {
        if (!p) return '';
        const regionLabel = p.regionLabel || 'Region';
        return [
            `Country: ${p.countryCode || 'JP'} (${p.countryName || 'Japan'})`,
            `Business Name: ${p.bizName}`,
            `Domain: ${p.domain}`,
            p.fullAddress ? `Full Address: ${p.fullAddress}` : '',
            `Street Address: ${p.street}`,
            `Street Address Line 2: ${p.building}`,
            `City: ${p.city}`,
            `${regionLabel}: ${p.pref}`,
            `Postal Code: ${p.postal}`,
            `Phone: ${p.phone}`,
            `First Name: ${p.firstName}`,
            `Last Name: ${p.lastName}`,
            `Username: ${p.username}`,
            `Password: ${p.password}`,
        ].filter(Boolean).join('\n');
    }

    return {
        DEFAULT_COUNTRY,
        STORAGE_COUNTRY_KEY,
        POPULAR_ORDER,
        normalizeCountryCode,
        getCountryMeta,
        getFlagEmoji,
        getCountries,
        searchCountries,
        formatFullAddress,
        generateProfile,
        generateNames,
        formatProfileCopyText,
    };
});
