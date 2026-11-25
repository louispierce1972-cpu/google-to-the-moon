/* ═══════════════════════════════════════════════════════════════════
   BANK STATEMENT CORE ENGINE (v4)
   Universal Multilingual & Multicurrency Bank Statement Logic
   - Localization & regional banking presets (JP, US, UK, EU, CA, AU, SG, INT)
   - Bilinguality / Native / English term display modes
   - Date formats (DD.MM.YYYY, MM/DD/YYYY, YYYY/MM/DD, "25 Nov 2026", etc.)
   - Number & currency formatters with decimal control
   - Multi-currency & FX Traveler engine (rates, markups, sub-accounts)
   - Scenario presets (Travel, Everyday, Business/SaaS, Subscriptions, Mixed)
   - Merchant pools with POS formats, recurring debits, and descriptor truncation
   - Deterministic balance invariants (Opening + Credits - Debits = Closing)
   ═══════════════════════════════════════════════════════════════════ */

(function (root, factory) {
    if (typeof define === 'function' && define.amd) {
        define([], factory);
    } else if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root._BS_CORE = factory();
    }
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // ──────────────────────────────────────────
    // 1. REGIONAL PRESETS & BANKS
    // ──────────────────────────────────────────
    const REGIONS = {
        japan: {
            id: 'japan',
            name: 'Japan',
            flag: '🇯🇵',
            lang: 'ja',
            defaultCurrency: 'JPY',
            defaultDateFormat: 'YYYY/MM/DD',
            numberFormat: { decPlaces: 0, thousandSep: ',', decSep: '.' },
            idLabels: {
                primary: { ja: '支店番号', en: 'Branch Code', bilingual: '支店番号 / Branch Code' },
                secondary: { ja: '口座番号', en: 'Account No.', bilingual: '口座番号 / Account No.' },
                accountType: { ja: '口座種別', en: 'Account Type', bilingual: '口座種別 / Account Type' },
                accountName: { ja: '口座名義', en: 'Account Name', bilingual: '口座名義 / Account Name' }
            },
            banks: {
                mufg: { name: '三菱UFJ銀行 / MUFG Bank, Ltd.', short: 'MUFG Bank', sub: 'MUFG Bank, Ltd.', addr: '2-7-1 Marunouchi, Chiyoda-ku, Tokyo', phone: '0120-860-777', web: 'bk.mufg.jp', color: '#cc0000', currency: '¥', bsbLabel: '支店番号 / Branch Code' },
                smbc: { name: '三井住友銀行 / SMBC', short: 'SMBC', sub: 'Sumitomo Mitsui Banking Corp.', addr: '1-1-2 Marunouchi, Chiyoda-ku, Tokyo', phone: '0120-28-6079', web: 'smbc.co.jp', color: '#00a650', currency: '¥', bsbLabel: '支店番号 / Branch Code' },
                mizuho: { name: 'みずほ銀行 / Mizuho Bank', short: 'Mizuho', sub: 'Mizuho Bank, Ltd.', addr: '1-5-5 Otemachi, Chiyoda-ku, Tokyo', phone: '0120-3242-86', web: 'mizuhobank.co.jp', color: '#1e3c72', currency: '¥', bsbLabel: '支店番号 / Branch Code' },
                rakuten: { name: '楽天銀行 / Rakuten Bank', short: 'Rakuten Bank', sub: 'Rakuten Bank, Ltd.', addr: 'Shinagawa Seaside Rakuten Tower, Tokyo', phone: '0120-691-036', web: 'rakuten-bank.co.jp', color: '#bf0000', currency: '¥', bsbLabel: '支店番号 / Branch Code' },
                jcb: { name: 'JCBクレジット / JCB Credit', short: 'JCB Credit', sub: 'JCB Co., Ltd.', addr: '5-1-22 Minami-Aoyama, Minato-ku, Tokyo', phone: '0120-015-870', web: 'jcb.co.jp', color: '#00308F', currency: '¥', bsbLabel: '支店番号 / Branch Code' }
            }
        },
        us: {
            id: 'us',
            name: 'United States',
            flag: '🇺🇸',
            lang: 'en',
            defaultCurrency: 'USD',
            defaultDateFormat: 'MM/DD/YYYY',
            numberFormat: { decPlaces: 2, thousandSep: ',', decSep: '.' },
            idLabels: {
                primary: { en: 'Routing (ABA)', bilingual: 'Routing / ABA No.' },
                secondary: { en: 'Account No.', bilingual: 'Account Number' },
                accountType: { en: 'Account Type', bilingual: 'Account Type' },
                accountName: { en: 'Account Name', bilingual: 'Account Name' }
            },
            banks: {
                chase: { name: 'JPMorgan Chase Bank, N.A.', short: 'Chase', sub: 'JPMorgan Chase & Co.', addr: '270 Park Avenue, New York, NY 10017', phone: '1-800-935-9935', web: 'chase.com', color: '#117ACA', currency: '$', bsbLabel: 'Routing (ABA)' },
                bofa: { name: 'Bank of America, N.A.', short: 'Bank of America', sub: 'Bank of America Corp.', addr: '100 North Tryon St, Charlotte, NC 28255', phone: '1-800-432-1000', web: 'bankofamerica.com', color: '#E31837', currency: '$', bsbLabel: 'Routing (ABA)' },
                wells: { name: 'Wells Fargo Bank, N.A.', short: 'Wells Fargo', sub: 'Wells Fargo & Company', addr: '420 Montgomery St, San Francisco, CA 94104', phone: '1-800-869-3557', web: 'wellsfargo.com', color: '#D71E28', currency: '$', bsbLabel: 'Routing (ABA)' },
                citi: { name: 'Citibank, N.A.', short: 'Citibank', sub: 'Citigroup Inc.', addr: '388 Greenwich Street, New York, NY 10013', phone: '1-800-374-9700', web: 'citi.com', color: '#003B70', currency: '$', bsbLabel: 'Routing (ABA)' }
            }
        },
        uk: {
            id: 'uk',
            name: 'United Kingdom',
            flag: '🇬🇧',
            lang: 'en',
            defaultCurrency: 'GBP',
            defaultDateFormat: 'DD/MM/YYYY',
            numberFormat: { decPlaces: 2, thousandSep: ',', decSep: '.' },
            idLabels: {
                primary: { en: 'Sort Code', bilingual: 'Sort Code' },
                secondary: { en: 'Account No.', bilingual: 'Account Number' },
                accountType: { en: 'Account Type', bilingual: 'Account Type' },
                accountName: { en: 'Account Name', bilingual: 'Account Name' }
            },
            banks: {
                barclays: { name: 'Barclays Bank UK PLC', short: 'Barclays', sub: 'Barclays PLC', addr: '1 Churchill Place, London E14 5HP', phone: '+44 24 7684 2100', web: 'barclays.co.uk', color: '#00AEEF', currency: '£', bsbLabel: 'Sort Code' },
                hsbc_uk: { name: 'HSBC UK Bank plc', short: 'HSBC UK', sub: 'HSBC Holdings plc', addr: '1 Centenary Square, Birmingham B1 1HQ', phone: '+44 3457 404 404', web: 'hsbc.co.uk', color: '#DB0011', currency: '£', bsbLabel: 'Sort Code' },
                lloyds: { name: 'Lloyds Bank plc', short: 'Lloyds Bank', sub: 'Lloyds Banking Group plc', addr: '25 Gresham Street, London EC2V 7HN', phone: '+44 345 300 0000', web: 'lloydsbank.com', color: '#006A4E', currency: '£', bsbLabel: 'Sort Code' },
                natwest: { name: 'National Westminster Bank Plc', short: 'NatWest', sub: 'NatWest Group plc', addr: '250 Bishopsgate, London EC2M 4AA', phone: '+44 3457 888 444', web: 'natwest.com', color: '#5A1B6B', currency: '£', bsbLabel: 'Sort Code' },
                revolut_uk: { name: 'Revolut Ltd (UK)', short: 'Revolut UK', sub: 'Revolut Ltd', addr: '7 Westferry Circus, London E14 4HD', phone: '+44 203 322 8352', web: 'revolut.com', color: '#0075EB', currency: '£', bsbLabel: 'Sort Code' }
            }
        },
        eu: {
            id: 'eu',
            name: 'European Union / Germany',
            flag: '🇪🇺',
            lang: 'de',
            defaultCurrency: 'EUR',
            defaultDateFormat: 'DD.MM.YYYY',
            numberFormat: { decPlaces: 2, thousandSep: '.', decSep: ',' },
            idLabels: {
                primary: { de: 'BIC / SWIFT', fr: 'Code BIC', bilingual: 'BIC / SWIFT' },
                secondary: { de: 'IBAN', fr: 'IBAN', bilingual: 'IBAN' },
                accountType: { de: 'Kontoart', fr: 'Type de compte', bilingual: 'Kontoart / Account Type' },
                accountName: { de: 'Kontoinhaber', fr: 'Titulaire du compte', bilingual: 'Kontoinhaber / Account Name' }
            },
            banks: {
                deutsche: { name: 'Deutsche Bank AG', short: 'Deutsche Bank', sub: 'Deutsche Bank Group', addr: 'Taunusanlage 12, 60325 Frankfurt am Main', phone: '+49 69 910-10000', web: 'deutsche-bank.de', color: '#0018A8', currency: '€', bsbLabel: 'BIC / SWIFT' },
                bnp: { name: 'BNP Paribas S.A.', short: 'BNP Paribas', sub: 'BNP Paribas Group', addr: '16 boulevard des Italiens, 75009 Paris', phone: '+33 1 40 14 40 00', web: 'mabanque.bnpparibas', color: '#00915A', currency: '€', bsbLabel: 'BIC / SWIFT' },
                santander: { name: 'Banco Santander, S.A.', short: 'Santander', sub: 'Grupo Santander', addr: 'Paseo de Pereda 9-12, 39004 Santander', phone: '+34 915 123 123', web: 'bancosantander.es', color: '#EC0000', currency: '€', bsbLabel: 'BIC / SWIFT' },
                n26: { name: 'N26 Bank AG', short: 'N26', sub: 'The Mobile Bank', addr: 'Voltairestraße 8, 10179 Berlin', phone: '+49 30 3642 8582', web: 'n26.com', color: '#36A18B', currency: '€', bsbLabel: 'BIC / SWIFT' },
                revolut_eu: { name: 'Revolut Bank UAB', short: 'Revolut EU', sub: 'Revolut Group', addr: 'Konstitucijos ave. 21B, 08130 Vilnius', phone: '+370 5 214 3608', web: 'revolut.com', color: '#1969FF', currency: '€', bsbLabel: 'BIC / SWIFT' }
            }
        },
        canada: {
            id: 'canada',
            name: 'Canada',
            flag: '🇨🇦',
            lang: 'en',
            defaultCurrency: 'CAD',
            defaultDateFormat: 'YYYY-MM-DD',
            numberFormat: { decPlaces: 2, thousandSep: ',', decSep: '.' },
            idLabels: {
                primary: { en: 'Transit / Institution', bilingual: 'Transit / Inst. No.' },
                secondary: { en: 'Account No.', bilingual: 'Account Number' },
                accountType: { en: 'Account Type', bilingual: 'Account Type' },
                accountName: { en: 'Account Name', bilingual: 'Account Name' }
            },
            banks: {
                rbc: { name: 'Royal Bank of Canada', short: 'RBC Royal Bank', sub: 'Royal Bank of Canada', addr: '200 Bay Street, Toronto, ON M5J 2J5', phone: '1-800-769-2511', web: 'rbcroyalbank.com', color: '#0051A5', currency: 'CA$', bsbLabel: 'Transit / Inst.' },
                td: { name: 'Toronto-Dominion Bank', short: 'TD Canada Trust', sub: 'TD Bank Group', addr: '66 Wellington St W, Toronto, ON M5K 1A2', phone: '1-866-222-3456', web: 'td.com', color: '#008A00', currency: 'CA$', bsbLabel: 'Transit / Inst.' },
                scotia: { name: 'The Bank of Nova Scotia', short: 'Scotiabank', sub: 'Scotiabank', addr: '44 King Street West, Toronto, ON M5H 1H1', phone: '1-800-472-6842', web: 'scotiabank.com', color: '#EC111A', currency: 'CA$', bsbLabel: 'Transit / Inst.' }
            }
        },
        australia: {
            id: 'australia',
            name: 'Australia',
            flag: '🇦🇺',
            lang: 'en',
            defaultCurrency: 'AUD',
            defaultDateFormat: 'DD/MM/YYYY',
            numberFormat: { decPlaces: 2, thousandSep: ',', decSep: '.' },
            idLabels: {
                primary: { en: 'BSB Number', bilingual: 'BSB Number' },
                secondary: { en: 'Account No.', bilingual: 'Account Number' },
                accountType: { en: 'Account Type', bilingual: 'Account Type' },
                accountName: { en: 'Account Name', bilingual: 'Account Name' }
            },
            banks: {
                commbank: { name: 'Commonwealth Bank of Australia', short: 'CommBank', sub: 'CBA Group', addr: '11 Harbour St, Sydney NSW 2000', phone: '+61 13 2221', web: 'commbank.com.au', color: '#FFCC00', currency: 'A$', bsbLabel: 'BSB Number' },
                anz: { name: 'Australia and New Zealand Banking Group', short: 'ANZ Bank', sub: 'ANZ Group', addr: '833 Collins St, Docklands VIC 3008', phone: '+61 13 13 14', web: 'anz.com.au', color: '#007DBA', currency: 'A$', bsbLabel: 'BSB Number' },
                westpac: { name: 'Westpac Banking Corporation', short: 'Westpac', sub: 'Westpac Group', addr: '275 Kent St, Sydney NSW 2000', phone: '+61 13 20 32', web: 'westpac.com.au', color: '#DA1710', currency: 'A$', bsbLabel: 'BSB Number' },
                nab: { name: 'National Australia Bank Limited', short: 'NAB', sub: 'NAB Group', addr: '395 Bourke St, Melbourne VIC 3000', phone: '+61 13 22 65', web: 'nab.com.au', color: '#B60000', currency: 'A$', bsbLabel: 'BSB Number' }
            }
        },
        singapore: {
            id: 'singapore',
            name: 'Singapore',
            flag: '🇸🇬',
            lang: 'en',
            defaultCurrency: 'SGD',
            defaultDateFormat: 'DD/MM/YYYY',
            numberFormat: { decPlaces: 2, thousandSep: ',', decSep: '.' },
            idLabels: {
                primary: { en: 'Bank & Branch Code', bilingual: 'Bank / Branch Code' },
                secondary: { en: 'Account No.', bilingual: 'Account Number' },
                accountType: { en: 'Account Type', bilingual: 'Account Type' },
                accountName: { en: 'Account Name', bilingual: 'Account Name' }
            },
            banks: {
                dbs: { name: 'DBS Bank Ltd', short: 'DBS Bank', sub: 'DBS Group Holdings', addr: '12 Marina Boulevard, Marina Bay Financial Centre, Singapore 018982', phone: '+65 1800 111 1111', web: 'dbs.com.sg', color: '#E11B22', currency: 'S$', bsbLabel: 'Bank/Branch Code' },
                ocbc: { name: 'Oversea-Chinese Banking Corporation', short: 'OCBC Bank', sub: 'OCBC Group', addr: '65 Chulia Street, OCBC Centre, Singapore 049513', phone: '+65 1800 363 3333', web: 'ocbc.com', color: '#ED1C24', currency: 'S$', bsbLabel: 'Bank/Branch Code' },
                uob: { name: 'United Overseas Bank Limited', short: 'UOB', sub: 'UOB Group', addr: '80 Raffles Place, UOB Plaza, Singapore 048624', phone: '+65 1800 222 2121', web: 'uob.com.sg', color: '#0B2363', currency: 'S$', bsbLabel: 'Bank/Branch Code' }
            }
        },
        international: {
            id: 'international',
            name: 'Global Neobank (Wise / Revolut)',
            flag: '🌐',
            lang: 'en',
            defaultCurrency: 'USD',
            defaultDateFormat: 'DD MMM YYYY',
            numberFormat: { decPlaces: 2, thousandSep: ',', decSep: '.' },
            idLabels: {
                primary: { en: 'Routing / BIC', bilingual: 'Routing / BIC Code' },
                secondary: { en: 'IBAN / Account', bilingual: 'IBAN / Account Number' },
                accountType: { en: 'Account Type', bilingual: 'Account Type' },
                accountName: { en: 'Account Name', bilingual: 'Account Name' }
            },
            banks: {
                wise: { name: 'Wise Payments Ltd', short: 'Wise', sub: 'Wise Multi-Currency Account', addr: '56 Shoreditch High Street, London E1 6JJ', phone: '+44 20 3695 0999', web: 'wise.com', color: '#9FE870', currency: '$', bsbLabel: 'Routing / BIC' },
                revolut: { name: 'Revolut Global', short: 'Revolut', sub: 'Revolut Global Payments', addr: '7 Westferry Circus, London E14 4HD', phone: '+44 203 322 8352', web: 'revolut.com', color: '#0075EB', currency: '$', bsbLabel: 'Routing / BIC' }
            }
        }
    };

    // ──────────────────────────────────────────
    // 2. CURRENCY DEFINITIONS & SYMBOLS
    // ──────────────────────────────────────────
    const CURRENCIES = {
        USD: { code: 'USD', symbol: '$', symbolPosition: 'before', decPlaces: 2 },
        EUR: { code: 'EUR', symbol: '€', symbolPosition: 'after', decPlaces: 2 },
        GBP: { code: 'GBP', symbol: '£', symbolPosition: 'before', decPlaces: 2 },
        JPY: { code: 'JPY', symbol: '¥', symbolPosition: 'before', decPlaces: 0 },
        CAD: { code: 'CAD', symbol: 'CA$', symbolPosition: 'before', decPlaces: 2 },
        AUD: { code: 'AUD', symbol: 'A$', symbolPosition: 'before', decPlaces: 2 },
        SGD: { code: 'SGD', symbol: 'S$', symbolPosition: 'before', decPlaces: 2 },
        CHF: { code: 'CHF', symbol: 'CHF', symbolPosition: 'before', decPlaces: 2 },
        THB: { code: 'THB', symbol: '฿', symbolPosition: 'before', decPlaces: 2 },
        KHR: { code: 'KHR', symbol: '៛', symbolPosition: 'after', decPlaces: 0 },
        AED: { code: 'AED', symbol: 'AED', symbolPosition: 'before', decPlaces: 2 },
        TRY: { code: 'TRY', symbol: '₺', symbolPosition: 'before', decPlaces: 2 },
        VND: { code: 'VND', symbol: '₫', symbolPosition: 'after', decPlaces: 0 }
    };

    // Approximate cross rates vs USD (for realistic FX conversions)
    const FX_RATES_VS_USD = {
        USD: 1.0,
        EUR: 0.92,
        GBP: 0.79,
        JPY: 154.5,
        CAD: 1.39,
        AUD: 1.54,
        SGD: 1.34,
        CHF: 0.88,
        THB: 34.6,
        KHR: 4050,
        AED: 3.67,
        TRY: 34.4,
        VND: 25400
    };

    // ──────────────────────────────────────────
    // 3. I18N DICTIONARY FOR STATEMENT TERMS
    // ──────────────────────────────────────────
    const I18N_TERMS = {
        accountTypeSavings: {
            ja: '普通預金',
            de: 'Sparkonto',
            fr: 'Compte d\'épargne',
            es: 'Cuenta de Ahorros',
            en: 'Savings Account'
        },
        accountTypeChecking: {
            ja: '当座預金',
            de: 'Girokonto',
            fr: 'Compte Courant',
            es: 'Cuenta Corriente',
            en: 'Checking Account'
        },
        accountTypeBusiness: {
            ja: 'ビジネス口座',
            de: 'Geschäftskonto',
            fr: 'Compte Professionnel',
            es: 'Cuenta Comercial',
            en: 'Business Account'
        },
        accountNo: {
            ja: '口座番号',
            de: 'Kontonummer',
            fr: 'Numéro de compte',
            es: 'Número de cuenta',
            en: 'Account No.'
        },
        accountName: {
            ja: '口座名義',
            de: 'Kontoinhaber',
            fr: 'Titulaire du compte',
            es: 'Titular de la cuenta',
            en: 'Account Name'
        },
        accountType: {
            ja: '口座種別',
            de: 'Kontoart',
            fr: 'Type de compte',
            es: 'Tipo de cuenta',
            en: 'Account Type'
        },
        dateOpened: {
            ja: '開設日',
            de: 'Eröffnungsdatum',
            fr: 'Date d\'ouverture',
            es: 'Fecha de apertura',
            en: 'Date Opened'
        },
        statementPeriod: {
            ja: '取引明細期間',
            de: 'Kontoauszugszeitraum',
            fr: 'Période du relevé',
            es: 'Período del extracto',
            en: 'Statement Period'
        },
        openingBalance: {
            ja: '前回残高',
            de: 'Anfangssaldo',
            fr: 'Solde initial',
            es: 'Saldo inicial',
            en: 'Opening Balance'
        },
        credits: {
            ja: '入金合計',
            de: 'Gutschriften',
            fr: 'Total crédits',
            es: 'Total abonos',
            en: 'Credits / Deposits'
        },
        debits: {
            ja: '出金合計',
            de: 'Belastungen',
            fr: 'Total débits',
            es: 'Total cargos',
            en: 'Debits / Withdrawals'
        },
        closingBalance: {
            ja: '現在残高',
            de: 'Schlusssaldo',
            fr: 'Nouveau solde',
            es: 'Saldo final',
            en: 'Closing Balance'
        },
        date: {
            ja: '日付',
            de: 'Datum',
            fr: 'Date',
            es: 'Fecha',
            en: 'Date'
        },
        details: {
            ja: '取引内容',
            de: 'Beschreibung / Details',
            fr: 'Détails des opérations',
            es: 'Concepto / Detalles',
            en: 'Transaction Details'
        },
        amount: {
            ja: '金額',
            de: 'Betrag',
            fr: 'Montant',
            es: 'Importe',
            en: 'Amount'
        },
        balance: {
            ja: '残高',
            de: 'Saldo',
            fr: 'Solde',
            es: 'Saldo',
            en: 'Balance'
        },
        page: {
            ja: 'ページ 1 / 1',
            de: 'Seite 1 von 1',
            fr: 'Page 1 sur 1',
            es: 'Página 1 de 1',
            en: 'Page 1 of 1'
        },
        issueDate: {
            ja: '発行日',
            de: 'Ausstellungsdatum',
            fr: 'Date d\'émission',
            es: 'Fecha de emisión',
            en: 'Issue Date'
        },
        disclaimer: {
            ja: '本明細書は発行時点の情報に基づいて作成されています。',
            de: 'Dieser Auszug entspricht dem Stand zum Zeitpunkt der Ausstellung.',
            fr: 'Ce relevé est exact au moment de son émission.',
            es: 'Este extracto es exacto al momento de su emisión.',
            en: 'This statement is accurate at the time of issue.'
        }
    };

    /**
     * Resolves a term based on display mode ('bilingual', 'local', or 'english')
     */
    function resolveTerm(termKey, lang, mode) {
        const item = I18N_TERMS[termKey];
        if (!item) return termKey;
        const en = item.en || '';
        const loc = item[lang] || item.ja || item.de || item.fr || en;
        if (mode === 'english' || lang === 'en') return en;
        if (mode === 'local') return loc;
        // bilingual
        return loc === en ? en : `${loc} / ${en}`;
    }

    // ──────────────────────────────────────────
    // 4. DATE AND MONEY FORMATTING
    // ──────────────────────────────────────────
    const MONTH_NAMES_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const MONTH_NAMES_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    /**
     * Format a Date object with specified pattern
     */
    function formatDate(d, pattern) {
        if (!d) return '';
        const dt = d instanceof Date ? d : new Date(d);
        if (isNaN(dt.getTime())) return String(d);

        const yyyy = dt.getFullYear();
        const mm = String(dt.getMonth() + 1).padStart(2, '0');
        const dd = String(dt.getDate()).padStart(2, '0');
        const mShort = MONTH_NAMES_SHORT[dt.getMonth()];
        const mFull = MONTH_NAMES_FULL[dt.getMonth()];

        switch (pattern) {
            case 'DD.MM.YYYY':
                return `${dd}.${mm}.${yyyy}`;
            case 'MM/DD/YYYY':
                return `${mm}/${dd}/${yyyy}`;
            case 'YYYY/MM/DD':
                return `${yyyy}/${mm}/${dd}`;
            case 'YYYY-MM-DD':
                return `${yyyy}-${mm}-${dd}`;
            case 'DD/MM/YYYY':
                return `${dd}/${mm}/${yyyy}`;
            case 'MMM DD, YYYY':
                return `${mShort} ${dd}, ${yyyy}`;
            case 'DD MMM YYYY':
            default:
                return `${dd} ${mShort} ${yyyy}`;
        }
    }

    /**
     * Format money with currency symbol, decimals, and custom delimiters
     */
    function formatMoney(amount, currencyCode, opts) {
        const cCode = (currencyCode || 'USD').toUpperCase();
        const cur = CURRENCIES[cCode] || { code: cCode, symbol: cCode + ' ', symbolPosition: 'before', decPlaces: 2 };
        const o = opts || {};
        const dec = typeof o.decPlaces === 'number' ? o.decPlaces : cur.decPlaces;
        const thousandSep = o.thousandSep !== undefined ? o.thousandSep : ',';
        const decSep = o.decSep !== undefined ? o.decSep : '.';

        const val = Math.abs(Number(amount) || 0);
        const fixed = val.toFixed(dec);
        const parts = fixed.split('.');
        const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, thousandSep);
        const numStr = dec > 0 ? (intPart + decSep + (parts[1] || '')) : intPart;

        const sign = Number(amount) < 0 ? '-' : (o.withPlus && Number(amount) > 0 ? '+' : '');
        const sym = cur.symbol;

        if (cur.symbolPosition === 'after') {
            return `${sign}${numStr} ${sym}`.trim();
        }
        return `${sign}${sym}${numStr}`;
    }

    // ──────────────────────────────────────────
    // 5. FX CONVERTER & TRAVELER ENGINE
    // ──────────────────────────────────────────
    /**
     * Compute foreign exchange conversion between currencies
     */
    function convertFX(baseCurrency, targetCurrency, baseAmount, fxMarkupPercent) {
        const b = (baseCurrency || 'USD').toUpperCase();
        const t = (targetCurrency || 'USD').toUpperCase();
        const rateB = FX_RATES_VS_USD[b] || 1.0;
        const rateT = FX_RATES_VS_USD[t] || 1.0;

        // Rate: 1 baseCurrency = X targetCurrency
        const rawCrossRate = rateT / rateB;
        const targetAmount = baseAmount * rawCrossRate;

        // FX markup fee on base currency (e.g. 1.5% bank markup)
        const markupPct = fxMarkupPercent || 0;
        const fee = baseAmount * (markupPct / 100);

        return {
            baseCurrency: b,
            targetCurrency: t,
            baseAmount,
            targetAmount: Math.round(targetAmount * 100) / 100,
            rate: rawCrossRate,
            fee: Math.round(fee * 100) / 100,
            markupPct
        };
    }

    // ──────────────────────────────────────────
    // 6. SCENARIO PRESETS & MERCHANT POOLS
    // ──────────────────────────────────────────
    const MERCHANT_POOLS = {
        travel: [
            { desc: 'AIRBNB *HM94KL7 BOOKING', cat: 'travel', min: 80, max: 450, cur: 'USD' },
            { desc: 'BOOKING.COM *HOTEL RES', cat: 'travel', min: 65, max: 320, cur: 'EUR' },
            { desc: 'AGODA *BANGKOK RESORT', cat: 'travel', min: 1400, max: 6200, cur: 'THB' },
            { desc: 'MARRIOTT HOTELS & SUITES', cat: 'travel', min: 140, max: 480, cur: 'USD' },
            { desc: 'GRAB *RIDES & TRANSPORT', cat: 'travel', min: 120, max: 580, cur: 'THB' },
            { desc: 'UBER *TRIP RIDESHARE', cat: 'travel', min: 14, max: 48, cur: 'USD' },
            { desc: 'BANGKOK AIRWAYS TICKET', cat: 'travel', min: 2800, max: 8500, cur: 'THB' },
            { desc: 'DUTY FREE AIRPORT BKK', cat: 'travel', min: 35, max: 210, cur: 'USD' },
            { desc: 'ATM CASH WITHDRAWAL BKK', cat: 'travel', min: 5000, max: 10000, cur: 'THB', isAtm: true },
            { desc: 'STARBUCKS AIRPORT TERMINAL', cat: 'travel', min: 180, max: 420, cur: 'THB' },
            { desc: '7-ELEVEN SUKHUMVIT BANGKOK', cat: 'travel', min: 140, max: 680, cur: 'THB' },
            { desc: 'BOLT *RIDE PHUKET TH', cat: 'travel', min: 220, max: 650, cur: 'THB' },
            { desc: 'SIEM REAP ANGKOR PASS', cat: 'travel', min: 37, max: 72, cur: 'USD' }
        ],
        everyday: [
            { desc: 'WHOLE FOODS MARKET #1042', cat: 'grocery', min: 32, max: 185 },
            { desc: 'TRADER JOE\'S #541 QPS', cat: 'grocery', min: 24, max: 115 },
            { desc: 'TESCO EXPRESS 3942', cat: 'grocery', min: 12, max: 65 },
            { desc: 'CARREFOUR CITY SUPERMARCHE', cat: 'grocery', min: 18, max: 94 },
            { desc: 'SHELL OIL 57421894', cat: 'gas', min: 35, max: 85 },
            { desc: 'BP CONNECT HIGHWAY 101', cat: 'gas', min: 40, max: 92 },
            { desc: 'STARBUCKS COFFEE #29401', cat: 'dining', min: 4.5, max: 18 },
            { desc: 'MCDONALD\'S RESTAURANT #49', cat: 'dining', min: 8, max: 32 },
            { desc: 'LOCAL BISTRO & CAFE', cat: 'dining', min: 22, max: 78 },
            { desc: 'CVS PHARMACY #04921', cat: 'medical', min: 14, max: 68 },
            { desc: 'BOOTS PHARMACY CENTRAL', cat: 'medical', min: 9, max: 54 },
            { desc: 'PARKMOBILE PARKING APP', cat: 'transport', min: 4, max: 18 },
            { desc: 'METRO COMMUTE TICKET', cat: 'transport', min: 5, max: 25 },
            { desc: 'SQ *GREEN ARTISAN BAKERY', cat: 'local', min: 6.5, max: 28 },
            { desc: 'SUMUP *CORNER CAFE & DELI', cat: 'local', min: 8, max: 34 }
        ],
        business: [
            { desc: 'AWS CLOUD SERVICES #9401', cat: 'saas', min: 45, max: 820 },
            { desc: 'GOOGLE WORKSPACE SUITE', cat: 'saas', min: 12, max: 72, recurring: true },
            { desc: 'GITHUB INC *ORGANIZATION', cat: 'saas', min: 21, max: 63, recurring: true },
            { desc: 'OPENAI *API USAGE SERVICE', cat: 'saas', min: 25, max: 350 },
            { desc: 'ANTHROPIC CLAUDE API SVC', cat: 'saas', min: 30, max: 400 },
            { desc: 'VERCEL INC *PRO HOSTING', cat: 'saas', min: 20, max: 60, recurring: true },
            { desc: 'FIGMA *DESIGN TEAMS TEAM', cat: 'saas', min: 15, max: 90, recurring: true },
            { desc: 'SLACK TECHNOLOGIES INC', cat: 'saas', min: 18, max: 85, recurring: true },
            { desc: 'NOTION LABS INC WORKSPACE', cat: 'saas', min: 10, max: 50, recurring: true },
            { desc: 'NAMECHEAP *DOMAINS & DNS', cat: 'domain', min: 14, max: 58 },
            { desc: 'CLOUDFLARE INC SUBSCRIPTION', cat: 'saas', min: 20, max: 120, recurring: true },
            { desc: 'ZOOM VIDEO COMMUNICATIONS', cat: 'saas', min: 15.99, max: 49.99, recurring: true },
            { desc: 'HETZNER ONLINE GMBH CLOUD', cat: 'saas', min: 16, max: 110 }
        ],
        subscriptions: [
            { desc: 'NETFLIX.COM MONTHLY PLAN', cat: 'sub', min: 15.99, max: 22.99, recurring: true },
            { desc: 'SPOTIFY USA PREMIUM MUSIC', cat: 'sub', min: 11.99, max: 17.99, recurring: true },
            { desc: 'APPLE.COM/BILL ITUNES SVC', cat: 'sub', min: 2.99, max: 14.99, recurring: true },
            { desc: 'YOUTUBE PREMIUM INDIVIDUAL', cat: 'sub', min: 13.99, max: 22.99, recurring: true },
            { desc: 'CHATGPT PLUS SUBSCRIPTION', cat: 'sub', min: 20, max: 20, recurring: true },
            { desc: 'AMAZON PRIME MEMBERSHIP', cat: 'sub', min: 14.99, max: 14.99, recurring: true },
            { desc: 'MIDJOURNEY AI MONTHLY', cat: 'sub', min: 30, max: 60, recurring: true },
            { desc: 'DISNEY PLUS STREAMING', cat: 'sub', min: 9.99, max: 15.99, recurring: true },
            { desc: 'ADOBE CREATIVE CLOUD PLAN', cat: 'sub', min: 54.99, max: 89.99, recurring: true }
        ],
        income: [
            { ja: '給与振込 SALARY DEPOSIT', de: 'GEHALT / SALARY PAYMENT', fr: 'VIREMENT SALAIRE', en: 'DIRECT DEPOSIT SALARY PAYROLL', min: 2800, max: 5200 },
            { ja: '振込入金 WIRE TRANSFER IN', de: 'ÜBERWEISUNGSGUTSCHRIFT', fr: 'VIREMENT REÇU', en: 'CLIENT INVOICE WIRE SETTLEMENT', min: 1200, max: 3500 },
            { ja: '利息 INTEREST CREDIT', de: 'ZINSGUTSCHRIFT', fr: 'INTÉRÊTS CRÉDITEURS', en: 'MONTHLY INTEREST CREDIT', min: 4, max: 28 }
        ]
    };

    /**
     * Truncate long merchant descriptors realistically like banking POS terminals
     */
    function truncateDescriptor(text, maxLen) {
        if (!maxLen || !text) return text;
        const clean = String(text).trim();
        if (clean.length <= maxLen) return clean;
        return clean.slice(0, maxLen).trim();
    }

    // ──────────────────────────────────────────
    // 7. BALANCED GENERATOR ENGINE
    // ──────────────────────────────────────────
    /**
     * Random integer between a and b inclusive
     */
    function randomInt(a, b) {
        return Math.floor(Math.random() * (b - a + 1)) + a;
    }

    /**
     * Pick random item from array
     */
    function pickRandom(arr) {
        if (!arr || !arr.length) return null;
        return arr[Math.floor(Math.random() * arr.length)];
    }

    /**
     * Generate transactions with strict balance invariant:
     * Opening Balance + Sum(Credits) - Sum(Debits) = Closing Balance
     */
    function generateStatementTransactions(config) {
        const cfg = config || {};
        const region = REGIONS[cfg.country] || REGIONS.japan;
        const baseCurrency = (cfg.accountCurrency || region.defaultCurrency || 'USD').toUpperCase();
        const baseCurInfo = CURRENCIES[baseCurrency] || CURRENCIES.USD;

        const from = cfg.dateFrom ? new Date(cfg.dateFrom) : new Date(Date.now() - 30 * 86400000);
        const to = cfg.dateTo ? new Date(cfg.dateTo) : new Date();
        let days = Math.ceil((to - from) / 86400000);
        if (days < 1) days = 30;
        if (days > 90) days = 90;

        const scenario = cfg.scenario || 'everyday'; // 'travel' | 'everyday' | 'business' | 'subscriptions' | 'mixed'
        const isTraveler = cfg.travelerMode || scenario === 'travel';
        const fxMarkup = cfg.fxMarkupPercent || 1.5;
        const fxSettlementMode = cfg.fxSettlementMode || 'direct'; // 'direct' | 'markup' | 'subaccount'
        const truncationLen = cfg.truncationLength || 0; // 0 = off, 22, 28, 35
        const card4 = cfg.cardNumber ? String(cfg.cardNumber).replace(/\s/g, '').slice(-4) : '1016';

        // Scale factors for JPY vs USD/EUR
        const isJpyBase = baseCurrency === 'JPY';
        const moneyMultiplier = isJpyBase ? 150 : 1;

        // Balance handling:
        let openBal = typeof cfg.openingBalance === 'number' && cfg.openingBalance > 0
            ? cfg.openingBalance
            : (isJpyBase ? randomInt(350000, 2200000) : randomInt(2500, 18000));

        const transactions = [];

        // 1. Recurring Subscriptions schedule (fixed on day 5, 12, 19, 25)
        const subPool = MERCHANT_POOLS.subscriptions;
        const scheduledSubDays = [5, 15, 24];
        scheduledSubDays.forEach(dayOffset => {
            const txDate = new Date(from);
            txDate.setDate(from.getDate() + dayOffset);
            if (txDate <= to) {
                const item = pickRandom(subPool);
                let amt = Math.round((randomInt(item.min * 100, item.max * 100) / 100) * moneyMultiplier);
                if (isJpyBase) amt = Math.round(amt);
                const desc = truncateDescriptor(item.desc, truncationLen);
                transactions.push({
                    date: txDate,
                    desc: desc,
                    card: card4,
                    amount: amt,
                    type: 'debit',
                    category: 'subscription',
                    fx: null
                });
            }
        });

        // 2. Salary / Funding Inflow (1-2 credits per month)
        const incomeOffsets = [randomInt(1, 4), randomInt(15, 20)];
        incomeOffsets.forEach(pd => {
            const txDate = new Date(from);
            txDate.setDate(from.getDate() + pd);
            if (txDate <= to) {
                const incItem = pickRandom(MERCHANT_POOLS.income);
                const lang = region.lang || 'en';
                const incTitle = incItem[lang] || incItem.en;
                let incAmt = Math.round((randomInt(incItem.min * 100, incItem.max * 100) / 100) * moneyMultiplier);
                if (isJpyBase) incAmt = Math.round(incAmt);
                transactions.push({
                    date: txDate,
                    desc: truncateDescriptor(incTitle, truncationLen),
                    card: null,
                    amount: incAmt,
                    type: 'credit',
                    category: 'income',
                    fx: null
                });
            }
        });

        // 3. Regular daily transactions based on selected scenario
        let activePool = [];
        if (scenario === 'travel') {
            activePool = MERCHANT_POOLS.travel;
        } else if (scenario === 'business') {
            activePool = MERCHANT_POOLS.business;
        } else if (scenario === 'subscriptions') {
            activePool = MERCHANT_POOLS.subscriptions;
        } else if (scenario === 'mixed') {
            activePool = MERCHANT_POOLS.everyday.concat(MERCHANT_POOLS.travel, MERCHANT_POOLS.business);
        } else {
            activePool = MERCHANT_POOLS.everyday;
        }

        for (let day = 0; day < days; day++) {
            const txDate = new Date(from);
            txDate.setDate(from.getDate() + day);
            if (txDate > to) break;

            // 0 to 3 transactions per day
            const txCount = randomInt(0, 3);
            for (let t = 0; t < txCount; t++) {
                const item = pickRandom(activePool);
                if (!item) continue;

                let txAmountInBase = 0;
                let fxInfo = null;

                // Check if FX conversion is involved (traveler mode or item has specific foreign currency)
                const isForeign = isTraveler && (item.cur || Math.random() < 0.65);
                const origCurrency = isForeign
                    ? (item.cur || (baseCurrency === 'USD' ? 'THB' : (baseCurrency === 'EUR' ? 'USD' : 'EUR')))
                    : baseCurrency;

                if (origCurrency !== baseCurrency) {
                    // Item in foreign currency
                    let rawForeignAmt = randomInt(item.min * 10, item.max * 10) / 10;
                    if (origCurrency === 'THB' || origCurrency === 'JPY' || origCurrency === 'KHR') {
                        rawForeignAmt = Math.round(rawForeignAmt * 10);
                    }
                    const fx = convertFX(baseCurrency, origCurrency, 1, fxMarkup);
                    // Base amount = foreign / rate
                    let baseAmt = rawForeignAmt / fx.rate;
                    if (fxSettlementMode === 'markup') {
                        baseAmt = baseAmt * (1 + (fxMarkup / 100));
                    }
                    baseAmt = Math.round(baseAmt * 100) / 100;
                    if (isJpyBase) baseAmt = Math.round(baseAmt);

                    txAmountInBase = baseAmt;
                    fxInfo = {
                        origCurrency,
                        origAmount: rawForeignAmt,
                        rate: fx.rate,
                        markupPct: fxMarkup,
                        mode: fxSettlementMode,
                        settlementText: fxSettlementMode === 'subaccount'
                            ? `Debited from ${origCurrency} pocket (0% FX fee)`
                            : `FX Rate: 1 ${baseCurrency} = ${fx.rate.toFixed(4)} ${origCurrency}${fxMarkup > 0 ? ` (incl. ${fxMarkup}% fee)` : ''}`
                    };
                } else {
                    let baseAmt = Math.round((randomInt(item.min * 100, item.max * 100) / 100) * moneyMultiplier);
                    if (isJpyBase) baseAmt = Math.round(baseAmt);
                    txAmountInBase = baseAmt;
                }

                if (txAmountInBase <= 0) txAmountInBase = isJpyBase ? 500 : 5.00;

                const useCard = !item.isAtm && Math.random() > 0.25;
                transactions.push({
                    date: txDate,
                    desc: truncateDescriptor(item.desc, truncationLen),
                    card: useCard ? card4 : null,
                    amount: txAmountInBase,
                    type: 'debit',
                    category: item.cat || 'general',
                    fx: fxInfo
                });
            }
        }

        // Sort chronologically
        transactions.sort((a, b) => a.date - b.date);

        // 4. Calculate exact running balance and totals
        let running = openBal;
        let totalCredits = 0;
        let totalDebits = 0;

        transactions.forEach(tx => {
            if (tx.type === 'credit') {
                totalCredits += tx.amount;
                running += tx.amount;
            } else {
                totalDebits += tx.amount;
                running -= tx.amount;
            }
            tx.balance = Math.round(running * 100) / 100;
        });

        // Exact balance invariant
        const closingBal = Math.round(running * 100) / 100;

        return {
            openingBalance: Math.round(openBal * 100) / 100,
            closingBalance: closingBal,
            totalCredits: Math.round(totalCredits * 100) / 100,
            totalDebits: Math.round(totalDebits * 100) / 100,
            accountCurrency: baseCurrency,
            transactions: transactions
        };
    }

    // ──────────────────────────────────────────
    // PUBLIC API EXPORT
    // ──────────────────────────────────────────
    return {
        REGIONS,
        CURRENCIES,
        FX_RATES_VS_USD,
        I18N_TERMS,
        MERCHANT_POOLS,
        resolveTerm,
        formatDate,
        formatMoney,
        convertFX,
        truncateDescriptor,
        generateStatementTransactions
    };
}));
