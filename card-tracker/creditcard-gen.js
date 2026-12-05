// ═══════════════════════════════════════════
//  CREDIT CARD IMAGE GENERATOR v2
// ═══════════════════════════════════════════

var _CCG_NETWORK_LOGOS = {
    visa: '<svg viewBox="0 0 780 500" xmlns="http://www.w3.org/2000/svg"><path d="M293.2 348.7l33.4-195.8h53.3l-33.4 195.8h-53.3zm246.8-191c-10.5-4-27.1-8.3-47.7-8.3-52.6 0-89.7 26.5-89.9 64.4-.3 28.1 26.4 43.7 46.6 53.1 20.7 9.6 27.7 15.7 27.6 24.3-.1 13.1-16.5 19.1-31.8 19.1-21.3 0-32.6-3-50.1-10.2l-6.9-3.1-7.5 43.8c12.4 5.5 35.4 10.2 59.3 10.5 56 0 92.3-26.2 92.7-66.7.2-22.2-14-39.1-44.6-53.1-18.6-9-29.9-15-29.8-24.2 0-8.1 9.6-16.8 30.4-16.8 17.4-.3 29.9 3.5 39.7 7.5l4.8 2.2 7.2-42.2zm138.4-4.8h-41.2c-12.8 0-22.3 3.5-27.9 16.2l-79.2 179.4h56l11.2-29.3h68.4l6.5 29.3h49.4l-43.2-195.6zm-65.8 126.2c4.4-11.3 21.5-54.7 21.5-54.7-.3.5 4.4-11.4 7.1-18.8l3.6 17s10.3 47.2 12.5 57.2h-44.7v-.7h0zm-384.5-126.2L177 279.6l-5.1-24.7c-8.8-28.3-36.3-59-67-74.3l47.8 168.1h56.3l83.7-195.8h-56.3v-.1h0z" fill="#1a1f71"/><path d="M131.9 152.9H46.5L46 156.7c66.7 16.2 110.8 55.3 129.1 102.3l-18.6-89.6c-3.2-12.3-12.5-16-24.6-16.5z" fill="#f9a533"/></svg>',
    mastercard: '<svg viewBox="0 0 780 500" xmlns="http://www.w3.org/2000/svg"><circle cx="312" cy="250" r="170" fill="#eb001b"/><circle cx="468" cy="250" r="170" fill="#f79e1b"/><path d="M390 120.8a169.5 169.5 0 00-78 129.2 169.5 169.5 0 0078 129.2 169.5 169.5 0 0078-129.2 169.5 169.5 0 00-78-129.2z" fill="#ff5f00"/></svg>',
    amex: '<svg viewBox="0 0 780 500" xmlns="http://www.w3.org/2000/svg"><rect width="780" height="500" rx="40" fill="#2e77bc"/><path d="M40 221h700v58H40z" fill="#fff"/><text x="390" y="195" fill="#fff" font-family="Arial" font-size="72" font-weight="bold" text-anchor="middle">AMERICAN</text><text x="390" y="330" fill="#fff" font-family="Arial" font-size="72" font-weight="bold" text-anchor="middle">EXPRESS</text></svg>',
    jcb: '<svg viewBox="0 0 780 500" xmlns="http://www.w3.org/2000/svg"><rect x="200" y="80" width="120" height="340" rx="20" fill="#0e4c96"/><rect x="330" y="80" width="120" height="340" rx="20" fill="#e21836"/><rect x="460" y="80" width="120" height="340" rx="20" fill="#007940"/><text x="260" y="290" fill="#fff" font-family="Arial" font-size="64" font-weight="bold" text-anchor="middle">J</text><text x="390" y="290" fill="#fff" font-family="Arial" font-size="64" font-weight="bold" text-anchor="middle">C</text><text x="520" y="290" fill="#fff" font-family="Arial" font-size="64" font-weight="bold" text-anchor="middle">B</text></svg>',
    discover: '<svg viewBox="0 0 780 500" xmlns="http://www.w3.org/2000/svg"><rect width="780" height="500" rx="40" fill="#fff"/><path d="M0 250h780v250H0z" fill="#f76f20"/><circle cx="390" cy="250" r="80" fill="#f76f20"/><text x="390" y="180" fill="#1a1a2e" font-family="Arial" font-size="60" font-weight="bold" text-anchor="middle">DISCOVER</text></svg>',
    unionpay: '<svg viewBox="0 0 780 500" xmlns="http://www.w3.org/2000/svg"><rect width="780" height="500" rx="40" fill="#fff"/><path d="M150 60h160l-30 380H120z" fill="#e21836"/><path d="M280 60h180l-30 380H250z" fill="#00447c"/><path d="M430 60h180l-30 380H400z" fill="#007b84"/><text x="340" y="280" fill="#fff" font-family="Arial" font-size="50" font-weight="bold" text-anchor="middle">UnionPay</text></svg>'
};

var _CCG_COLOR_SCHEMES = ['black','gold','blue','silver','red','green'];
var _CCG_DATE_LAYOUTS = ['A','B','C','D','E','F','G','H','I','J'];

function _ccgEsc(s){if(!s)return '';return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function _ccgFmtNum(n){var d=(n||'').replace(/\D/g,'').slice(0,16);return d.replace(/(.{4})/g,'$1 ').trim();}

function _ccgParseCardDump(raw) {
    var text = String(raw || '').trim();
    if (!text) return null;

    var lines = text.split(/\r?\n/).map(function(l){ return l.trim(); }).filter(Boolean);
    var res = {};

    for (var i = 0; i < lines.length; i++) {
        var clean = lines[i].replace(/^[^A-Za-z0-9\u0400-\u04FF]+/, '').trim();
        var m = clean.match(/^([A-Za-z\u0400-\u04FF0-9 _.-]{2,24})\s*[:=]\s*(.+)$/);
        if (!m) continue;
        var key = m[1].trim().toLowerCase();
        var val = m[2].trim();

        if (/^(cc|card|card\s*number|pan|number|\u043d\u043e\u043c\u0435\u0440(\s*\u043a\u0430\u0440\u0442\u044b)?)$/.test(key)) {
            var d = val.replace(/\D/g, '');
            if (d.length >= 13 && d.length <= 19) res.cardNumber = d.slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
        } else if (/^(validity|valid|exp|exp\.?|expiry|expiration|date|\u0441\u0440\u043e\u043a)$/.test(key)) {
            var em = val.match(/(\d{1,2})\s*[\/.\-]\s*(\d{2,4})/);
            if (em) {
                var mm = em[1].length < 2 ? '0' + em[1] : em[1];
                var yy = em[2].length === 4 ? em[2].slice(-2) : (em[2].length < 2 ? '0' + em[2] : em[2]);
                res.expiry = mm + '/' + yy;
            }
        } else if (/^(cvv|cvc|cvv2|cvc2|csc|security(\s*code)?)$/.test(key)) {
            var cm = val.match(/\b(\d{3,4})\b/);
            if (cm) res.cvv = cm[1];
        } else if (/^(holder|cardholder|card\s*holder|name|full\s*name|owner|\u0438\u043c\u044f)$/.test(key)) {
            var h = val.replace(/\s+/g, ' ').trim();
            if (h) res.holderName = h.toUpperCase();
        } else if (/^(bank|issuer|\u0431\u0430\u043d\u043a)$/.test(key)) {
            var b = val.replace(/\s*\[[A-Z]{2,3}\]\s*$/i, '').replace(/\s+/g, ' ').trim();
            if (b) res.bankName = b.toUpperCase();
        } else if (/^(card\s*type|type|network|brand|\u0442\u0438\u043f(\s*\u043a\u0430\u0440\u0442\u044b)?)$/.test(key)) {
            var low = val.toLowerCase();
            if (low.indexOf('visa') !== -1) res.cardNetwork = 'visa';
            else if (low.indexOf('master') !== -1) res.cardNetwork = 'mastercard';
            else if (low.indexOf('amex') !== -1 || low.indexOf('american') !== -1) res.cardNetwork = 'amex';
            else if (low.indexOf('jcb') !== -1) res.cardNetwork = 'jcb';
            else if (low.indexOf('discover') !== -1) res.cardNetwork = 'discover';
            else if (low.indexOf('union') !== -1) res.cardNetwork = 'unionpay';
        }
    }

    if (!res.cardNumber && text.indexOf('|') !== -1) {
        var parts = text.split('|').map(function(p){ return p.trim(); });
        var pan = (parts[0] || '').replace(/\D/g, '');
        if (pan.length >= 13 && pan.length <= 19) {
            res.cardNumber = pan.slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
            if (parts[1] && /^\d{1,2}\/\d{2,4}$/.test(parts[1])) {
                var sp = parts[1].split('/');
                res.expiry = (sp[0].length < 2 ? '0' + sp[0] : sp[0]) + '/' + sp[1].slice(-2);
                if (parts[2] && /^\d{3,4}$/.test(parts[2])) res.cvv = parts[2];
                if (parts[3] && /[A-Za-z\u0400-\u04FF]/.test(parts[3])) res.holderName = parts[3].replace(/\s+/g, ' ').trim().toUpperCase();
            } else if (parts[1] && /^\d{1,2}$/.test(parts[1]) && parts[2] && /^\d{2,4}$/.test(parts[2])) {
                res.expiry = (parts[1].length < 2 ? '0' + parts[1] : parts[1]) + '/' + parts[2].slice(-2);
                if (parts[3] && /^\d{3,4}$/.test(parts[3])) res.cvv = parts[3];
                if (parts[4] && /[A-Za-z\u0400-\u04FF]/.test(parts[4])) res.holderName = parts[4].replace(/\s+/g, ' ').trim().toUpperCase();
            }
        }
    }

    if (!res.cardNumber) {
        var pm = text.match(/(?:\d[\s-]?){13,19}/);
        if (pm) {
            var pd = pm[0].replace(/\D/g, '');
            if (pd.length >= 13 && pd.length <= 19) res.cardNumber = pd.slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
        }
    }
    if (!res.expiry) {
        var ex = text.match(/\b(0?[1-9]|1[0-2])\s*\/\s*(\d{2,4})\b/);
        if (ex) res.expiry = (ex[1].length < 2 ? '0' + ex[1] : ex[1]) + '/' + ex[2].slice(-2);
    }

    var count = Object.keys(res).length;
    var multi = lines.length > 1 || text.indexOf('|') !== -1 || text.indexOf(':') !== -1;
    if (count === 0) return null;
    if (!multi && count === 1 && res.cardNumber) return null;
    return res;
}

function _ccgDateHTML(exp, layout) {
    var e = _ccgEsc(exp || 'MM/YY');
    switch(layout || 'A') {
        case 'A': return '<span class="ccg-valid-label">VALID THRU</span><span class="ccg-expiry">' + e + '</span>';
        case 'B': return '<span class="ccg-date-inline"><span class="ccg-valid-label">VALID THRU</span> <span class="ccg-expiry-sm">' + e + '</span></span>';
        case 'C': return '<span class="ccg-valid-label">VALID</span><span class="ccg-date-arrow"><span class="ccg-valid-label">THRU</span> <span class="ccg-arrow">\u25B8</span> <span class="ccg-expiry">' + e + '</span></span>';
        case 'D': return '<span class="ccg-valid-label" style="font-size:6px">MONTH/YEAR</span><span class="ccg-date-expanded"><span class="ccg-valid-label">EXPIRATION: END OF</span> <span class="ccg-expiry-sm">' + e + '</span></span>';
        case 'E': return '<span class="ccg-expiry">' + e + '</span>';
        case 'F': return '<span class="ccg-date-inline"><span class="ccg-valid-label">VALID THRU</span> <span class="ccg-expiry-sm">' + e + '</span></span>';
        case 'G': return '<span class="ccg-valid-label">VALID THRU</span><span class="ccg-expiry">' + e + '</span>';
        case 'H': return '<span class="ccg-valid-label">GOOD THRU</span><span class="ccg-expiry">' + e + '</span>';
        case 'I': return '<span class="ccg-date-inline"><span class="ccg-valid-label">EXP. DATE</span> <span class="ccg-expiry-sm">' + e + '</span></span>';
        case 'J': return '<span class="ccg-valid-label">VALID THRU</span><span class="ccg-expiry">' + e + '</span>';
        default: return '<span class="ccg-expiry">' + e + '</span>';
    }
}

function _ccgBottomHTML(ccg) {
    var holder = _ccgEsc((ccg.holderName || 'CARDHOLDER NAME').toUpperCase());
    var layout = ccg.dateLayout || 'A';
    var dateHtml = _ccgDateHTML(ccg.expiry, layout);
    if (layout === 'F') {
        return '<div class="ccg-bottom-left ccg-bottom-row">' +
            '<span class="ccg-holder-name">' + holder + '</span>' +
            '<div class="ccg-date-block">' + dateHtml + '</div>' +
        '</div>';
    }
    if (layout === 'G') {
        return '<div class="ccg-bottom-left ccg-bottom-name-first">' +
            '<span class="ccg-holder-name">' + holder + '</span>' +
            '<div class="ccg-date-block">' + dateHtml + '</div>' +
        '</div>';
    }
    if (layout === 'J') {
        return '<div class="ccg-bottom-left ccg-bottom-split">' +
            '<span class="ccg-holder-name">' + holder + '</span>' +
            '<div class="ccg-date-block ccg-date-right">' + dateHtml + '</div>' +
        '</div>';
    }
    return '<div class="ccg-bottom-left">' +
        '<div class="ccg-date-block">' + dateHtml + '</div>' +
        '<span class="ccg-holder-name">' + holder + '</span>' +
    '</div>';
}

function _ccgSkinStyle(ccg) {
    if (!ccg.skinImage) return '';
    var fit = ccg.skinFit || 'cover';
    var zoom = Number(ccg.skinZoom) || 100;
    var dim = Number(ccg.skinDim) || 0;
    var size = fit === 'stretch' ? '100% 100%' : (fit === 'contain' ? 'contain' : (zoom === 100 ? 'cover' : zoom + '% auto'));
    var overlay = dim > 0 ? 'linear-gradient(rgba(0,0,0,'+dim+'),rgba(0,0,0,'+dim+')), ' : '';
    return 'background-image:'+overlay+'url('+ccg.skinImage+');background-size:'+(dim>0?'100% 100%, ':'')+size+';background-position:center;background-repeat:no-repeat;';
}

function _ccgSaveSkin(ccg) {
    try {
        if (!ccg.skinImage) { localStorage.removeItem('ct_ccg_skin_v1'); return; }
        localStorage.setItem('ct_ccg_skin_v1', JSON.stringify({
            skinImage: ccg.skinImage,
            skinFit: ccg.skinFit || 'cover',
            skinZoom: ccg.skinZoom || 100,
            skinDim: ccg.skinDim || 0,
            skinText: ccg.skinText || 'light'
        }));
    } catch (e) {}
}

function _ccgLoadSkin(ccg) {
    if (ccg._skinLoaded) return;
    ccg._skinLoaded = true;
    if (ccg.skinImage) return;
    try {
        var raw = localStorage.getItem('ct_ccg_skin_v1');
        if (!raw) return;
        var s = JSON.parse(raw);
        if (s && s.skinImage) {
            ccg.skinImage = s.skinImage;
            ccg.skinFit = s.skinFit || 'cover';
            ccg.skinZoom = s.skinZoom || 100;
            ccg.skinDim = s.skinDim || 0;
            ccg.skinText = s.skinText || 'light';
        }
    } catch (e) {}
}

function _ccgBankInitials(name) {
    var skip = { OF:1, THE:1, AND:1, DE:1, LA:1, CO:1, LTD:1, INC:1, LLC:1, BANK:1 };
    var words = String(name || '').toUpperCase().replace(/[^A-Z0-9\u0400-\u04FF\s]/g, ' ').trim().split(/\s+/).filter(Boolean);
    var core = words.filter(function(w){ return !skip[w]; });
    var src = core.length >= 2 ? core : words;
    if (!src.length) return '';
    if (src.length === 1) return src[0].slice(0, 3);
    return src.slice(0, 3).map(function(w){ return w[0]; }).join('');
}

function _ccgRenderBankMark(bankName) {
    var b = String(bankName || '').trim();
    if (!b) return '<div class="ccg-bank-brand"></div>';
    var ini = _ccgBankInitials(b);
    var svg = '<svg class="ccg-bank-emblem" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="ccgEmG" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="rgba(255,255,255,0.92)"/><stop offset="100%" stop-color="rgba(212,212,216,0.62)"/>' +
        '</linearGradient></defs>' +
        '<path d="M18 3L31 8.5V18C31 25.5 25.4 30.8 18 33C10.6 30.8 5 25.5 5 18V8.5L18 3Z" fill="rgba(255,255,255,0.10)" stroke="url(#ccgEmG)" stroke-width="1.6"/>' +
        '<text x="18" y="21.5" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="'+(ini.length>2?'9.5':'11')+'" font-weight="800" letter-spacing="0.5" fill="rgba(255,255,255,0.92)">'+_ccgEsc(ini)+'</text>' +
    '</svg>';
    return '<div class="ccg-bank-brand">' + svg + '<span class="ccg-bank-title">' + _ccgEsc(b) + '</span></div>';
}

function _ccgRenderFront(ccg) {
    var num = _ccgFmtNum(ccg.cardNumber);
    var holder = (ccg.holderName || 'CARDHOLDER NAME').toUpperCase();
    var net = _CCG_NETWORK_LOGOS[ccg.cardNetwork] || _CCG_NETWORK_LOGOS.visa;
    var bankText = (ccg.bankName || '').trim();
    var isDefaultBank = !bankText || bankText.toUpperCase() === 'PREMIUM BANK';
    var bank = ccg.customLogo
        ? '<div class="ccg-bank-logo"><img src="'+ccg.customLogo+'" alt="Logo"></div>'
        : (ccg.skinImage ? '<div class="ccg-bank-brand"></div>' : _ccgRenderBankMark(ccg.bankName));
    var netHtml = ccg.skinImage ? '' : '<div class="ccg-network-logo">'+net+'</div>';
    var bg = _ccgSkinStyle(ccg);
    var cls = (ccg.skinImage ? '' : ' ccg-bg-'+(ccg.colorScheme||'black')) + (ccg.skinImage && ccg.skinText === 'dark' ? ' ccg-text-dark' : '');

    return '<div class="ccg-card'+cls+'" id="ccg-front-card" style="'+bg+'">' +
        '<div class="ccg-front">' +
            '<div class="ccg-front-top">'+bank+'</div>' +
            '<div class="ccg-chip-area"><img class="ccg-chip" src="fonts/chip.jpg" alt="Chip"></div>' +
            '<div class="ccg-card-number">'+_ccgEsc(num||'\u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022')+'</div>' +
            '<div class="ccg-front-bottom">' +
                _ccgBottomHTML(ccg) +
                netHtml +
            '</div>' +
        '</div></div>';
}

function _ccgRenderBack(ccg) {
    var cvv = ccg.cvv || '\u2022\u2022\u2022';
    var holder = (ccg.holderName || '').toUpperCase();
    var net = _CCG_NETWORK_LOGOS[ccg.cardNetwork] || _CCG_NETWORK_LOGOS.visa;
    var backNetHtml = ccg.skinImage ? '' : '<div class="ccg-back-network">'+net+'</div>';
    var bg = _ccgSkinStyle(ccg);
    var cls = (ccg.skinImage ? '' : ' ccg-bg-'+(ccg.colorScheme||'black')) + (ccg.skinImage && ccg.skinText === 'dark' ? ' ccg-text-dark' : '');

    return '<div class="ccg-card'+cls+'" id="ccg-back-card" style="'+bg+'">' +
        '<div class="ccg-back">' +
            '<div class="ccg-magstripe"></div>' +
            '<div class="ccg-signature-area">' +
                '<div class="ccg-signature-strip"><span class="ccg-signature-text">'+_ccgEsc(holder)+'</span></div>' +
                '<div class="ccg-cvv-box">'+_ccgEsc(cvv)+'</div>' +
            '</div>' +
            '<div class="ccg-back-info">' +
                '<div class="ccg-fine-print">This card is property of the issuing bank and must be returned upon request. Use of this card is subject to the cardholder agreement. For customer service call 1-800-XXX-XXXX. Member FDIC.</div>' +
                '<div class="ccg-back-bottom">'+backNetHtml+'</div>' +
            '</div>' +
        '</div></div>';
}

function _renderCreditCardGenerator() {
    var area = document.getElementById('content-area');
    var bar = document.getElementById('stats-bar');
    bar.style.display='none'; bar.innerHTML='';
    var gen = _CK.generator, ccg = gen.ccg;
    _ccgLoadSkin(ccg);
    if (!ccg.dateLayout) ccg.dateLayout = 'A';
    if (!ccg.skinFit) ccg.skinFit = 'cover';
    if (!ccg.skinZoom) ccg.skinZoom = 100;
    if (ccg.skinDim == null) ccg.skinDim = 0;
    if (!ccg.skinText) ccg.skinText = 'light';
    if (!ccg.promptStep) ccg.promptStep = 'photo';
    if (!ccg.handGender) ccg.handGender = 'male';
    if (!ccg.skinTone) ccg.skinTone = 'light';

    var skinTones = [
        {id:'light',hex:'#F3D2C1',label:'Light / Fair'},
        {id:'medium',hex:'#D2A17C',label:'Medium / Olive'},
        {id:'brown',hex:'#8D5524',label:'Brown'},
        {id:'dark',hex:'#4A2C18',label:'Dark'}
    ];
    var toneSwatches = '';
    for (var st = 0; st < skinTones.length; st++) {
        var t = skinTones[st];
        toneSwatches += '<button type="button" class="ccg-tone-btn'+(ccg.skinTone===t.id?' active':'')+'" data-ccg-tone="'+t.id+'" title="'+t.label+'" aria-label="'+t.label+'" style="background:'+t.hex+';width:20px;height:20px;border-radius:50%"></button>';
    }

    var nets = [{id:'visa',l:'Visa'},{id:'mastercard',l:'MasterCard'},{id:'amex',l:'AMEX'},{id:'jcb',l:'JCB'},{id:'discover',l:'Discover'},{id:'unionpay',l:'UnionPay'}];

    var no=''; for(var i=0;i<nets.length;i++) no+='<option value="'+nets[i].id+'" '+(ccg.cardNetwork===nets[i].id?'selected':'')+'>'+nets[i].l+'</option>';
    var cb=''; for(var j=0;j<_CCG_COLOR_SCHEMES.length;j++){var c=_CCG_COLOR_SCHEMES[j]; cb+='<button class="ccg-color-btn ccg-color-'+c+' '+(ccg.colorScheme===c&&!ccg.skinImage?'active':'')+'" data-ccg-color="'+c+'" title="'+c+'"></button>';}
    var dl=''; var dlLabels={
        A:'A \u2014 Stacked',
        B:'B \u2014 Inline',
        C:'C \u2014 Arrow',
        D:'D \u2014 Expanded',
        E:'E \u2014 Minimal',
        F:'F \u2014 Name + Date Row',
        G:'G \u2014 Name Above Date',
        H:'H \u2014 Good Thru',
        I:'I \u2014 Exp. Date',
        J:'J \u2014 Split Name / Date'
    };
    for(var d=0;d<_CCG_DATE_LAYOUTS.length;d++){var v=_CCG_DATE_LAYOUTS[d]; dl+='<option value="'+v+'" '+(ccg.dateLayout===v?'selected':'')+'>'+dlLabels[v]+'</option>';}

    area.innerHTML =
    '<div class="ck-container ccg-compact">'+
        '<div class="ck-header ccg-head">'+
            '<div class="ck-title"><span>CREDIT CARD GENERATOR</span></div>'+
            '<div class="ccg-actions">'+
                '<button class="btn btn--ghost btn--sm" id="ccg-paste-data" title="Paste card text from clipboard">Paste Data</button>'+
            '<button class="btn btn--ghost btn--sm" id="ccg-dl-front">Front PNG</button>'+
                '<button class="btn btn--ghost btn--sm" id="ccg-dl-back">Back PNG</button>'+
            '</div>'+
        '</div>'+
        '<div class="ccg-layout">'+
            '<div class="ccg-left">'+
                '<div class="ccg-form">'+
                    '<div class="ccg-form-row">'+
                        '<div class="ccg-form-group"><label class="ccg-form-label">Card Number</label><input type="text" class="ccg-form-input" id="ccg-number" maxlength="19" placeholder="4242 4242 4242 4242" value="'+_ccgEsc(ccg.cardNumber)+'"></div>'+
                        '<div class="ccg-form-group-sm"><label class="ccg-form-label">Expiry</label><input type="text" class="ccg-form-input" id="ccg-expiry" maxlength="5" placeholder="MM/YY" value="'+_ccgEsc(ccg.expiry)+'"></div>'+
                        '<div class="ccg-form-group-sm"><label class="ccg-form-label">CVV</label><input type="text" class="ccg-form-input" id="ccg-cvv" maxlength="4" placeholder="123" value="'+_ccgEsc(ccg.cvv)+'"></div>'+
                        '<div class="ccg-form-group-md"><label class="ccg-form-label">Date Layout</label><select class="ccg-form-select" id="ccg-date-layout">'+dl+'</select></div>'+
                    '</div>'+
                    '<div class="ccg-form-row">'+
                        '<div class="ccg-form-group"><label class="ccg-form-label">Cardholder Name</label><input type="text" class="ccg-form-input" id="ccg-holder" placeholder="JOHN DOE" value="'+_ccgEsc(ccg.holderName)+'"></div>'+
                        '<div class="ccg-form-group"><label class="ccg-form-label">Bank Name</label><input type="text" class="ccg-form-input" id="ccg-bank" placeholder="PREMIUM BANK" value="'+_ccgEsc(ccg.bankName)+'"></div>'+
                        '<div class="ccg-form-group-md"><label class="ccg-form-label">Network</label><select class="ccg-form-select" id="ccg-network">'+no+'</select></div>'+
                        '<div class="ccg-form-group-md"><label class="ccg-form-label">Scene / View</label><select class="ccg-form-select" id="ccg-scene-view">'+
                            '<option value="table"'+(!ccg.sceneView||ccg.sceneView==='table'?' selected':'')+'>Table (Top-Down)</option>'+
                            '<option value="car"'+(ccg.sceneView==='car'?' selected':'')+'>Car (In Hand)</option>'+
                            '<option value="monitor"'+(ccg.sceneView==='monitor'?' selected':'')+'>Monitor (Browser Blur)</option>'+
                            '<option value="laptop"'+(ccg.sceneView==='laptop'?' selected':'')+'>Laptop (Keyboard)</option>'+
                            '<option value="window"'+(ccg.sceneView==='window'?' selected':'')+'>Window (Daylight)</option>'+
                            '<option value="wallet"'+(ccg.sceneView==='wallet'?' selected':'')+'>Wallet (Cardholder)</option>'+
                            '<option value="jeans"'+(ccg.sceneView==='jeans'?' selected':'')+'>Jeans (On Lap)</option>'+
                            '<option value="couch"'+(ccg.sceneView==='couch'?' selected':'')+'>Couch (Evening)</option>'+
                            '<option value="counter"'+(ccg.sceneView==='counter'?' selected':'')+'>Counter (Angled)</option>'+
                        '</select></div>'+
                    '</div>'+
                    (ccg.sceneView && ccg.sceneView !== 'table' ?
                    '<div class="ccg-form-row ccg-hand-row">'+
                        '<div class="ccg-form-group-md" style="flex:0 0 auto"><label class="ccg-form-label">Hand</label>'+
                            '<div class="ccg-hand-toggle">'+
                                '<button type="button" class="ccg-hand-btn'+(ccg.handGender!=='female'?' active':'')+'" data-ccg-hand="male">Male</button>'+
                                '<button type="button" class="ccg-hand-btn'+(ccg.handGender==='female'?' active':'')+'" data-ccg-hand="female">Female</button>'+
                            '</div>'+
                        '</div>'+
                        '<div class="ccg-form-group" style="flex:1 1 auto"><label class="ccg-form-label">Skin Tone</label>'+
                            '<div class="ccg-skin-tones">'+toneSwatches+'</div>'+
                        '</div>'+
                    '</div>' : '')+
                    '<div class="ccg-form-row ccg-row-meta">'+
                        '<div class="ccg-form-group" style="flex:1 1 auto"><label class="ccg-form-label">Color / Skin (drop or Ctrl+V)</label><div class="ccg-colors">'+cb+
                            '<label class="ccg-color-btn ccg-color-skin '+(ccg.skinImage?'active':'')+'" title="Upload PNG/JPG skin (or paste Ctrl+V)"><span>+</span><input type="file" id="ccg-skin-input" accept=".png,.jpg,.jpeg,.webp" hidden></label>'+
                            (ccg.skinImage?'<button class="ccg-color-btn ccg-rm-mini" id="ccg-remove-skin" title="Remove skin">×</button>':'')+
                        '</div></div>'+
                        '<div class="ccg-form-group-md" style="flex:0 0 auto"><label class="ccg-form-label">Bank Logo</label>'+
                            '<div class="ccg-logo-wrap"><label class="ccg-upload-btn '+(ccg.customLogo?'has-logo':'')+'" id="ccg-upload-label">'+(ccg.customLogo?'Logo set':'Upload Logo')+'<input type="file" id="ccg-logo-input" accept=".png,.jpg,.jpeg,.svg,.webp" hidden></label>'+
                            (ccg.customLogo?'<button class="btn btn--ghost btn--sm" id="ccg-remove-logo" title="Remove logo">×</button>':'')+'</div></div>'+
                    '</div>'+
                    (ccg.skinImage ?
                    '<div class="ccg-skin-bar">'+
                        '<label class="ccg-skin-ctl"><span>Fit</span><select id="ccg-skin-fit" class="ccg-form-select">'+
                            '<option value="cover"'+(ccg.skinFit==='cover'?' selected':'')+'>Cover</option>'+
                            '<option value="stretch"'+(ccg.skinFit==='stretch'?' selected':'')+'>Stretch</option>'+
                            '<option value="contain"'+(ccg.skinFit==='contain'?' selected':'')+'>Contain</option>'+
                        '</select></label>'+
                        '<label class="ccg-skin-ctl"><span>Zoom</span><input type="range" id="ccg-skin-zoom" min="80" max="160" step="2" value="'+ccg.skinZoom+'"></label>'+
                        '<label class="ccg-skin-ctl"><span>Dim</span><input type="range" id="ccg-skin-dim" min="0" max="0.6" step="0.05" value="'+ccg.skinDim+'"></label>'+
                        '<label class="ccg-skin-ctl"><span>Text</span><select id="ccg-skin-text" class="ccg-form-select">'+
                            '<option value="light"'+(ccg.skinText==='light'?' selected':'')+'>Light</option>'+
                            '<option value="dark"'+(ccg.skinText==='dark'?' selected':'')+'>Dark</option>'+
                        '</select></label>'+
                        '<button type="button" class="btn btn--ghost btn--sm" id="ccg-skin-reset">Reset</button>'+
                    '</div>' : '')+
                '</div>'+
                '<div class="ccg-prompt-box">'+
                    '<div class="ccg-prompt-head">'+
                        '<div class="ccg-step-tabs" role="tablist">'+
                            '<button type="button" class="ccg-step-tab'+(ccg.promptStep==='skin'?' active':'')+'" data-ccg-step="skin" title="Step 1: blank CR80 card skin/texture prompt">1. Skin</button>'+
                            '<button type="button" class="ccg-step-tab'+(ccg.promptStep!=='skin'?' active':'')+'" data-ccg-step="photo" title="Step 2: final realistic flat-lay photo prompt">2. Final Photo</button>'+
                        '</div>'+
                        (ccg.matchedInfo?'<span class="ccg-match-badge">'+_ccgEsc(ccg.matchedInfo)+'</span>':'')+
                        '<div class="ccg-prompt-actions">'+
                            '<button type="button" class="btn btn--ghost btn--sm" id="ccg-match-base" title="Match BIN with loaded Parser / BIN database">Match Base</button>'+
                            '<button type="button" class="btn btn--primary btn--sm" id="ccg-gen-prompt" title="Generate a new prompt variation">Generate</button>'+
                            '<button type="button" class="btn btn--ghost btn--sm" id="ccg-copy-prompt">Copy</button>'+
                        '</div>'+
                    '</div>'+
                    '<textarea id="ccg-prompt-out" class="ccg-prompt-ta" rows="5" placeholder="Step 1: generate a blank Skin prompt -> paste into NanoBanana -> drop/Ctrl+V skin here -> Step 2: Generate Final Photo prompt...">'+_ccgEsc(ccg.promptText||'')+'</textarea>'+
                '</div>'+
            '</div>'+
            '<div class="ccg-preview">'+
                '<div class="ccg-card-slot"><div class="ccg-card-label">FRONT</div><div class="ccg-card-scale">'+_ccgRenderFront(ccg)+'</div></div>'+
                '<div class="ccg-card-slot"><div class="ccg-card-label">BACK</div><div class="ccg-card-scale">'+_ccgRenderBack(ccg)+'</div></div>'+
            '</div>'+
        '</div>'+
    '</div>';

    _ccgBindEvents();
}

function _ccgBindEvents() {
    var area = document.getElementById('content-area');
    var gen = _CK.generator, ccg = gen.ccg;

    function lu(){
        var fw=document.getElementById('ccg-front-card'),bw=document.getElementById('ccg-back-card');
        if(fw&&fw.parentElement)fw.parentElement.innerHTML=_ccgRenderFront(ccg);
        if(bw&&bw.parentElement)bw.parentElement.innerHTML=_ccgRenderBack(ccg);
    }

    var el;
    el=document.getElementById('ccg-number'); if(el)el.addEventListener('input',function(e){var r=e.target.value.replace(/\D/g,'').slice(0,16);e.target.value=r.replace(/(.{4})/g,'$1 ').trim();ccg.cardNumber=e.target.value;lu();});
    el=document.getElementById('ccg-expiry'); if(el)el.addEventListener('input',function(e){var v=e.target.value.replace(/[^\d\/]/g,''),d=v.replace(/\//g,'');if(d.length>=2&&v.indexOf('/')===-1)v=d.slice(0,2)+'/'+d.slice(2,4);e.target.value=v.slice(0,5);ccg.expiry=e.target.value;lu();});
    el=document.getElementById('ccg-cvv'); if(el)el.addEventListener('input',function(e){e.target.value=e.target.value.replace(/\D/g,'').slice(0,4);ccg.cvv=e.target.value;lu();});
    el=document.getElementById('ccg-holder'); if(el)el.addEventListener('input',function(e){ccg.holderName=e.target.value;lu();});
    el=document.getElementById('ccg-bank'); if(el)el.addEventListener('input',function(e){ccg.bankName=e.target.value;lu();});
    el=document.getElementById('ccg-network'); if(el)el.addEventListener('change',function(e){ccg.cardNetwork=e.target.value;lu();});
    el=document.getElementById('ccg-date-layout'); if(el)el.addEventListener('change',function(e){ccg.dateLayout=e.target.value;lu();if(ccg.promptText)runPromptGen();});
    el=document.getElementById('ccg-scene-view'); if(el)el.addEventListener('change',function(e){ccg.sceneView=e.target.value;if(ccg.promptText)runPromptGen();_renderCreditCardGenerator();});
    area.querySelectorAll('[data-ccg-hand]').forEach(function(b){b.addEventListener('click',function(){ccg.handGender=b.dataset.ccgHand;if(ccg.promptText)runPromptGen();_renderCreditCardGenerator();});});
    area.querySelectorAll('[data-ccg-tone]').forEach(function(b){b.addEventListener('click',function(){ccg.skinTone=b.dataset.ccgTone;if(ccg.promptText)runPromptGen();_renderCreditCardGenerator();});});

    area.querySelectorAll('[data-ccg-color]').forEach(function(b){b.addEventListener('click',function(){ccg.colorScheme=b.dataset.ccgColor;ccg.skinImage=null;_ccgSaveSkin(ccg);_renderCreditCardGenerator();});});

    el=document.getElementById('ccg-logo-input'); if(el)el.addEventListener('change',function(e){var f=e.target.files[0];if(!f)return;var r=new FileReader();r.onload=function(ev){ccg.customLogo=ev.target.result;_renderCreditCardGenerator();toast('Logo uploaded!','success');};r.readAsDataURL(f);});
    el=document.getElementById('ccg-remove-logo'); if(el)el.addEventListener('click',function(){ccg.customLogo=null;_renderCreditCardGenerator();});

    function applySkinFile(file) {
        if (!file || !/^image\//i.test(file.type)) return;
        var r = new FileReader();
        r.onload = function(ev) {
            ccg.skinImage = ev.target.result;
            _ccgSaveSkin(ccg);
            _renderCreditCardGenerator();
            toast('Skin applied!','success');
        };
        r.readAsDataURL(file);
    }

    el=document.getElementById('ccg-skin-input'); if(el)el.addEventListener('change',function(e){applySkinFile(e.target.files[0]);});
    el=document.getElementById('ccg-remove-skin'); if(el)el.addEventListener('click',function(){ccg.skinImage=null;_ccgSaveSkin(ccg);_renderCreditCardGenerator();});
    el=document.getElementById('ccg-skin-fit'); if(el)el.addEventListener('change',function(e){ccg.skinFit=e.target.value;_ccgSaveSkin(ccg);lu();});
    el=document.getElementById('ccg-skin-zoom'); if(el)el.addEventListener('input',function(e){ccg.skinZoom=Number(e.target.value)||100;_ccgSaveSkin(ccg);lu();});
    el=document.getElementById('ccg-skin-dim'); if(el)el.addEventListener('input',function(e){ccg.skinDim=Number(e.target.value)||0;_ccgSaveSkin(ccg);lu();});
    el=document.getElementById('ccg-skin-text'); if(el)el.addEventListener('change',function(e){ccg.skinText=e.target.value;_ccgSaveSkin(ccg);lu();});
    el=document.getElementById('ccg-skin-reset'); if(el)el.addEventListener('click',function(){ccg.skinFit='cover';ccg.skinZoom=100;ccg.skinDim=0;ccg.skinText='light';_ccgSaveSkin(ccg);_renderCreditCardGenerator();});

    var prevEl = area.querySelector('.ccg-preview');
    if (prevEl) {
        prevEl.addEventListener('dragover', function(e){ e.preventDefault(); prevEl.classList.add('ccg-drop-over'); });
        prevEl.addEventListener('dragleave', function(){ prevEl.classList.remove('ccg-drop-over'); });
        prevEl.addEventListener('drop', function(e){ e.preventDefault(); prevEl.classList.remove('ccg-drop-over'); if (e.dataTransfer && e.dataTransfer.files[0]) applySkinFile(e.dataTransfer.files[0]); });
    }
    if (!window.__ccgPasteBound) {
        window.__ccgPasteBound = true;
        document.addEventListener('paste', function(e) {
            if (typeof STATE === 'undefined' || STATE.currentView !== 'gen-creditcard') return;
            var items = e.clipboardData && e.clipboardData.items;
            if (!items) return;
            for (var i = 0; i < items.length; i++) {
                if (items[i].type && items[i].type.indexOf('image/') === 0) {
                    var f = items[i].getAsFile();
                    if (f) {
                        var r = new FileReader();
                        r.onload = function(ev) {
                            var c = _CK.generator.ccg;
                            c.skinImage = ev.target.result;
                            _ccgSaveSkin(c);
                            _renderCreditCardGenerator();
                            toast('Skin pasted from clipboard!','success');
                        };
                        r.readAsDataURL(f);
                        e.preventDefault();
                        break;
                    }
                }
            }
        });
    }

    function applyParsedDump(rawText) {
        var parsed = _ccgParseCardDump(rawText);
        if (!parsed) return false;
        if (parsed.cardNumber) {
            ccg.cardNumber = parsed.cardNumber;
            var nEl = document.getElementById('ccg-number');
            if (nEl) nEl.value = parsed.cardNumber;
        }
        if (parsed.expiry) {
            ccg.expiry = parsed.expiry;
            var eEl = document.getElementById('ccg-expiry');
            if (eEl) eEl.value = parsed.expiry;
        }
        if (parsed.cvv) {
            ccg.cvv = parsed.cvv;
            var cEl = document.getElementById('ccg-cvv');
            if (cEl) cEl.value = parsed.cvv;
        }
        if (parsed.holderName) {
            ccg.holderName = parsed.holderName;
            var hEl = document.getElementById('ccg-holder');
            if (hEl) hEl.value = parsed.holderName;
        }
        if (parsed.bankName) {
            ccg.bankName = parsed.bankName;
            var bEl = document.getElementById('ccg-bank');
            if (bEl) bEl.value = parsed.bankName;
        }
        if (parsed.cardNetwork) {
            ccg.cardNetwork = parsed.cardNetwork;
            var netEl = document.getElementById('ccg-network');
            if (netEl) netEl.value = parsed.cardNetwork;
        }
        lu();
        var summary = [parsed.cardNumber, parsed.expiry, parsed.cvv, parsed.holderName].filter(Boolean).join(' · ');
        if (typeof toast === 'function') toast('Parsed: ' + summary, 'success');
        return true;
    }

    var formEl = area.querySelector('.ccg-form');
    if (formEl) {
        formEl.addEventListener('paste', function(e) {
            var txt = e.clipboardData && e.clipboardData.getData('text/plain');
            if (txt && applyParsedDump(txt)) {
                e.preventDefault();
            }
        });
    }

    el=document.getElementById('ccg-paste-data'); if(el)el.addEventListener('click',function(){
        if (navigator.clipboard && navigator.clipboard.readText) {
            navigator.clipboard.readText().then(function(txt){
                if (!applyParsedDump(txt)) {
                    if (typeof toast === 'function') toast('Could not find card data in clipboard', 'warning');
                }
            }).catch(function(){
                var manual = prompt('Paste card data text:');
                if (manual && !applyParsedDump(manual) && typeof toast === 'function') toast('Could not parse card data', 'warning');
            });
        } else {
            var manual = prompt('Paste card data text:');
            if (manual && !applyParsedDump(manual) && typeof toast === 'function') toast('Could not parse card data', 'warning');
        }
    });

    el=document.getElementById('ccg-dl-front'); if(el)el.addEventListener('click',function(){_ccgDownloadPNG('ccg-front-card','CreditCard_Front_'+Date.now()+'.png');});
    el=document.getElementById('ccg-dl-back'); if(el)el.addEventListener('click',function(){_ccgDownloadPNG('ccg-back-card','CreditCard_Back_'+Date.now()+'.png');});

    function runPromptGen() {
        if (!window.CCGPrompt) { toast('Prompt helper not loaded', 'error'); return; }
        var res;
        if (ccg.promptStep === 'skin') {
            res = window.CCGPrompt.buildSkinPrompt(ccg, { prevSkinIndex: ccg._prevSkin });
            ccg._prevSkin = res.skinIndex;
        } else {
            res = window.CCGPrompt.buildPrompt(ccg, {
                prevIndex: ccg._prevSurf,
                prevLightIndex: ccg._prevLight,
                prevWearIndex: ccg._prevWear
            });
            ccg._prevSurf = res.surfaceIndex;
            ccg._prevLight = res.lightIndex;
            ccg._prevWear = res.wearIndex;
        }
        ccg.promptText = res.prompt;
        var out = document.getElementById('ccg-prompt-out');
        if (out) out.value = res.prompt;
    }

    area.querySelectorAll('[data-ccg-step]').forEach(function(b){
        b.addEventListener('click', function(){
            ccg.promptStep = b.dataset.ccgStep;
            runPromptGen();
            _renderCreditCardGenerator();
        });
    });

    function applyBaseMatch(m) {
        if (!m) return false;
        if (m.bank) ccg.bankName = m.bank;
        if (m.network) ccg.cardNetwork = m.network;
        ccg.cardType = m.type || '';
        ccg.cardLevel = m.level || '';
        ccg.matchedInfo = [m.bank, m.type, m.level, m.country].filter(Boolean).join(' · ') || ('BIN ' + m.bin);
        runPromptGen();
        _renderCreditCardGenerator();
        toast('Matched: ' + ccg.matchedInfo, 'success');
        return true;
    }

    el=document.getElementById('ccg-prompt-out'); if(el)el.addEventListener('input',function(e){ccg.promptText=e.target.value;});
    el=document.getElementById('ccg-gen-prompt'); if(el)el.addEventListener('click',function(){runPromptGen(); toast('New prompt generated','success');});
    el=document.getElementById('ccg-copy-prompt'); if(el)el.addEventListener('click',function(){
        var txt = (document.getElementById('ccg-prompt-out')||{}).value || ccg.promptText || '';
        if (!txt.trim()) { toast('Generate a prompt first','info'); return; }
        navigator.clipboard.writeText(txt).then(function(){ toast('Prompt copied!','success'); });
    });
    el=document.getElementById('ccg-match-base'); if(el)el.addEventListener('click',function(){
        if (!window.CCGPrompt) return;
        var digits = String(ccg.cardNumber||'').replace(/\D/g,'');
        if (digits.length < 6) { toast('Enter at least 6 digits of card number','error'); return; }
        var ws = []; try { ws = JSON.parse(localStorage.getItem('ct_bw_records')||'[]'); } catch(e){}
        var hit = window.CCGPrompt.matchBinInSources(digits, {
            parserCards: typeof PARSER_STATE!=='undefined' ? PARSER_STATE.collected : [],
            parserClean: typeof PARSER_STATE!=='undefined' ? PARSER_STATE._cleanCollected : [],
            stateCards: typeof STATE!=='undefined' ? STATE.cards : [],
            workspaceRecords: ws,
            binCache: typeof BIN_CACHE!=='undefined' ? BIN_CACHE : {}
        });
        if (applyBaseMatch(hit)) return;
        if (typeof lookupBin === 'function') {
            toast('Checking BIN database...','info');
            lookupBin(digits.slice(0,6)).then(function(info){
                if (!info || info.error || (!info.bank && !info.brand && !info.type)) {
                    toast('BIN not found in base','warning');
                    return;
                }
                applyBaseMatch({
                    bin: digits.slice(0,6),
                    bank: info.bank || '',
                    brand: info.brand || '',
                    network: window.CCGPrompt.normNetwork(info.brand),
                    type: info.type || '',
                    level: info.level || '',
                    country: info.country || ''
                });
            }).catch(function(){ toast('BIN lookup failed','error'); });
        } else {
            toast('BIN not found in loaded base','warning');
        }
    });
}

function _ccgDownloadPNG(id,fn){
    var el=document.getElementById(id);if(!el){toast('Not found','error');return;}
    if(typeof html2canvas==='undefined'){var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';s.onload=function(){_ccgCapture(el,fn);};document.head.appendChild(s);return;}
    _ccgCapture(el,fn);
}

function _ccgCapture(el,fn){
    html2canvas(el,{scale:2,backgroundColor:null,useCORS:true,allowTaint:true,logging:false}).then(function(c){
        var a=document.createElement('a');a.download=fn;a.href=c.toDataURL('image/png');a.click();toast('Downloaded: '+fn,'success');
    }).catch(function(e){console.error(e);toast('Export failed','error');});
}

if (typeof module === 'object' && module.exports) {
    module.exports = { _ccgParseCardDump: _ccgParseCardDump };
}
