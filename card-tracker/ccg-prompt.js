/* ═══════════════════════════════════════════
 * CCG PROMPT — NanoBanana realistic photo prompt generator + BIN base matcher
 * Pure helpers (no DOM). Used by creditcard-gen.js.
 * ═══════════════════════════════════════════ */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.CCGPrompt = factory();
})(typeof window !== 'undefined' ? window : globalThis, function () {
    'use strict';

    const SURFACES = [
        'dark walnut wood-grain table with plenty of open wooden desk space',
        'light oak wooden tabletop with natural grain and open desk space around it',
        'matte white painted windowsill under soft natural daylight with open sill space',
        'warm maple kitchen table with subtle natural wood texture around the card',
        'matte dark charcoal office desk with clean open surface space around the card',
        'light grey slate stone countertop with subtle natural mineral texture',
        'weathered pale ash wood desk surface with plenty of open space around it',
        'neutral warm beige laminate desk surface with subtle matte texture',
    ];

    const LIGHTINGS = [
        'natural indoor ceiling light',
        'soft overcast daylight coming from a nearby window',
        'diffused ambient room lighting from above',
        'even natural indoor daylight without harsh glare',
    ];

    const WEARS = [
        'authentic light wear, fine hairline scratches on the card PVC and metallic chip',
        'subtle everyday pocket wear and faint micro-scratches across the PVC surface and gold EMV chip',
        'minimal realistic handling marks, tiny surface scuffs on the card body and metallic chip',
        'light natural edge wear and delicate hairline scratches on the card surface and chip',
    ];

    const COLOR_FINISH = {
        silver: 'silver brushed PVC',
        obsidian: 'matte dark charcoal PVC',
        navy: 'deep navy satin PVC',
        emerald: 'deep emerald satin PVC',
        gold: 'champagne gold metallic PVC',
        ruby: 'deep crimson satin PVC',
        royal: 'royal blue satin PVC',
        slate: 'cool slate grey matte PVC',
    };

    const NETWORK_LOGO = {
        visa: 'VISA',
        mastercard: 'Mastercard',
        amex: 'AMEX',
        jcb: 'JCB',
        discover: 'DISCOVER',
        unionpay: 'UnionPay',
    };

    function normNetwork(brand) {
        const s = String(brand || '').toLowerCase();
        if (s.includes('visa')) return 'visa';
        if (s.includes('master')) return 'mastercard';
        if (s.includes('amex') || s.includes('american')) return 'amex';
        if (s.includes('jcb')) return 'jcb';
        if (s.includes('discover')) return 'discover';
        if (s.includes('union')) return 'unionpay';
        return '';
    }

    function formatCardNum(num) {
        const d = String(num || '').replace(/\D/g, '');
        if (!d) return '4297 6901 7367 0094';
        return d.replace(/(.{4})/g, '$1 ').trim();
    }

    /**
     * Match 6-digit BIN against Parser base, BIN_CACHE, and Workspace/Minic cards.
     * Returns { bin, bank, brand, network, type, level, country, source } or null.
     */
    function matchBinInSources(cardNumber, sources) {
        const digits = String(cardNumber || '').replace(/\D/g, '');
        if (digits.length < 6) return null;
        const bin6 = digits.slice(0, 6);
        const s = sources || {};

        const fromCard = (c, source) => {
            if (!c) return null;
            const cBin = String(c.bin || String(c.number || c.card || '').replace(/\D/g, '')).slice(0, 6);
            if (cBin !== bin6) return null;
            const bank = (c.bank || '').trim();
            const brand = (c.brand || c.network || '').trim();
            const type = (c.type || '').trim();
            const level = (c.level || '').trim();
            const country = (c.country || c.geo || '').trim();
            if (!bank && !brand && !type && !level) return null;
            return { bin: bin6, bank, brand, network: normNetwork(brand), type, level, country, source };
        };

        const lists = [
            ['parser', s.parserCards],
            ['parser-clean', s.parserClean],
            ['cards', s.stateCards],
            ['workspace', s.workspaceRecords],
        ];
        for (let i = 0; i < lists.length; i++) {
            const [srcName, arr] = lists[i];
            if (!Array.isArray(arr)) continue;
            for (let j = 0; j < arr.length; j++) {
                const hit = fromCard(arr[j], srcName);
                if (hit) return hit;
            }
        }

        if (s.binCache && s.binCache[bin6] && !s.binCache[bin6].error) {
            const hit = fromCard(s.binCache[bin6], 'bin-cache');
            if (hit) return hit;
        }
        return null;
    }

    function pickVariant(arr, prevIdx, seed) {
        if (typeof seed === 'number') {
            let idx = Math.abs(seed) % arr.length;
            if (arr.length > 1 && idx === prevIdx) idx = (idx + 1) % arr.length;
            return { value: arr[idx], index: idx };
        }
        let idx = Math.floor(Math.random() * arr.length);
        if (arr.length > 1 && idx === prevIdx) idx = (idx + 1 + Math.floor(Math.random() * (arr.length - 1))) % arr.length;
        return { value: arr[idx], index: idx };
    }

    /**
     * Build a NanoBanana realistic top-down flat-lay prompt from card fields + optional base metadata.
     */
    function buildPrompt(card, opts) {
        const o = opts || {};
        const num = formatCardNum(card.cardNumber);
        const exp = String(card.expiry || '12/26').trim() || '12/26';
        const holder = String(card.holderName || 'CARDHOLDER NAME').trim() || 'CARDHOLDER NAME';
        const bank = String(card.bankName || '').trim();
        const net = NETWORK_LOGO[card.cardNetwork] || String(card.cardNetwork || 'VISA').toUpperCase();
        const finish = COLOR_FINISH[card.colorScheme] || COLOR_FINISH.silver;

        const surf = pickVariant(SURFACES, o.prevIndex, o.seed);
        const light = pickVariant(LIGHTINGS, o.prevLightIndex, typeof o.seed === 'number' ? o.seed + 1 : undefined);
        const wear = pickVariant(WEARS, o.prevWearIndex, typeof o.seed === 'number' ? o.seed + 2 : undefined);

        const typeParts = [card.cardType, card.cardLevel].filter(Boolean).map(x => String(x).toLowerCase());
        const hasSkin = !!card.skinImage;
        const cardDesc = hasSkin
            ? `custom-printed PVC${typeParts.length ? ' ' + typeParts.join(' ') : ' credit'} card from the attached reference card image`
            : (typeParts.length ? `${finish} ${typeParts.join(' ')} card` : `${finish} credit card`);

        const elements = [
            `exact card number "${num}"`,
            `expiration date "${exp}" (shown once cleanly under "VALID THRU")`,
            `cardholder name "${holder}"`,
        ];
        if (bank) elements.push(`issuer/bank branding "${bank}"`);
        elements.push(`contactless icon, and "${net}" logo in their proper positions`);

        const skinLine = hasSkin
            ? 'Preserve the exact custom card background artwork, colors, and graphic design from the reference card image. '
            : '';

        const prompt =
            `Strict 90-degree top-down flat-lay smartphone photo of the physical ${cardDesc} centered on a ${surf.value}, ` +
            `matching the framing where the card takes up roughly half the frame width. ` +
            skinLine +
            `Keep the ${elements.join(', ')}. ` +
            `Replace any flat/duplicated text look with realistic embossed 3D digits and letters that have subtle edge highlights and soft micro-shadows under ${light.value}. ` +
            `Add ${wear.value}, and natural iPhone camera grain with sharp focus across the whole frame. ` +
            `No studio lighting, no shallow depth-of-field blur, no watermarks.`;

        return {
            prompt,
            surfaceIndex: surf.index,
            lightIndex: light.index,
            wearIndex: wear.index,
        };
    }

    return { SURFACES, LIGHTINGS, WEARS, normNetwork, formatCardNum, matchBinInSources, buildPrompt };
});
