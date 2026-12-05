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
        'light everyday surface scuffs, faint micro-scratches, and moderately worn edges and corners from regular pocket carry (not brand-new and not heavily damaged or dirty)',
        'subtle handling marks, light surface wear, and slightly scuffed edges and corners from normal daily use (clean, never overly damaged)',
        'mild pocket wear, delicate micro-scratches across the PVC, and gently worn corners/edges (keeping all printed and embossed text completely clear)',
        'natural light wear with subtle surface scuffs and softly worn edges/corners from everyday use (without heavy scratches over text)',
    ];

    const HAND_SCENES = {
        car: {
            setting: 'taken inside a car interior near the steering wheel and door panel (or above the center console armrest)',
            lighting: 'muted cabin window daylight or soft ambient car light',
            bgBlur: 'dark car dashboard, steering wheel, and cabin interior',
        },
        monitor: {
            setting: 'taken in front of a desktop monitor or laptop screen showing a heavily blurred light browser / Google search page',
            lighting: 'ordinary room light mixed with a soft screen glow along the edge of the card',
            bgBlur: 'out-of-focus bright browser screen and desk edge',
        },
        laptop: {
            setting: 'first-person slightly tilted overhead shot held just above an open laptop keyboard and trackpad',
            lighting: 'natural indoor desk lighting',
            bgBlur: 'blurred laptop palm rest, dark keyboard keys, and desk surface',
        },
        window: {
            setting: 'taken near a home window with blinds or sheer curtains',
            lighting: 'soft natural outdoor daylight coming from the window',
            bgBlur: 'out-of-focus window blinds, curtains, and soft daylight',
        },
        wallet: {
            setting: 'showing the card pulled three-quarters out of a slim dark leather wallet or cardholder held in hand',
            lighting: 'casual indoor natural light',
            bgBlur: 'softly blurred leather cardholder texture and indoor background',
        },
        jeans: {
            setting: 'casual on-the-go shot held just above dark denim jeans / trouser lap',
            lighting: 'everyday ambient daylight or indoor light',
            bgBlur: 'softly out-of-focus denim fabric texture',
        },
        couch: {
            setting: 'evening indoor snapshot held in front of a dark leather or fabric couch/armchair',
            lighting: 'warm everyday indoor lamp light',
            bgBlur: 'blurred dark sofa texture and dim cozy room background',
        },
        counter: {
            setting: 'slightly tilted casual angle held just above a light stone or wooden kitchen countertop',
            lighting: 'natural indoor kitchen lighting',
            bgBlur: 'softly blurred countertop grain and subtle hand shadow',
        },
    };

    const COLOR_FINISH = {
        silver: 'brushed anodized silver-metallic PVC with fine directional grain',
        black: 'matte charcoal-black laminated PVC with subtle micro-pebble texture',
        obsidian: 'matte dark charcoal laminated PVC with subtle micro-pebble texture',
        navy: 'deep navy satin-matte PVC with fine pearl-metallic micro-grain',
        blue: 'deep cobalt satin-matte PVC with fine metallic micro-flake',
        emerald: 'deep emerald satin-matte PVC with subtle micro-textured finish',
        green: 'deep forest-green satin-matte PVC with subtle micro-textured finish',
        gold: 'champagne brushed gold metallic PVC with fine linear grain',
        ruby: 'deep crimson satin-matte PVC with subtle micro-pebble finish',
        red: 'deep burgundy satin-matte PVC with subtle micro-pebble finish',
        royal: 'royal blue satin-matte PVC with fine metallic micro-grain',
        slate: 'cool slate-grey matte-laminated PVC with fine tactile grain',
    };

    const SKIN_TONES = {
        light: 'light fair skin tone',
        medium: 'medium warm tan skin tone',
        brown: 'medium-dark brown skin tone',
        dark: 'deep dark brown skin tone',
    };

    const SKIN_STYLES = [
        'minimalist modern bank-card background texture with subtle fine guilloche wave lines and satin micro-grain',
        'premium brushed metal-look bank-card surface with delicate diagonal light falloff and subtle tactile grain',
        'clean geometric gradient bank-card artwork with matte-satin pearl finish and fine anti-counterfeit micro-pattern',
        'understated executive bank-card texture with subtle linen-weave micro-embossing and soft tonal depth',
    ];

    function dateLayoutRule(exp, layout) {
        switch (layout || 'A') {
            case 'B': return 'printed inline next to "VALID THRU" on a single line, above the cardholder name';
            case 'C': return `formatted as "VALID THRU ▸ ${exp}" above the cardholder name`;
            case 'D': return `formatted as "EXPIRATION: END OF ${exp}" above the cardholder name`;
            case 'E': return 'minimalist without a "VALID THRU" label, placed above the cardholder name';
            case 'F': return 'placed inline beside the cardholder name on the same bottom row ("VALID THRU" + date to the right of the name)';
            case 'G': return 'placed directly below the cardholder name ("VALID THRU" stacked above the date, under the name)';
            case 'H': return 'stacked under "GOOD THRU" above the cardholder name';
            case 'I': return 'printed inline next to "EXP. DATE" above the cardholder name';
            case 'J': return 'right-aligned with "VALID THRU" across from the left-aligned cardholder name';
            case 'A':
            default:  return 'shown once cleanly stacked under "VALID THRU", above the cardholder name';
        }
    }

    function datePhrase(exp, layout) {
        return `expiration date "${exp}" (${dateLayoutRule(exp, layout)})`;
    }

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

        const wear = pickVariant(WEARS, o.prevWearIndex, typeof o.seed === 'number' ? o.seed + 2 : undefined);

        if (card.sceneView && card.sceneView !== 'table') {
            const scene = HAND_SCENES[card.sceneView] || HAND_SCENES.car;
            const bankPart = bank ? `bank branding '${bank}', ` : '';
            const skinToneText = SKIN_TONES[card.skinTone] || SKIN_TONES.light;
            const handDesc = card.handGender === 'female'
                ? `a woman's hand with ${skinToneText}, neat natural nails`
                : `a man's hand with ${skinToneText}, natural skin texture and subtle knuckles`;
            const prompt =
                `Everyday candid iPhone photo ${scene.setting}, ${handDesc} pinching the physical matte PVC membership card from the reference image strictly by the very bottom edge or bottom corner only — fingers MUST NOT cover, touch, or obscure the card number, expiration date, cardholder name, EMV chip, bank branding, or network logo. ` +
                `Slightly casual, unposed handheld framing where all front details stay 100% unobstructed and readable. ` +
                `Keep the exact custom card skin artwork, colors, card number '${num}', expiration date '${exp}' (${dateLayoutRule(exp, card.dateLayout)}), cardholder name '${holder}', ${bankPart}EMV chip, contactless icon, and '${net}' logo in their exact positions from the reference. ` +
                `Give the card ${wear.value}; do NOT over-scratch over the text so every digit and letter remains crisp and easy to read. ` +
                `Genuine unedited smartphone photography aesthetic (no AI gloss, no studio lighting, no overly crisp CGI hyperrealism): ${scene.lighting}, subtle smartphone ISO grain/noise, slightly imperfect handheld focus and shallow depth of field blurring the ${scene.bgBlur} in the background, slight lens softness and natural mobile compression. ` +
                `Authentic everyday iPhone snapshot with zero studio polish.`;
            return {
                prompt,
                surfaceIndex: o.prevIndex ?? -1,
                lightIndex: o.prevLightIndex ?? -1,
                wearIndex: wear.index,
            };
        }

        const finish = COLOR_FINISH[card.colorScheme] || COLOR_FINISH.silver;

        const surf = pickVariant(SURFACES, o.prevIndex, o.seed);
        const light = pickVariant(LIGHTINGS, o.prevLightIndex, typeof o.seed === 'number' ? o.seed + 1 : undefined);

        const typeParts = [card.cardType, card.cardLevel].filter(Boolean).map(x => String(x).toLowerCase());
        const hasSkin = !!card.skinImage;
        const cardDesc = hasSkin
            ? `custom-printed matte PVC${typeParts.length ? ' ' + typeParts.join(' ') : ' membership'} card from the attached reference card image`
            : (typeParts.length ? `${finish} ${typeParts.join(' ')} card` : `${finish} custom embossed plastic card`);

        const elements = [
            `exact card number "${num}"`,
            datePhrase(exp, card.dateLayout),
            `cardholder name "${holder}"`,
        ];
        if (bank) elements.push(`issuer/bank branding "${bank}"`);
        elements.push(`contactless icon, and "${net}" logo in their proper positions`);

        const skinLine = hasSkin
            ? 'Preserve the exact custom card background artwork, colors, and graphic design from the reference card image, translated onto real matte-satin laminated PVC (not flat digital or glossy plastic). '
            : '';

        const prompt =
            `Everyday candid top-down iPhone photo (near 90-degree flat-lay, slightly casual real-life framing) of the physical ${cardDesc} resting on a ${surf.value}, ` +
            `taking up roughly half the frame width. ` +
            skinLine +
            `Keep the ${elements.join(', ')}. ` +
            `Realistic physical PVC thickness with slightly worn beveled edges, gold EMV chip, and subtle embossed 3D digits under ${light.value}. ` +
            `Add ${wear.value}; do NOT place heavy scratches over the text so all numbers and letters stay completely legible. ` +
            `Authentic unedited smartphone photo look: subtle iPhone ISO grain, slightly imperfect natural focus, no AI gloss, no studio lighting, no overly sharp CGI hyperrealism, no watermarks.`;

        return {
            prompt,
            surfaceIndex: surf.index,
            lightIndex: light.index,
            wearIndex: wear.index,
        };
    }

    /**
     * Step 1 helper: generate a blank CR80 (1.586:1) bank-card skin/texture prompt
     * for NanoBanana / ChatGPT before assembling data onto it.
     */
    function buildSkinPrompt(card, opts) {
        const o = opts || {};
        const finish = COLOR_FINISH[(card && card.colorScheme) || 'silver'] || COLOR_FINISH.silver;
        const style = pickVariant(SKIN_STYLES, o.prevSkinIndex, o.seed);
        const bank = card && card.bankName ? `inspired by "${String(card.bankName).trim()}" aesthetic (without any text or logo), ` : '';
        const prompt =
            `Flat 2D edge-to-edge blank matte PVC membership card background skin/texture in exact CR80 horizontal aspect ratio (1.586:1), ` +
            `${finish}, ${bank}${style}. ` +
            `Strictly blank template: no card numbers, no expiry date, no cardholder name, no bank text, no EMV chip, no contactless icon, and no Visa/Mastercard logo. ` +
            `Realistic physical material texture, no glossy plastic glare, no 3D perspective, no mockup frame, no watermarks.`;
        return { prompt, skinIndex: style.index };
    }

    return { SURFACES, LIGHTINGS, WEARS, SKIN_TONES, HAND_SCENES, normNetwork, formatCardNum, matchBinInSources, buildPrompt, buildSkinPrompt };
});
