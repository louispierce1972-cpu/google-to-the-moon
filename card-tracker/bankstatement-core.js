/* ═══════════════════════════════════════════════════════════════════
   BANK STATEMENT CORE ENGINE (v4.2)
   Universal Multilingual & Multicurrency Bank Statement Logic
   - Localization & regional banking presets (All World ISO-2 Geos: AE, NZ, AU, ZA, KR, CN, JP, US, UK, EU, etc.)
   - Bilinguality / Native / English term display modes with dynamic local language matching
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
    // 0. LANGUAGE LABELS & NAMES
    // ──────────────────────────────────────────
    const LANG_NAMES = {
        af: 'Afrikaans (Afrikaans)',
        en: 'English (English)',
        ja: 'Japanese (日本語)',
        ko: 'Korean (한국어)',
        zh: 'Chinese (中文)',
        ar: 'Arabic (العربية)',
        de: 'German (Deutsch)',
        fr: 'French (Français)',
        es: 'Spanish (Español)',
        pt: 'Portuguese (Português)',
        it: 'Italian (Italiano)',
        ru: 'Russian (Русский)',
        tr: 'Turkish (Türkçe)',
        nl: 'Dutch (Nederlands)',
        pl: 'Polish (Polski)',
        th: 'Thai (ไทย)',
        vi: 'Vietnamese (Tiếng Việt)',
        id: 'Indonesian (Bahasa Indonesia)',
        hi: 'Hindi (हिन्दी)',
        he: 'Hebrew (עברית)',
        uk: 'Ukrainian (Українська)',
        sv: 'Swedish (Svenska)',
        no: 'Norwegian (Norsk)',
        da: 'Danish (Dansk)',
        fi: 'Finnish (Suomi)',
        el: 'Greek (Ελληνικά)',
        cs: 'Czech (Čeština)',
        hu: 'Hungarian (Magyar)',
        ro: 'Romanian (Română)',
        ms: 'Malay (Bahasa Melayu)',
        tl: 'Filipino (Tagalog)'
    };

    // ──────────────────────────────────────────
    // 1. REGIONAL PRESETS & BANKS
    // ──────────────────────────────────────────
    const REGIONS = {
        // Original required keys for unit tests and backwards compatibility
        japan: {
            id: 'japan',
            code: 'JP',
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
            code: 'US',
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
            code: 'GB',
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
            code: 'DE',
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
            code: 'CA',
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
            code: 'AU',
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
            code: 'SG',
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
            code: 'INT',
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
        },

        // ── USER-REQUESTED KEY GEOS (ZA, KR, CN, AE, NZ, BR, TR, SA, IN, RU, etc.) ──
        za: {
            id: 'za',
            code: 'ZA',
            name: 'South Africa (Africa)',
            flag: '🇿🇦',
            lang: 'af',
            defaultCurrency: 'ZAR',
            defaultDateFormat: 'YYYY/MM/DD',
            numberFormat: { decPlaces: 2, thousandSep: ' ', decSep: '.' },
            idLabels: {
                primary: { af: 'Takkode', en: 'Branch Code', bilingual: 'Takkode / Branch Code' },
                secondary: { af: 'Rekeningnommer', en: 'Account No.', bilingual: 'Rekeningnommer / Account No.' },
                accountType: { af: 'Rekeningtipe', en: 'Account Type', bilingual: 'Rekeningtipe / Account Type' },
                accountName: { af: 'Rekeningnaam', en: 'Account Name', bilingual: 'Rekeningnaam / Account Name' }
            },
            banks: {
                standardbank: { name: 'Standard Bank of South Africa Ltd', short: 'Standard Bank', sub: 'Standard Bank Group', addr: '5 Simmonds St, Johannesburg 2001', phone: '+27 860 123 000', web: 'standardbank.co.za', color: '#0033aa', currency: 'R', bsbLabel: 'Branch Code' },
                fnb: { name: 'First National Bank (FNB)', short: 'FNB', sub: 'FirstRand Bank Ltd', addr: '4 First Place, Bank City, Johannesburg', phone: '+27 87 575 9404', web: 'fnb.co.za', color: '#00a398', currency: 'R', bsbLabel: 'Branch Code' },
                absa: { name: 'Absa Bank Limited', short: 'Absa', sub: 'Absa Group Limited', addr: '15 Troye Street, Johannesburg 2001', phone: '+27 11 350 4000', web: 'absa.africa', color: '#be0028', currency: 'R', bsbLabel: 'Branch Code' },
                nedbank: { name: 'Nedbank Group Limited', short: 'Nedbank', sub: 'Nedbank Ltd', addr: '135 Rivonia Road, Sandown, Sandton', phone: '+27 860 555 111', web: 'nedbank.co.za', color: '#006341', currency: 'R', bsbLabel: 'Branch Code' },
                capitec: { name: 'Capitec Bank Limited', short: 'Capitec', sub: 'Capitec Bank', addr: '1 Quantum Street, Techno Park, Stellenbosch', phone: '+27 860 10 20 43', web: 'capitecbank.co.za', color: '#0097da', currency: 'R', bsbLabel: 'Branch Code' }
            }
        },
        kr: {
            id: 'kr',
            code: 'KR',
            name: 'South Korea (한국)',
            flag: '🇰🇷',
            lang: 'ko',
            defaultCurrency: 'KRW',
            defaultDateFormat: 'YYYY.MM.DD',
            numberFormat: { decPlaces: 0, thousandSep: ',', decSep: '.' },
            idLabels: {
                primary: { ko: '지점코드', en: 'Branch Code', bilingual: '지점코드 / Branch Code' },
                secondary: { ko: '계좌번호', en: 'Account No.', bilingual: '계좌번호 / Account No.' },
                accountType: { ko: '예금종류', en: 'Account Type', bilingual: '예금종류 / Account Type' },
                accountName: { ko: '예금주', en: 'Account Name', bilingual: '예금주 / Account Name' }
            },
            banks: {
                kb: { name: 'KB국민은행 / KB Kookmin Bank', short: 'KB Kookmin Bank', sub: 'KB Financial Group', addr: '84 Uisadang-daero, Yeongdeungpo-gu, Seoul', phone: '+82 1588-9999', web: 'kbstar.com', color: '#ffbc00', currency: '₩', bsbLabel: '지점코드 / Branch Code' },
                shinhan: { name: '신한은행 / Shinhan Bank', short: 'Shinhan Bank', sub: 'Shinhan Financial Group', addr: '20 Sejong-daero 9-gil, Jung-gu, Seoul', phone: '+82 1599-8000', web: 'shinhan.com', color: '#0046ff', currency: '₩', bsbLabel: '지점코드 / Branch Code' },
                woori: { name: '우리은행 / Woori Bank', short: 'Woori Bank', sub: 'Woori Financial Group', addr: '51 Sogong-ro, Jung-gu, Seoul', phone: '+82 1588-5000', web: 'wooribank.com', color: '#007ac3', currency: '₩', bsbLabel: '지점코드 / Branch Code' },
                hana: { name: '하나은행 / Hana Bank', short: 'Hana Bank', sub: 'Hana Financial Group', addr: '35 Eulji-ro, Jung-gu, Seoul', phone: '+82 1599-1111', web: 'kebhana.com', color: '#00907f', currency: '₩', bsbLabel: '지점코드 / Branch Code' },
                kakaobank: { name: '카카오뱅크 / KakaoBank Corp.', short: 'KakaoBank', sub: 'Kakao Corp.', addr: 'Pangyo Tech-1 Tower, Bundang-gu, Seongnam-si', phone: '+82 1599-3333', web: 'kakaobank.com', color: '#f7e600', currency: '₩', bsbLabel: '모바일 은행' }
            }
        },
        cn: {
            id: 'cn',
            code: 'CN',
            name: 'China (中国)',
            flag: '🇨🇳',
            lang: 'zh',
            defaultCurrency: 'CNY',
            defaultDateFormat: 'YYYY-MM-DD',
            numberFormat: { decPlaces: 2, thousandSep: ',', decSep: '.' },
            idLabels: {
                primary: { zh: '网点机构号', en: 'Branch Code', bilingual: '网点机构号 / Branch Code' },
                secondary: { zh: '银行账号', en: 'Account No.', bilingual: '银行账号 / Account No.' },
                accountType: { zh: '账户类型', en: 'Account Type', bilingual: '账户类型 / Account Type' },
                accountName: { zh: '账户户名', en: 'Account Name', bilingual: '账户户名 / Account Name' }
            },
            banks: {
                icbc: { name: '中国工商银行 / Industrial and Commercial Bank of China', short: 'ICBC', sub: 'ICBC Group', addr: '55 Fuxingmennei Street, Xicheng District, Beijing', phone: '+86 95588', web: 'icbc.com.cn', color: '#c7000b', currency: '¥', bsbLabel: '网点机构号' },
                boc: { name: '中国银行 / Bank of China Limited', short: 'Bank of China', sub: 'Bank of China', addr: '1 Fuxingmennei Street, Beijing', phone: '+86 95566', web: 'boc.cn', color: '#b40000', currency: '¥', bsbLabel: '网点机构号' },
                ccb: { name: '中国建设银行 / China Construction Bank', short: 'China Construction Bank', sub: 'CCB Group', addr: '25 Finance Street, Xicheng District, Beijing', phone: '+86 95533', web: 'ccb.com', color: '#003b8e', currency: '¥', bsbLabel: '网点机构号' },
                abc: { name: '中国农业银行 / Agricultural Bank of China', short: 'AgriBank (ABC)', sub: 'ABC Group', addr: '69 Jianguomennei Avenue, Dongcheng District, Beijing', phone: '+86 95599', web: 'abchina.com', color: '#008573', currency: '¥', bsbLabel: '网点机构号' }
            }
        },
        ae: {
            id: 'ae',
            code: 'AE',
            name: 'United Arab Emirates (الإمارات)',
            flag: '🇦🇪',
            lang: 'ar',
            defaultCurrency: 'AED',
            defaultDateFormat: 'DD/MM/YYYY',
            numberFormat: { decPlaces: 2, thousandSep: ',', decSep: '.' },
            idLabels: {
                primary: { ar: 'رمز الفرع', en: 'Routing / Branch', bilingual: 'رمز الفرع / Branch Code' },
                secondary: { ar: 'رقم الحساب', en: 'Account No.', bilingual: 'رقم الحساب / Account No.' },
                accountType: { ar: 'نوع الحساب', en: 'Account Type', bilingual: 'نوع الحساب / Account Type' },
                accountName: { ar: 'اسم الحساب', en: 'Account Name', bilingual: 'اسم الحساب / Account Name' }
            },
            banks: {
                enbd: { name: 'بنك الإمارات دبي الوطني / Emirates NBD', short: 'Emirates NBD', sub: 'Emirates NBD Group', addr: 'Baniyas Road, Deira, Dubai, UAE', phone: '+971 600 54 0000', web: 'emiratesnbd.com', color: '#162b75', currency: 'AED', bsbLabel: 'Routing / Branch' },
                fab: { name: 'بنك أبوظبي الأول / First Abu Dhabi Bank (FAB)', short: 'FAB', sub: 'FAB PJSC', addr: 'FAB Building, Khalifa Business Park, Abu Dhabi', phone: '+971 2 681 1151', web: 'bankfab.com', color: '#1e3887', currency: 'AED', bsbLabel: 'Routing / Branch' },
                adcb: { name: 'بنك أبوظبي التجاري / Abu Dhabi Commercial Bank', short: 'ADCB', sub: 'ADCB Group', addr: 'ADCB Head Office Building, Sheikh Zayed St, Abu Dhabi', phone: '+971 600 50 2030', web: 'adcb.com', color: '#e4002b', currency: 'AED', bsbLabel: 'Routing / Branch' },
                dib: { name: 'بنك دبي الإسلامي / Dubai Islamic Bank', short: 'Dubai Islamic Bank', sub: 'DIB Group', addr: 'Al Maktoum Street, Deira, Dubai', phone: '+971 4 609 2222', web: 'dib.ae', color: '#0a6f3b', currency: 'AED', bsbLabel: 'Routing / Branch' }
            }
        },
        nz: {
            id: 'nz',
            code: 'NZ',
            name: 'New Zealand',
            flag: '🇳🇿',
            lang: 'en',
            defaultCurrency: 'NZD',
            defaultDateFormat: 'DD/MM/YYYY',
            numberFormat: { decPlaces: 2, thousandSep: ',', decSep: '.' },
            idLabels: {
                primary: { en: 'Bank / Branch Code', bilingual: 'Bank / Branch (NZ)' },
                secondary: { en: 'Account Number', bilingual: 'Account Number' },
                accountType: { en: 'Account Type', bilingual: 'Account Type' },
                accountName: { en: 'Account Name', bilingual: 'Account Name' }
            },
            banks: {
                anz_nz: { name: 'ANZ Bank New Zealand Limited', short: 'ANZ New Zealand', sub: 'ANZ Group', addr: 'ANZ Centre, 23-29 Albert Street, Auckland 1010', phone: '+64 800 269 296', web: 'anz.co.nz', color: '#007DBA', currency: 'NZ$', bsbLabel: 'Bank/Branch Code' },
                asb: { name: 'ASB Bank Limited', short: 'ASB Bank', sub: 'Commonwealth Bank subsidiary', addr: '12 Jellicoe Street, Auckland 1010', phone: '+64 800 803 804', web: 'asb.co.nz', color: '#f7a800', currency: 'NZ$', bsbLabel: 'Bank/Branch Code' },
                bnz: { name: 'Bank of New Zealand (BNZ)', short: 'BNZ', sub: 'NAB subsidiary', addr: '80 Queen Street, Auckland 1010', phone: '+64 800 275 269', web: 'bnz.co.nz', color: '#002244', currency: 'NZ$', bsbLabel: 'Bank/Branch Code' },
                westpac_nz: { name: 'Westpac New Zealand Limited', short: 'Westpac NZ', sub: 'Westpac Group', addr: '16 Takutai Square, Auckland 1010', phone: '+64 800 400 600', web: 'westpac.co.nz', color: '#DA1710', currency: 'NZ$', bsbLabel: 'Bank/Branch Code' }
            }
        },
        br: {
            id: 'br',
            code: 'BR',
            name: 'Brazil (Brasil)',
            flag: '🇧🇷',
            lang: 'pt',
            defaultCurrency: 'BRL',
            defaultDateFormat: 'DD/MM/YYYY',
            numberFormat: { decPlaces: 2, thousandSep: '.', decSep: ',' },
            idLabels: {
                primary: { pt: 'Agência', en: 'Agency Code', bilingual: 'Agência / Branch' },
                secondary: { pt: 'Conta Corrente', en: 'Account No.', bilingual: 'Conta / Account' },
                accountType: { pt: 'Tipo de Conta', en: 'Account Type', bilingual: 'Tipo de Conta / Account Type' },
                accountName: { pt: 'Titular', en: 'Account Name', bilingual: 'Titular / Account Name' }
            },
            banks: {
                bb: { name: 'Banco do Brasil S.A.', short: 'Banco do Brasil', sub: 'Governo do Brasil', addr: 'SBS Quadra 1 Lote 32, Brasília - DF', phone: '+55 4004-0001', web: 'bb.com.br', color: '#ffec00', currency: 'R$', bsbLabel: 'Agência' },
                itau: { name: 'Itaú Unibanco S.A.', short: 'Itaú', sub: 'Itaú Unibanco Holding', addr: 'Praça Alfredo Egydio de Souza Aranha, 100, São Paulo', phone: '+55 4004-4828', web: 'itau.com.br', color: '#ec7000', currency: 'R$', bsbLabel: 'Agência' },
                bradesco: { name: 'Banco Bradesco S.A.', short: 'Bradesco', sub: 'Organização Bradesco', addr: 'Cidade de Deus, Vila Yara, Osasco - SP', phone: '+55 4002-0022', web: 'banco.bradesco', color: '#cc092f', currency: 'R$', bsbLabel: 'Agência' },
                nubank: { name: 'Nu Pagamentos S.A. (Nubank)', short: 'Nubank', sub: 'Nu Holdings Ltd.', addr: 'Rua Capote Valente, 39 - Pinheiros, São Paulo', phone: '+55 0800 608 6236', web: 'nubank.com.br', color: '#820ad1', currency: 'R$', bsbLabel: 'Agência' }
            }
        },
        tr: {
            id: 'tr',
            code: 'TR',
            name: 'Turkey (Türkiye)',
            flag: '🇹🇷',
            lang: 'tr',
            defaultCurrency: 'TRY',
            defaultDateFormat: 'DD.MM.YYYY',
            numberFormat: { decPlaces: 2, thousandSep: '.', decSep: ',' },
            idLabels: {
                primary: { tr: 'Şube Kodu', en: 'Branch Code', bilingual: 'Şube Kodu / Branch Code' },
                secondary: { tr: 'Hesap No', en: 'Account No.', bilingual: 'Hesap No / Account No.' },
                accountType: { tr: 'Hesap Türü', en: 'Account Type', bilingual: 'Hesap Türü / Account Type' },
                accountName: { tr: 'Hesap Sahibi', en: 'Account Name', bilingual: 'Hesap Sahibi / Account Name' }
            },
            banks: {
                isbank: { name: 'Türkiye İş Bankası A.Ş.', short: 'İş Bankası', sub: 'İşbank Group', addr: 'İş Kuleleri, Levent, Beşiktaş, İstanbul', phone: '+90 850 724 0 724', web: 'isbank.com.tr', color: '#003882', currency: '₺', bsbLabel: 'Şube Kodu' },
                garanti: { name: 'Garanti BBVA / Türkiye Garanti Bankası A.Ş.', short: 'Garanti BBVA', sub: 'BBVA Group', addr: 'Nispetiye Mah. Aytar Cad. No:2, Beşiktaş, İstanbul', phone: '+90 444 0 333', web: 'garantibbva.com.tr', color: '#008542', currency: '₺', bsbLabel: 'Şube Kodu' },
                akbank: { name: 'Akbank T.A.Ş.', short: 'Akbank', sub: 'Sabancı Holding', addr: 'Sabancı Center, 4. Levent, İstanbul', phone: '+90 444 25 25', web: 'akbank.com', color: '#e30613', currency: '₺', bsbLabel: 'Şube Kodu' },
                ziraat: { name: 'T.C. Ziraat Bankası A.Ş.', short: 'Ziraat Bankası', sub: 'Türkiye Varlık Fonu', addr: 'Hacı Bayram Mah. Atatürk Bulvarı No:8, Altındağ, Ankara', phone: '+90 850 220 00 00', web: 'ziraatbank.com.tr', color: '#d8232a', currency: '₺', bsbLabel: 'Şube Kodu' }
            }
        },
        sa: {
            id: 'sa',
            code: 'SA',
            name: 'Saudi Arabia (المملكة العربية السعودية)',
            flag: '🇸🇦',
            lang: 'ar',
            defaultCurrency: 'SAR',
            defaultDateFormat: 'DD/MM/YYYY',
            numberFormat: { decPlaces: 2, thousandSep: ',', decSep: '.' },
            idLabels: {
                primary: { ar: 'رمز الفرع', en: 'Branch Code', bilingual: 'رمز الفرع / Branch Code' },
                secondary: { ar: 'رقم الحساب', en: 'Account No.', bilingual: 'رقم الحساب / Account No.' },
                accountType: { ar: 'نوع الحساب', en: 'Account Type', bilingual: 'نوع الحساب / Account Type' },
                accountName: { ar: 'اسم الحساب', en: 'Account Name', bilingual: 'اسم الحساب / Account Name' }
            },
            banks: {
                alrajhi: { name: 'مصرف الراجحي / Al Rajhi Bank', short: 'Al Rajhi Bank', sub: 'Al Rajhi Banking & Investment Corp.', addr: 'Al Olaya, Riyadh 11411, Saudi Arabia', phone: '+966 9200 03344', web: 'alrajhibank.com.sa', color: '#002d72', currency: 'SAR', bsbLabel: 'رمز الفرع' },
                snb: { name: 'البنك الأهلي السعودي / Saudi National Bank (SNB)', short: 'SNB (AlAhli)', sub: 'SNB Group', addr: 'King Fahd Road, Riyadh, Saudi Arabia', phone: '+966 92000 1000', web: 'alahli.com', color: '#006a38', currency: 'SAR', bsbLabel: 'رمز الفرع' },
                riyad: { name: 'بنك الرياض / Riyad Bank', short: 'Riyad Bank', sub: 'Riyad Bank PJSC', addr: 'Eastern Ring Road, Al Shuhada Dist, Riyadh', phone: '+966 92000 2470', web: 'riyadbank.com', color: '#0072ce', currency: 'SAR', bsbLabel: 'رمز الفرع' }
            }
        },
        in: {
            id: 'in',
            code: 'IN',
            name: 'India (भारत)',
            flag: '🇮🇳',
            lang: 'hi',
            defaultCurrency: 'INR',
            defaultDateFormat: 'DD/MM/YYYY',
            numberFormat: { decPlaces: 2, thousandSep: ',', decSep: '.' },
            idLabels: {
                primary: { hi: 'IFSC कोड', en: 'IFSC Code', bilingual: 'IFSC / Branch Code' },
                secondary: { hi: 'खाता संख्या', en: 'Account No.', bilingual: 'खाता / Account No.' },
                accountType: { hi: 'खाता प्रकार', en: 'Account Type', bilingual: 'खाता प्रकार / Account Type' },
                accountName: { hi: 'खाताधारक', en: 'Account Name', bilingual: 'खाताधारक / Account Name' }
            },
            banks: {
                sbi: { name: 'State Bank of India (SBI)', short: 'SBI', sub: 'State Bank Group', addr: 'State Bank Bhavan, Madame Cama Road, Mumbai 400021', phone: '+91 1800 1234', web: 'sbi.co.in', color: '#280071', currency: '₹', bsbLabel: 'IFSC Code' },
                hdfc: { name: 'HDFC Bank Limited', short: 'HDFC Bank', sub: 'HDFC Group', addr: 'HDFC Bank House, Senapati Bapat Marg, Lower Parel, Mumbai', phone: '+91 1800 202 6161', web: 'hdfcbank.com', color: '#004c8f', currency: '₹', bsbLabel: 'IFSC Code' },
                icici: { name: 'ICICI Bank Limited', short: 'ICICI Bank', sub: 'ICICI Group', addr: 'ICICI Bank Towers, Bandra-Kurla Complex, Mumbai 400051', phone: '+91 1800 1080', web: 'icicibank.com', color: '#b02a30', currency: '₹', bsbLabel: 'IFSC Code' },
                axis: { name: 'Axis Bank Limited', short: 'Axis Bank', sub: 'Axis Bank', addr: 'Axis House, Wadia International Centre, Worli, Mumbai', phone: '+91 1860 419 5555', web: 'axisbank.com', color: '#97144d', currency: '₹', bsbLabel: 'IFSC Code' }
            }
        },
        ru: {
            id: 'ru',
            code: 'RU',
            name: 'Russia (Россия)',
            flag: '🇷🇺',
            lang: 'ru',
            defaultCurrency: 'RUB',
            defaultDateFormat: 'DD.MM.YYYY',
            numberFormat: { decPlaces: 2, thousandSep: ' ', decSep: ',' },
            idLabels: {
                primary: { ru: 'БИК', en: 'BIK / Routing', bilingual: 'БИК / Routing' },
                secondary: { ru: 'Номер счета', en: 'Account No.', bilingual: 'Номер счета / Account No.' },
                accountType: { ru: 'Тип счета', en: 'Account Type', bilingual: 'Тип счета / Account Type' },
                accountName: { ru: 'Владелец счета', en: 'Account Name', bilingual: 'Владелец / Account Name' }
            },
            banks: {
                sber: { name: 'ПАО Сбербанк / Sberbank of Russia', short: 'Сбер / Sber', sub: 'Sber Group', addr: 'ул. Вавилова, д. 19, Москва, 117997', phone: '900 / +7 495 500-55-50', web: 'sberbank.ru', color: '#21a038', currency: '₽', bsbLabel: 'БИК' },
                tbank: { name: 'Т-Банк (Тинькофф) / T-Bank JSC', short: 'Т-Банк / T-Bank', sub: 'TCS Group', addr: 'Головинское шоссе, д. 5, корп. 1, Москва', phone: '+7 800 555-777-8', web: 'tbank.ru', color: '#ffdd2d', currency: '₽', bsbLabel: 'БИК' },
                vtb: { name: 'Банк ВТБ (ПАО) / VTB Bank', short: 'ВТБ / VTB', sub: 'VTB Group', addr: 'ул. Большая Морская, д. 29, Санкт-Петербург', phone: '1000 / +7 495 777-24-24', web: 'vtb.ru', color: '#002882', currency: '₽', bsbLabel: 'БИК' },
                alfa: { name: 'АО «Альфа-Банк» / Alfa-Bank', short: 'Альфа-Банк', sub: 'ABH Holdings', addr: 'ул. Каланчевская, д. 27, Москва, 107078', phone: '+7 495 788-88-78', web: 'alfabank.ru', color: '#ef3124', currency: '₽', bsbLabel: 'БИК' }
            }
        }
    };

    // Regional Aliases mapping
    const REGION_ALIASES = {
        jp: 'japan',
        usa: 'us',
        gb: 'uk',
        de: 'eu',
        ca: 'canada',
        au: 'australia',
        sg: 'singapore',
        int: 'international',
        africa: 'za',
        south_africa: 'za',
        korea: 'kr',
        china: 'cn',
        uae: 'ae',
        new_zealand: 'nz',
        brazil: 'br',
        turkey: 'tr',
        saudi: 'sa',
        india: 'in',
        russia: 'ru'
    };

    // ──────────────────────────────────────────
    // 2. WORLD COUNTRIES CATALOG (ALL ISO-2 CODES)
    // ──────────────────────────────────────────
    const ALL_COUNTRIES = [
        { code: 'ZA', name: 'South Africa (Africa)', flag: '🇿🇦', lang: 'af', currency: 'ZAR', dateFormat: 'YYYY/MM/DD' },
        { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', lang: 'ar', currency: 'AED', dateFormat: 'DD/MM/YYYY' },
        { code: 'NZ', name: 'New Zealand', flag: '🇳🇿', lang: 'en', currency: 'NZD', dateFormat: 'DD/MM/YYYY' },
        { code: 'AU', name: 'Australia', flag: '🇦🇺', lang: 'en', currency: 'AUD', dateFormat: 'DD/MM/YYYY' },
        { code: 'KR', name: 'South Korea', flag: '🇰🇷', lang: 'ko', currency: 'KRW', dateFormat: 'YYYY.MM.DD' },
        { code: 'CN', name: 'China', flag: '🇨🇳', lang: 'zh', currency: 'CNY', dateFormat: 'YYYY-MM-DD' },
        { code: 'JP', name: 'Japan', flag: '🇯🇵', lang: 'ja', currency: 'JPY', dateFormat: 'YYYY/MM/DD' },
        { code: 'US', name: 'United States', flag: '🇺🇸', lang: 'en', currency: 'USD', dateFormat: 'MM/DD/YYYY' },
        { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', lang: 'en', currency: 'GBP', dateFormat: 'DD/MM/YYYY' },
        { code: 'DE', name: 'Germany (European Union)', flag: '🇩🇪', lang: 'de', currency: 'EUR', dateFormat: 'DD.MM.YYYY' },
        { code: 'FR', name: 'France', flag: '🇫🇷', lang: 'fr', currency: 'EUR', dateFormat: 'DD/MM/YYYY' },
        { code: 'CA', name: 'Canada', flag: '🇨🇦', lang: 'en', currency: 'CAD', dateFormat: 'YYYY-MM-DD' },
        { code: 'SG', name: 'Singapore', flag: '🇸🇬', lang: 'en', currency: 'SGD', dateFormat: 'DD/MM/YYYY' },
        { code: 'BR', name: 'Brazil', flag: '🇧🇷', lang: 'pt', currency: 'BRL', dateFormat: 'DD/MM/YYYY' },
        { code: 'TR', name: 'Turkey', flag: '🇹🇷', lang: 'tr', currency: 'TRY', dateFormat: 'DD.MM.YYYY' },
        { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', lang: 'ar', currency: 'SAR', dateFormat: 'DD/MM/YYYY' },
        { code: 'IN', name: 'India', flag: '🇮🇳', lang: 'hi', currency: 'INR', dateFormat: 'DD/MM/YYYY' },
        { code: 'RU', name: 'Russia', flag: '🇷🇺', lang: 'ru', currency: 'RUB', dateFormat: 'DD.MM.YYYY' },
        { code: 'ES', name: 'Spain', flag: '🇪🇸', lang: 'es', currency: 'EUR', dateFormat: 'DD/MM/YYYY' },
        { code: 'IT', name: 'Italy', flag: '🇮🇹', lang: 'it', currency: 'EUR', dateFormat: 'DD/MM/YYYY' },
        { code: 'NL', name: 'Netherlands', flag: '🇳🇱', lang: 'nl', currency: 'EUR', dateFormat: 'DD-MM-YYYY' },
        { code: 'PL', name: 'Poland', flag: '🇵🇱', lang: 'pl', currency: 'PLN', dateFormat: 'DD.MM.YYYY' },
        { code: 'CH', name: 'Switzerland', flag: '🇨🇭', lang: 'de', currency: 'CHF', dateFormat: 'DD.MM.YYYY' },
        { code: 'SE', name: 'Sweden', flag: '🇸🇪', lang: 'sv', currency: 'SEK', dateFormat: 'YYYY-MM-DD' },
        { code: 'NO', name: 'Norway', flag: '🇳🇴', lang: 'no', currency: 'NOK', dateFormat: 'DD.MM.YYYY' },
        { code: 'DK', name: 'Denmark', flag: '🇩🇰', lang: 'da', currency: 'DKK', dateFormat: 'DD.MM.YYYY' },
        { code: 'FI', name: 'Finland', flag: '🇫🇮', lang: 'fi', currency: 'EUR', dateFormat: 'DD.MM.YYYY' },
        { code: 'IE', name: 'Ireland', flag: '🇮🇪', lang: 'en', currency: 'EUR', dateFormat: 'DD/MM/YYYY' },
        { code: 'AT', name: 'Austria', flag: '🇦🇹', lang: 'de', currency: 'EUR', dateFormat: 'DD.MM.YYYY' },
        { code: 'BE', name: 'Belgium', flag: '🇧🇪', lang: 'fr', currency: 'EUR', dateFormat: 'DD/MM/YYYY' },
        { code: 'PT', name: 'Portugal', flag: '🇵🇹', lang: 'pt', currency: 'EUR', dateFormat: 'DD/MM/YYYY' },
        { code: 'GR', name: 'Greece', flag: '🇬🇷', lang: 'el', currency: 'EUR', dateFormat: 'DD/MM/YYYY' },
        { code: 'CZ', name: 'Czech Republic', flag: '🇨🇿', lang: 'cs', currency: 'CZK', dateFormat: 'DD.MM.YYYY' },
        { code: 'HU', name: 'Hungary', flag: '🇭🇺', lang: 'hu', currency: 'HUF', dateFormat: 'YYYY.MM.DD' },
        { code: 'RO', name: 'Romania', flag: '🇷🇴', lang: 'ro', currency: 'RON', dateFormat: 'DD.MM.YYYY' },
        { code: 'UA', name: 'Ukraine', flag: '🇺🇦', lang: 'uk', currency: 'UAH', dateFormat: 'DD.MM.YYYY' },
        { code: 'KZ', name: 'Kazakhstan', flag: '🇰🇿', lang: 'ru', currency: 'KZT', dateFormat: 'DD.MM.YYYY' },
        { code: 'IL', name: 'Israel', flag: '🇮🇱', lang: 'he', currency: 'ILS', dateFormat: 'DD/MM/YYYY' },
        { code: 'TH', name: 'Thailand', flag: '🇹🇭', lang: 'th', currency: 'THB', dateFormat: 'DD/MM/YYYY' },
        { code: 'VN', name: 'Vietnam', flag: '🇻🇳', lang: 'vi', currency: 'VND', dateFormat: 'DD/MM/YYYY' },
        { code: 'ID', name: 'Indonesia', flag: '🇮🇩', lang: 'id', currency: 'IDR', dateFormat: 'DD/MM/YYYY' },
        { code: 'MY', name: 'Malaysia', flag: '🇲🇾', lang: 'ms', currency: 'MYR', dateFormat: 'DD/MM/YYYY' },
        { code: 'PH', name: 'Philippines', flag: '🇵🇭', lang: 'tl', currency: 'PHP', dateFormat: 'MM/DD/YYYY' },
        { code: 'HK', name: 'Hong Kong', flag: '🇭🇰', lang: 'zh', currency: 'HKD', dateFormat: 'DD/MM/YYYY' },
        { code: 'TW', name: 'Taiwan', flag: '🇹🇼', lang: 'zh', currency: 'TWD', dateFormat: 'YYYY/MM/DD' },
        { code: 'MX', name: 'Mexico', flag: '🇲🇽', lang: 'es', currency: 'MXN', dateFormat: 'DD/MM/YYYY' },
        { code: 'AR', name: 'Argentina', flag: '🇦🇷', lang: 'es', currency: 'ARS', dateFormat: 'DD/MM/YYYY' },
        { code: 'CL', name: 'Chile', flag: '🇨🇱', lang: 'es', currency: 'CLP', dateFormat: 'DD/MM/YYYY' },
        { code: 'CO', name: 'Colombia', flag: '🇨🇴', lang: 'es', currency: 'COP', dateFormat: 'DD/MM/YYYY' },
        { code: 'PE', name: 'Peru', flag: '🇵🇪', lang: 'es', currency: 'PEN', dateFormat: 'DD/MM/YYYY' },
        { code: 'EG', name: 'Egypt', flag: '🇪🇬', lang: 'ar', currency: 'EGP', dateFormat: 'DD/MM/YYYY' },
        { code: 'NG', name: 'Nigeria', flag: '🇳🇬', lang: 'en', currency: 'NGN', dateFormat: 'DD/MM/YYYY' },
        { code: 'KE', name: 'Kenya', flag: '🇰🇪', lang: 'en', currency: 'KES', dateFormat: 'DD/MM/YYYY' },
        { code: 'GH', name: 'Ghana', flag: '🇬🇭', lang: 'en', currency: 'GHS', dateFormat: 'DD/MM/YYYY' },
        { code: 'MA', name: 'Morocco', flag: '🇲🇦', lang: 'ar', currency: 'MAD', dateFormat: 'DD/MM/YYYY' },
        { code: 'QA', name: 'Qatar', flag: '🇶🇦', lang: 'ar', currency: 'QAR', dateFormat: 'DD/MM/YYYY' },
        { code: 'KW', name: 'Kuwait', flag: '🇰🇼', lang: 'ar', currency: 'KWD', dateFormat: 'DD/MM/YYYY' },
        { code: 'BH', name: 'Bahrain', flag: '🇧🇭', lang: 'ar', currency: 'BHD', dateFormat: 'DD/MM/YYYY' },
        { code: 'OM', name: 'Oman', flag: '🇴🇲', lang: 'ar', currency: 'OMR', dateFormat: 'DD/MM/YYYY' },
        { code: 'JO', name: 'Jordan', flag: '🇯🇴', lang: 'ar', currency: 'JOD', dateFormat: 'DD/MM/YYYY' },
        { code: 'LB', name: 'Lebanon', flag: '🇱🇧', lang: 'ar', currency: 'LBP', dateFormat: 'DD/MM/YYYY' },
        { code: 'PK', name: 'Pakistan', flag: '🇵🇰', lang: 'en', currency: 'PKR', dateFormat: 'DD/MM/YYYY' },
        { code: 'BD', name: 'Bangladesh', flag: '🇧🇩', lang: 'en', currency: 'BDT', dateFormat: 'DD/MM/YYYY' },
        { code: 'LK', name: 'Sri Lanka', flag: '🇱🇰', lang: 'en', currency: 'LKR', dateFormat: 'DD/MM/YYYY' },
        { code: 'IS', name: 'Iceland', flag: '🇮🇸', lang: 'en', currency: 'ISK', dateFormat: 'DD.MM.YYYY' },
        { code: 'LU', name: 'Luxembourg', flag: '🇱🇺', lang: 'fr', currency: 'EUR', dateFormat: 'DD/MM/YYYY' },
        { code: 'CY', name: 'Cyprus', flag: '🇨🇾', lang: 'el', currency: 'EUR', dateFormat: 'DD/MM/YYYY' },
        { code: 'MT', name: 'Malta', flag: '🇲🇹', lang: 'en', currency: 'EUR', dateFormat: 'DD/MM/YYYY' },
        { code: 'EE', name: 'Estonia', flag: '🇪🇪', lang: 'en', currency: 'EUR', dateFormat: 'DD.MM.YYYY' },
        { code: 'LV', name: 'Latvia', flag: '🇱🇻', lang: 'en', currency: 'EUR', dateFormat: 'DD.MM.YYYY' },
        { code: 'LT', name: 'Lithuania', flag: '🇱🇹', lang: 'en', currency: 'EUR', dateFormat: 'DD.MM.YYYY' },
        { code: 'SK', name: 'Slovakia', flag: '🇸🇰', lang: 'cs', currency: 'EUR', dateFormat: 'DD.MM.YYYY' },
        { code: 'SI', name: 'Slovenia', flag: '🇸🇮', lang: 'en', currency: 'EUR', dateFormat: 'DD.MM.YYYY' },
        { code: 'HR', name: 'Croatia', flag: '🇭🇷', lang: 'en', currency: 'EUR', dateFormat: 'DD.MM.YYYY' },
        { code: 'BG', name: 'Bulgaria', flag: '🇧🇬', lang: 'en', currency: 'BGN', dateFormat: 'DD.MM.YYYY' },
        { code: 'RS', name: 'Serbia', flag: '🇷🇸', lang: 'en', currency: 'RSD', dateFormat: 'DD.MM.YYYY' },
        { code: 'GE', name: 'Georgia', flag: '🇬🇪', lang: 'en', currency: 'GEL', dateFormat: 'DD.MM.YYYY' },
        { code: 'AM', name: 'Armenia', flag: '🇦🇲', lang: 'ru', currency: 'AMD', dateFormat: 'DD.MM.YYYY' },
        { code: 'AZ', name: 'Azerbaijan', flag: '🇦🇿', lang: 'ru', currency: 'AZN', dateFormat: 'DD.MM.YYYY' },
        { code: 'UZ', name: 'Uzbekistan', flag: '🇺🇿', lang: 'ru', currency: 'UZS', dateFormat: 'DD.MM.YYYY' },
        { code: 'BY', name: 'Belarus', flag: '🇧🇾', lang: 'ru', currency: 'BYN', dateFormat: 'DD.MM.YYYY' },
        { code: 'MD', name: 'Moldova', flag: '🇲🇩', lang: 'ro', currency: 'MDL', dateFormat: 'DD.MM.YYYY' },
        { code: 'KH', name: 'Cambodia', flag: '🇰🇭', lang: 'en', currency: 'KHR', dateFormat: 'DD/MM/YYYY' },
        { code: 'LA', name: 'Laos', flag: '🇱🇦', lang: 'en', currency: 'LAK', dateFormat: 'DD/MM/YYYY' },
        { code: 'MM', name: 'Myanmar', flag: '🇲🇲', lang: 'en', currency: 'MMK', dateFormat: 'DD/MM/YYYY' },
        { code: 'NP', name: 'Nepal', flag: '🇳🇵', lang: 'en', currency: 'NPR', dateFormat: 'DD/MM/YYYY' },
        { code: 'MN', name: 'Mongolia', flag: '🇲🇳', lang: 'en', currency: 'MNT', dateFormat: 'YYYY.MM.DD' },
        { code: 'CR', name: 'Costa Rica', flag: '🇨🇷', lang: 'es', currency: 'CRC', dateFormat: 'DD/MM/YYYY' },
        { code: 'PA', name: 'Panama', flag: '🇵🇦', lang: 'es', currency: 'USD', dateFormat: 'MM/DD/YYYY' },
        { code: 'DO', name: 'Dominican Republic', flag: '🇩🇴', lang: 'es', currency: 'DOP', dateFormat: 'DD/MM/YYYY' },
        { code: 'UY', name: 'Uruguay', flag: '🇺🇾', lang: 'es', currency: 'UYU', dateFormat: 'DD/MM/YYYY' },
        { code: 'EC', name: 'Ecuador', flag: '🇪🇨', lang: 'es', currency: 'USD', dateFormat: 'DD/MM/YYYY' },
        { code: 'TN', name: 'Tunisia', flag: '🇹🇳', lang: 'ar', currency: 'TND', dateFormat: 'DD/MM/YYYY' },
        { code: 'DZ', name: 'Algeria', flag: '🇩🇿', lang: 'ar', currency: 'DZD', dateFormat: 'DD/MM/YYYY' }
    ];

    /**
     * Resolves a region preset by key, code, or alias (case-insensitive)
     */
    function getRegion(keyOrCode) {
        if (!keyOrCode) return REGIONS.japan;
        const normalized = String(keyOrCode).trim().toLowerCase();

        // 1. Direct hit on REGIONS (e.g. 'japan', 'us', 'uk', 'za', 'ae', 'kr', 'cn')
        if (REGIONS[normalized]) return REGIONS[normalized];

        // 2. Alias hit (e.g. 'jp' -> 'japan', 'africa' -> 'za', 'gb' -> 'uk')
        if (REGION_ALIASES[normalized] && REGIONS[REGION_ALIASES[normalized]]) {
            return REGIONS[REGION_ALIASES[normalized]];
        }

        // 3. Search by ISO-2 code in ALL_COUNTRIES
        const upper = normalized.toUpperCase();
        const found = ALL_COUNTRIES.find(c => c.code === upper || c.name.toLowerCase() === normalized);
        if (found) {
            // Check if there is an exact key matching the lowercase code
            const codeLower = found.code.toLowerCase();
            if (REGIONS[codeLower]) return REGIONS[codeLower];

            // Construct on the fly
            return {
                id: codeLower,
                code: found.code,
                name: found.name,
                flag: found.flag,
                lang: found.lang || 'en',
                defaultCurrency: found.currency || 'USD',
                defaultDateFormat: found.dateFormat || 'DD/MM/YYYY',
                numberFormat: { decPlaces: 2, thousandSep: ',', decSep: '.' },
                idLabels: {
                    primary: { en: 'Routing / Branch', bilingual: 'Routing / Branch Code' },
                    secondary: { en: 'Account No.', bilingual: 'Account Number' },
                    accountType: { en: 'Account Type', bilingual: 'Account Type' },
                    accountName: { en: 'Account Name', bilingual: 'Account Name' }
                },
                banks: {
                    nat: {
                        name: 'National Bank of ' + found.name,
                        short: 'National Bank',
                        sub: found.name + ' Banking Corp',
                        addr: '1 Central Plaza, ' + found.name,
                        phone: '+1 800 000 000',
                        web: 'bank.' + found.code.toLowerCase(),
                        color: '#1e3c72',
                        currency: found.currency,
                        bsbLabel: 'Branch / Swift'
                    },
                    comm: {
                        name: 'Commercial Bank of ' + found.name,
                        short: 'Commercial Bank',
                        sub: 'Standard Commercial Group',
                        addr: '10 Financial Ave, ' + found.name,
                        phone: '+1 800 111 222',
                        web: 'commercial.' + found.code.toLowerCase(),
                        color: '#008542',
                        currency: found.currency,
                        bsbLabel: 'Branch / Swift'
                    }
                }
            };
        }

        return REGIONS.japan;
    }

    // ──────────────────────────────────────────
    // 3. CURRENCY DEFINITIONS & SYMBOLS
    // ──────────────────────────────────────────
    const CURRENCIES = {
        USD: { code: 'USD', symbol: '$', symbolPosition: 'before', decPlaces: 2 },
        EUR: { code: 'EUR', symbol: '€', symbolPosition: 'after', decPlaces: 2 },
        GBP: { code: 'GBP', symbol: '£', symbolPosition: 'before', decPlaces: 2 },
        JPY: { code: 'JPY', symbol: '¥', symbolPosition: 'before', decPlaces: 0 },
        CAD: { code: 'CAD', symbol: 'CA$', symbolPosition: 'before', decPlaces: 2 },
        AUD: { code: 'AUD', symbol: 'A$', symbolPosition: 'before', decPlaces: 2 },
        SGD: { code: 'SGD', symbol: 'S$', symbolPosition: 'before', decPlaces: 2 },
        ZAR: { code: 'ZAR', symbol: 'R', symbolPosition: 'before', decPlaces: 2 },
        KRW: { code: 'KRW', symbol: '₩', symbolPosition: 'before', decPlaces: 0 },
        CNY: { code: 'CNY', symbol: '¥', symbolPosition: 'before', decPlaces: 2 },
        AED: { code: 'AED', symbol: 'AED', symbolPosition: 'before', decPlaces: 2 },
        NZD: { code: 'NZD', symbol: 'NZ$', symbolPosition: 'before', decPlaces: 2 },
        BRL: { code: 'BRL', symbol: 'R$', symbolPosition: 'before', decPlaces: 2 },
        TRY: { code: 'TRY', symbol: '₺', symbolPosition: 'before', decPlaces: 2 },
        SAR: { code: 'SAR', symbol: 'SAR', symbolPosition: 'before', decPlaces: 2 },
        INR: { code: 'INR', symbol: '₹', symbolPosition: 'before', decPlaces: 2 },
        RUB: { code: 'RUB', symbol: '₽', symbolPosition: 'after', decPlaces: 2 },
        CHF: { code: 'CHF', symbol: 'CHF', symbolPosition: 'before', decPlaces: 2 },
        THB: { code: 'THB', symbol: '฿', symbolPosition: 'before', decPlaces: 2 },
        KHR: { code: 'KHR', symbol: '៛', symbolPosition: 'after', decPlaces: 0 },
        VND: { code: 'VND', symbol: '₫', symbolPosition: 'after', decPlaces: 0 },
        PLN: { code: 'PLN', symbol: 'zł', symbolPosition: 'after', decPlaces: 2 },
        SEK: { code: 'SEK', symbol: 'kr', symbolPosition: 'after', decPlaces: 2 },
        NOK: { code: 'NOK', symbol: 'kr', symbolPosition: 'after', decPlaces: 2 },
        DKK: { code: 'DKK', symbol: 'kr.', symbolPosition: 'after', decPlaces: 2 },
        ILS: { code: 'ILS', symbol: '₪', symbolPosition: 'before', decPlaces: 2 },
        MXN: { code: 'MXN', symbol: 'MX$', symbolPosition: 'before', decPlaces: 2 },
        HKD: { code: 'HKD', symbol: 'HK$', symbolPosition: 'before', decPlaces: 2 },
        TWD: { code: 'TWD', symbol: 'NT$', symbolPosition: 'before', decPlaces: 2 },
        MYR: { code: 'MYR', symbol: 'RM', symbolPosition: 'before', decPlaces: 2 },
        IDR: { code: 'IDR', symbol: 'Rp', symbolPosition: 'before', decPlaces: 0 },
        PHP: { code: 'PHP', symbol: '₱', symbolPosition: 'before', decPlaces: 2 },
        UAH: { code: 'UAH', symbol: '₴', symbolPosition: 'after', decPlaces: 2 }
    };

    // Approximate cross rates vs USD
    const FX_RATES_VS_USD = {
        USD: 1.0,
        EUR: 0.92,
        GBP: 0.79,
        JPY: 154.5,
        CAD: 1.39,
        AUD: 1.54,
        SGD: 1.34,
        ZAR: 18.2,
        KRW: 1390.0,
        CNY: 7.24,
        AED: 3.67,
        NZD: 1.71,
        BRL: 5.82,
        TRY: 34.4,
        SAR: 3.75,
        INR: 84.4,
        RUB: 100.5,
        CHF: 0.88,
        THB: 34.6,
        KHR: 4050,
        VND: 25400,
        PLN: 4.12,
        SEK: 10.9,
        NOK: 11.0,
        DKK: 7.05,
        ILS: 3.72,
        MXN: 20.4,
        HKD: 7.78,
        TWD: 32.5,
        MYR: 4.47,
        IDR: 15900,
        PHP: 58.8,
        UAH: 41.5
    };

    // ──────────────────────────────────────────
    // 4. I18N DICTIONARY FOR STATEMENT TERMS (ALL GEOS)
    // ──────────────────────────────────────────
    const I18N_TERMS = {
        accountTypeSavings: {
            ja: '普通預金',
            af: 'Spaarrekening',
            ko: '보통예금',
            zh: '储蓄账户',
            ar: 'حساب توفير',
            de: 'Sparkonto',
            fr: "Compte d'épargne",
            es: 'Cuenta de Ahorros',
            pt: 'Conta Poupança',
            it: 'Conto Deposito',
            ru: 'Сберегательный счет',
            tr: 'Tasarruf Hesabı',
            nl: 'Spaarrekening',
            pl: 'Konto Oszczędnościowe',
            hi: 'बचत खाता',
            th: 'บัญชีออมทรัพย์',
            vi: 'Tài khoản tiết kiệm',
            id: 'Rekening Tabungan',
            en: 'Savings Account'
        },
        accountTypeChecking: {
            ja: '当座預金',
            af: 'Tjekrekening',
            ko: '당좌예금',
            zh: '活期支票账户',
            ar: 'حساب جاري',
            de: 'Girokonto',
            fr: 'Compte Courant',
            es: 'Cuenta Corriente',
            pt: 'Conta Corrente',
            it: 'Conto Corrente',
            ru: 'Текущий счет',
            tr: 'Vadesiz Mevduat Hesabı',
            nl: 'Betaalrekening',
            pl: 'Konto Bieżące',
            hi: 'चालू खाता',
            th: 'บัญชีกระแสรายวัน',
            vi: 'Tài khoản thanh toán',
            id: 'Rekening Giro',
            en: 'Checking Account'
        },
        accountTypeBusiness: {
            ja: 'ビジネス口座',
            af: 'Besigheidsrekening',
            ko: '기업예금',
            zh: '企业结算账户',
            ar: 'حساب تجاري',
            de: 'Geschäftskonto',
            fr: 'Compte Professionnel',
            es: 'Cuenta Comercial',
            pt: 'Conta Empresarial',
            it: 'Conto Business',
            ru: 'Бизнес-счет',
            tr: 'Ticari Hesap',
            nl: 'Zakelijke Rekening',
            pl: 'Konto Firmowe',
            hi: 'व्यापारिक खाता',
            th: 'บัญชีธุรกิจ',
            vi: 'Tài khoản doanh nghiệp',
            id: 'Rekening Bisnis',
            en: 'Business Account'
        },
        accountNo: {
            ja: '口座番号',
            af: 'Rekeningnommer',
            ko: '계좌번호',
            zh: '账号',
            ar: 'رقم الحساب',
            de: 'Kontonummer',
            fr: 'Numéro de compte',
            es: 'Número de cuenta',
            pt: 'Número da Conta',
            it: 'Numero di Conto',
            ru: 'Номер счета',
            tr: 'Hesap Numarası',
            nl: 'Rekeningnummer',
            pl: 'Numer Rachunku',
            hi: 'खाता संख्या',
            th: 'เลขที่บัญชี',
            vi: 'Số tài khoản',
            id: 'Nomor Rekening',
            en: 'Account No.'
        },
        accountName: {
            ja: '口座名義',
            af: 'Rekeningnaam',
            ko: '예금주',
            zh: '户名',
            ar: 'اسم صاحب الحساب',
            de: 'Kontoinhaber',
            fr: 'Titulaire du compte',
            es: 'Titular de la cuenta',
            pt: 'Titular da Conta',
            it: 'Intestatario del Conto',
            ru: 'Владелец счета',
            tr: 'Hesap Sahibi',
            nl: 'Rekeninghouder',
            pl: 'Posiadacz Rachunku',
            hi: 'खाताधारक का नाम',
            th: 'ชื่อบัญชี',
            vi: 'Tên chủ tài khoản',
            id: 'Nama Pemilik Rekening',
            en: 'Account Name'
        },
        accountType: {
            ja: '口座種別',
            af: 'Rekeningtipe',
            ko: '계좌종류',
            zh: '账户类型',
            ar: 'نوع الحساب',
            de: 'Kontoart',
            fr: 'Type de compte',
            es: 'Tipo de cuenta',
            pt: 'Tipo de Conta',
            it: 'Tipo di Conto',
            ru: 'Тип счета',
            tr: 'Hesap Türü',
            nl: 'Rekeningtype',
            pl: 'Typ Rachunku',
            hi: 'खाते का प्रकार',
            th: 'ประเภทบัญชี',
            vi: 'Loại tài khoản',
            id: 'Jenis Rekening',
            en: 'Account Type'
        },
        dateOpened: {
            ja: '開設日',
            af: 'Datum Geopen',
            ko: '개설일자',
            zh: '开户日期',
            ar: 'تاريخ الفتح',
            de: 'Eröffnungsdatum',
            fr: "Date d'ouverture",
            es: 'Fecha de apertura',
            pt: 'Data de Abertura',
            it: 'Data di Apertura',
            ru: 'Дата открытия',
            tr: 'Açılış Tarihi',
            nl: 'Openingsdatum',
            pl: 'Data Otwarcia',
            hi: 'खोलने की तिथि',
            th: 'วันที่เปิดบัญชี',
            vi: 'Ngày mở',
            id: 'Tanggal Pembukaan',
            en: 'Date Opened'
        },
        statementPeriod: {
            ja: '取引明細期間',
            af: 'Staatstydperk',
            ko: '거래내역 기간',
            zh: '账单周期',
            ar: 'فترة كشف الحساب',
            de: 'Kontoauszugszeitraum',
            fr: 'Période du relevé',
            es: 'Período del extracto',
            pt: 'Período do Extrato',
            it: 'Periodo Estratto Conto',
            ru: 'Период выписки',
            tr: 'Hesap Özeti Dönemi',
            nl: 'Afschriftperiode',
            pl: 'Okres Wyciągu',
            hi: 'विवरण अवधि',
            th: 'รอบระยะเวลาบัญชี',
            vi: 'Kỳ sao kê',
            id: 'Periode Laporan',
            en: 'Statement Period'
        },
        openingBalance: {
            ja: '前回残高',
            af: 'Beginsaldo',
            ko: '이월잔액',
            zh: '期初余额',
            ar: 'الرصيد الافتتاحي',
            de: 'Anfangssaldo',
            fr: 'Solde initial',
            es: 'Saldo inicial',
            pt: 'Saldo Inicial',
            it: 'Saldo Iniziale',
            ru: 'Начальный остаток',
            tr: 'Dönem Başı Bakiye',
            nl: 'Beginsaldo',
            pl: 'Saldo Początkowe',
            hi: 'प्रारंभिक शेष',
            th: 'ยอดยกมา',
            vi: 'Số dư đầu kỳ',
            id: 'Saldo Awal',
            en: 'Opening Balance'
        },
        credits: {
            ja: '入金合計',
            af: "Krediete / Deposito's",
            ko: '입금총액',
            zh: '存入总额',
            ar: 'إجمالي الإيداعات',
            de: 'Gutschriften',
            fr: 'Total crédits',
            es: 'Total abonos',
            pt: 'Total de Créditos',
            it: 'Totale Accrediti',
            ru: 'Всего поступлений',
            tr: 'Toplam Yatan',
            nl: 'Totaal Bij',
            pl: 'Uznania / Wpływy',
            hi: 'जमा राशि',
            th: 'ยอดเงินเข้า',
            vi: 'Tổng tiền vào',
            id: 'Total Kredit',
            en: 'Credits / Deposits'
        },
        debits: {
            ja: '出金合計',
            af: 'Debiete / Onttrekkings',
            ko: '출금총액',
            zh: '支出总额',
            ar: 'إجمالي السحوبات',
            de: 'Belastungen',
            fr: 'Total débits',
            es: 'Total cargos',
            pt: 'Total de Débitos',
            it: 'Totale Addebiti',
            ru: 'Всего списаний',
            tr: 'Toplam Çekilen',
            nl: 'Totaal Af',
            pl: 'Obciążenia / Wydatki',
            hi: 'निकासी राशि',
            th: 'ยอดเงินออก',
            vi: 'Tổng tiền ra',
            id: 'Total Debit',
            en: 'Debits / Withdrawals'
        },
        closingBalance: {
            ja: '現在残高',
            af: 'Eindsaldo',
            ko: '최종잔액',
            zh: '期末余额',
            ar: 'الرصيد الختامي',
            de: 'Schlusssaldo',
            fr: 'Nouveau solde',
            es: 'Saldo final',
            pt: 'Saldo Final',
            it: 'Saldo Finale',
            ru: 'Исходящий остаток',
            tr: 'Dönem Sonu Bakiye',
            nl: 'Eindsaldo',
            pl: 'Saldo Końcowe',
            hi: 'अंतिम शेष',
            th: 'ยอดคงเหลือยกไป',
            vi: 'Số dư cuối kỳ',
            id: 'Saldo Akhir',
            en: 'Closing Balance'
        },
        date: {
            ja: '日付',
            af: 'Datum',
            ko: '거래일자',
            zh: '交易日期',
            ar: 'التاريخ',
            de: 'Datum',
            fr: 'Date',
            es: 'Fecha',
            pt: 'Data',
            it: 'Data',
            ru: 'Дата',
            tr: 'Tarih',
            nl: 'Datum',
            pl: 'Data',
            hi: 'तारीख',
            th: 'วันที่',
            vi: 'Ngày',
            id: 'Tanggal',
            en: 'Date'
        },
        details: {
            ja: '取引内容',
            af: 'Besonderhede',
            ko: '거래내용',
            zh: '交易摘要 / 详情',
            ar: 'تفاصيل المعاملة',
            de: 'Beschreibung / Details',
            fr: 'Détails des opérations',
            es: 'Concepto / Detalles',
            pt: 'Descrição / Lançamento',
            it: 'Descrizione Operazione',
            ru: 'Назначение платежа',
            tr: 'Açıklama / İşlem',
            nl: 'Omschrijving',
            pl: 'Opis Operacji',
            hi: 'विवरण',
            th: 'รายการ',
            vi: 'Chi tiết giao dịch',
            id: 'Keterangan Transaksi',
            en: 'Transaction Details'
        },
        amount: {
            ja: '金額',
            af: 'Bedrag',
            ko: '거래금액',
            zh: '交易金额',
            ar: 'المبلغ',
            de: 'Betrag',
            fr: 'Montant',
            es: 'Importe',
            pt: 'Valor',
            it: 'Importo',
            ru: 'Сумма',
            tr: 'Tutar',
            nl: 'Bedrag',
            pl: 'Kwota',
            hi: 'राशि',
            th: 'จำนวนเงิน',
            vi: 'Số tiền',
            id: 'Jumlah',
            en: 'Amount'
        },
        balance: {
            ja: '残高',
            af: 'Saldo',
            ko: '현재잔액',
            zh: '账户余额',
            ar: 'الرصيد',
            de: 'Saldo',
            fr: 'Solde',
            es: 'Saldo',
            pt: 'Saldo',
            it: 'Saldo',
            ru: 'Остаток',
            tr: 'Bakiye',
            nl: 'Saldo',
            pl: 'Saldo',
            hi: 'शेष राशि',
            th: 'ยอดคงเหลือ',
            vi: 'Số dư',
            id: 'Saldo',
            en: 'Balance'
        },
        page: {
            ja: 'ページ 1 / 1',
            af: 'Bladsy 1 van 1',
            ko: '페이지 1 / 1',
            zh: '第 1 页 / 共 1 页',
            ar: 'صفحة 1 من 1',
            de: 'Seite 1 von 1',
            fr: 'Page 1 sur 1',
            es: 'Página 1 de 1',
            pt: 'Página 1 de 1',
            it: 'Pagina 1 di 1',
            ru: 'Стр. 1 из 1',
            tr: 'Sayfa 1 / 1',
            nl: 'Pagina 1 van 1',
            pl: 'Strona 1 z 1',
            hi: 'पृष्ठ 1 / 1',
            th: 'หน้า 1 / 1',
            vi: 'Trang 1 / 1',
            id: 'Halaman 1 dari 1',
            en: 'Page 1 of 1'
        },
        issueDate: {
            ja: '発行日',
            af: 'Uitreikingsdatum',
            ko: '발급일자',
            zh: '打印日期',
            ar: 'تاريخ الإصدار',
            de: 'Ausstellungsdatum',
            fr: "Date d'émission",
            es: 'Fecha de emisión',
            pt: 'Data de Emissão',
            it: 'Data di Emissione',
            ru: 'Дата формирования',
            tr: 'Düzenleme Tarihi',
            nl: 'Aanmaakdatum',
            pl: 'Data Wystawienia',
            hi: 'जारी करने की तिथि',
            th: 'วันที่ออกเอกสาร',
            vi: 'Ngày phát hành',
            id: 'Tanggal Penerbitan',
            en: 'Issue Date'
        },
        disclaimer: {
            ja: '本明細書は発行時点の情報に基づいて作成されています。',
            af: 'Hierdie staat is amptelik en akkuraat ten tye van uitreiking.',
            ko: '본 거래명세서는 발급일 기준 공식 기록입니다.',
            zh: '本账单为发证时系统记录之准确对账单。',
            ar: 'هذا الكشف رسمي ودقيق في تاريخ إصداره.',
            de: 'Dieser Auszug entspricht dem Stand zum Zeitpunkt der Ausstellung.',
            fr: 'Ce relevé est exact au moment de son émission.',
            es: 'Este extracto es exacto al momento de su emisión.',
            pt: 'Este extrato é exato e oficial no momento de sua emissão.',
            it: 'Il presente estratto conto è conforme alle scritture contabili.',
            ru: 'Выписка сформирована банком и действительна на момент выдачи.',
            tr: 'Bu hesap ekstresi düzenlenme anındaki resmi kayıttır.',
            nl: 'Dit afschrift is accuraat op het moment van uitgifte.',
            pl: 'Wyciąg sporządzony elektronicznie, zgodny ze stanem rachunku.',
            hi: 'यह विवरण जारी करने के समय सटीक और आधिकारिक है।',
            th: 'ใบแจ้งยอดนี้ถูกต้องและเป็นทางการ ณ วันที่ออกเอกสาร',
            vi: 'Bản sao kê này chính xác tại thời điểm phát hành.',
            id: 'Laporan ini akurat dan resmi pada saat diterbitkan.',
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
        return loc === en ? en : (loc + ' / ' + en);
    }

    // ──────────────────────────────────────────
    // 5. DATE AND MONEY FORMATTING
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

        const pat = pattern || 'DD MMM YYYY';
        const day = dt.getDate();
        const dd = String(day).padStart(2, '0');
        const month = dt.getMonth();
        const mm = String(month + 1).padStart(2, '0');
        const mmm = MONTH_NAMES_SHORT[month];
        const mmmm = MONTH_NAMES_FULL[month];
        const yyyy = dt.getFullYear();

        return pat
            .replace(/YYYY/g, yyyy)
            .replace(/MMMM/g, mmmm)
            .replace(/MMM/g, mmm)
            .replace(/MM/g, mm)
            .replace(/DD/g, dd);
    }

    /**
     * Format money with currency symbol, position, and separators
     */
    function formatMoney(amount, currencyCode, options) {
        const num = Number(amount) || 0;
        const isNegative = num < 0;
        const absVal = Math.abs(num);

        const cur = CURRENCIES[currencyCode] || { code: currencyCode || 'USD', symbol: currencyCode || '$', symbolPosition: 'before', decPlaces: 2 };
        const opts = options || {};

        const decPlaces = typeof opts.decPlaces === 'number' ? opts.decPlaces : cur.decPlaces;
        const thousandSep = typeof opts.thousandSep === 'string' ? opts.thousandSep : ',';
        const decSep = typeof opts.decSep === 'string' ? opts.decSep : '.';
        const withPlus = Boolean(opts.withPlus);

        // Format number part
        const fixed = absVal.toFixed(decPlaces);
        const parts = fixed.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, thousandSep);
        const formattedNum = parts.length > 1 && decPlaces > 0 ? parts.join(decSep) : parts[0];

        // Format symbol
        const sym = opts.symbol || cur.symbol;
        let str = '';
        if (cur.symbolPosition === 'after') {
            str = formattedNum + ' ' + sym;
        } else {
            str = sym + formattedNum;
        }

        if (isNegative) {
            return '-' + str;
        }
        if (withPlus && num > 0) {
            return '+' + str;
        }
        return str;
    }

    /**
     * FX Cross Converter with realistic bank markup
     */
    function convertFX(baseCurrency, targetCurrency, baseAmount, markupPercent) {
        const amt = Number(baseAmount) || 0;
        const markup = typeof markupPercent === 'number' ? markupPercent : 1.5;

        const rateBase = FX_RATES_VS_USD[baseCurrency] || 1.0;
        const rateTarget = FX_RATES_VS_USD[targetCurrency] || 1.0;

        // Base -> USD -> Target
        const rawCrossRate = rateTarget / rateBase;
        const finalRate = rawCrossRate * (1 - (markup / 100));
        const converted = amt * finalRate;
        const fee = amt * (markup / 100);

        return {
            baseCurrency: baseCurrency,
            targetCurrency: targetCurrency,
            baseAmount: amt,
            convertedAmount: Math.round(converted * 100) / 100,
            rate: Math.round(rawCrossRate * 10000) / 10000,
            effectiveRate: Math.round(finalRate * 10000) / 10000,
            markupPercent: markup,
            fee: Math.round(fee * 100) / 100
        };
    }

    /**
     * Truncates descriptor string to emulate POS/ATM terminal constraints
     */
    function truncateDescriptor(desc, maxLen) {
        if (!desc || !maxLen || desc.length <= maxLen) return desc || '';
        return desc.slice(0, maxLen).trim();
    }

    // ──────────────────────────────────────────
    // 6. MERCHANT POOLS & SCENARIOS
    // ──────────────────────────────────────────
    const MERCHANT_POOLS = {
        everyday: [
            { desc: 'WHOLE FOODS MKT #10291', cat: 'grocery', min: 28, max: 240, recurring: false },
            { desc: 'TRADER JOE\'S #542 GLENDALE', cat: 'grocery', min: 18, max: 155, recurring: false },
            { desc: 'TARGET T-0892 BROOKLYN', cat: 'shop', min: 14, max: 190, recurring: false },
            { desc: 'CHEVRON 0092144 SAN JOSE', cat: 'gas', min: 35, max: 95, recurring: false },
            { desc: 'SHELL OIL 5744923188', cat: 'gas', min: 40, max: 85, recurring: false },
            { desc: 'STARBUCKS STORE #04821', cat: 'coffee', min: 4.5, max: 22, recurring: false },
            { desc: 'SWEETGREEN METRO CENTER', cat: 'restaurant', min: 16, max: 48, recurring: false },
            { desc: 'CHIPOTLE ONLINE ORDER 914', cat: 'restaurant', min: 12, max: 42, recurring: false },
            { desc: 'CVS PHARMACY #03194', cat: 'health', min: 8, max: 74, recurring: false },
            { desc: 'CON EDISON DIRECT DEBIT', cat: 'utility', min: 85, max: 240, recurring: true }
        ],
        travel: [
            { desc: 'DELTA AIR LINES 0062491', cat: 'airline', min: 180, max: 920, recurring: false },
            { desc: 'UNITED AIRLINES ONLINE', cat: 'airline', min: 210, max: 840, recurring: false },
            { desc: 'MARRIOTT HOTEL TOKYO GINZA', cat: 'hotel', min: 180, max: 620, recurring: false, origCurrency: 'JPY', origRate: 154.5 },
            { desc: 'HILTON PARIS OPERA', cat: 'hotel', min: 220, max: 580, recurring: false, origCurrency: 'EUR', origRate: 0.92 },
            { desc: 'UBER TRIP HELP.UBER.COM', cat: 'transport', min: 14, max: 78, recurring: false },
            { desc: 'GRAB HOLDINGS SINGAPORE', cat: 'transport', min: 12, max: 45, recurring: false, origCurrency: 'SGD', origRate: 1.34 },
            { desc: 'SUICA MOBILE CHARGE TOKYO', cat: 'transit', min: 20, max: 80, recurring: false, origCurrency: 'JPY', origRate: 154.5 },
            { desc: 'DUTY FREE HEATHROW T5', cat: 'shop', min: 45, max: 310, recurring: false, origCurrency: 'GBP', origRate: 0.79 },
            { desc: 'SIXT CAR RENTAL BERLIN', cat: 'car', min: 85, max: 390, recurring: false, origCurrency: 'EUR', origRate: 0.92 }
        ],
        business: [
            { desc: 'AMAZON WEB SERVICES AWS.AMAZON', cat: 'cloud', min: 180, max: 1450, recurring: true },
            { desc: 'GOOGLE CLOUD PLATFORM GSUITE', cat: 'cloud', min: 45, max: 520, recurring: true },
            { desc: 'GITHUB INC *SUBSCRIPTION', cat: 'dev', min: 21, max: 120, recurring: true },
            { desc: 'OPENAI *CHATGPT SUBSCRIP', cat: 'ai', min: 20, max: 200, recurring: true },
            { desc: 'ANTHROPIC *CLAUDE PRO', cat: 'ai', min: 20, max: 100, recurring: true },
            { desc: 'SLACK TECHNOLOGIES INC', cat: 'saas', min: 35, max: 280, recurring: true },
            { desc: 'NOTION LABS INC', cat: 'saas', min: 15, max: 96, recurring: true },
            { desc: 'FIGMA *MONTHLY SUB', cat: 'design', min: 15, max: 75, recurring: true },
            { desc: 'ZOOM VIDEO COMMUNICATIONS', cat: 'saas', min: 14.99, max: 60, recurring: true }
        ],
        subscriptions: [
            { desc: 'NETFLIX.COM 866-579-7172', cat: 'sub', min: 15.49, max: 22.99, recurring: true },
            { desc: 'SPOTIFY USA 877-778-1161', cat: 'sub', min: 10.99, max: 19.99, recurring: true },
            { desc: 'APPLE.COM/BILL 866-712-7753', cat: 'sub', min: 2.99, max: 29.99, recurring: true },
            { desc: 'AMAZON PRIME PMTS 888-802-3080', cat: 'sub', min: 14.99, max: 14.99, recurring: true },
            { desc: 'YOUTUBE PREMIUM GOOGLE', cat: 'sub', min: 13.99, max: 22.99, recurring: true },
            { desc: 'NEW YORK TIMES DIGITAL', cat: 'sub', min: 4.00, max: 25.00, recurring: true },
            { desc: 'CLOUDFLARE INC SUBSCRIP', cat: 'sub', min: 20.00, max: 20.00, recurring: true }
        ],
        income: [
            { desc: 'DIRECT DEP EMPLOYER PAYROLL', cat: 'salary', min: 2800, max: 7500 },
            { desc: 'AUTOMATIC SALARY CREDIT', cat: 'salary', min: 2500, max: 6200 },
            { desc: 'INTEREST PAYMENT EARNED', cat: 'interest', min: 4.5, max: 65 },
            { desc: 'TRANSFER CREDIT ONLINE REF', cat: 'transfer', min: 150, max: 1800 }
        ],
        japan: [
            { desc: 'セブン-イレブン / SEVEN-ELEVEN JAPAN', cat: 'grocery', min: 450, max: 2850 },
            { desc: 'ファミリーマート / FAMILYMART', cat: 'grocery', min: 380, max: 2200 },
            { desc: 'ローソン / LAWSON STATION', cat: 'grocery', min: 420, max: 2400 },
            { desc: 'イオンモール / AEON RETAIL', cat: 'grocery', min: 2800, max: 14500 },
            { desc: 'アマゾンジャパン / AMAZON.CO.JP', cat: 'shop', min: 1850, max: 19800 },
            { desc: 'スターバックス / STARBUCKS COFFEE JAPAN', cat: 'coffee', min: 580, max: 1950 },
            { desc: 'マクドナルド / MCDONALD\'S JAPAN', cat: 'restaurant', min: 720, max: 2400 },
            { desc: 'エネオス / ENEOS SS', cat: 'gas', min: 4500, max: 9800 },
            { desc: 'ユニクロ / UNIQLO JAPAN', cat: 'shop', min: 2990, max: 12900 },
            { desc: 'ヨドバシカメラ / YODOBASHI CAMERA', cat: 'shop', min: 3400, max: 28000 },
            { desc: '東京電力エナジーパートナー / TEPCO', cat: 'utility', min: 6800, max: 18500 },
            { desc: 'マツモトキヨシ / MATSUMOTO KIYOSHI', cat: 'health', min: 1200, max: 6800 },
            { desc: 'ニトリ / NITORI FURNITURE', cat: 'shop', min: 3500, max: 18000 }
        ],
        japan_income: [
            { desc: '給与振込 / SALARY DEPOSIT', cat: 'salary', min: 280000, max: 580000 },
            { desc: '賞与振込 / BONUS DEPOSIT', cat: 'salary', min: 350000, max: 720000 },
            { desc: '利息 / INTEREST PAYMENT', cat: 'interest', min: 85, max: 540 },
            { desc: '振込入金 / TRANSFER CREDIT', cat: 'transfer', min: 25000, max: 120000 }
        ]
    };

    /**
     * Generator engine for realistic transactions enforcing exact balance formula
     */
    function parseYMD(val, fallbackDate) {
        if (val instanceof Date) return { y: val.getFullYear(), m: val.getMonth(), d: val.getDate() };
        if (typeof val === 'string') {
            const match = val.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
            if (match) {
                return { y: Number(match[1]), m: Number(match[2]) - 1, d: Number(match[3]) };
            }
        }
        const fb = fallbackDate || new Date();
        return { y: fb.getFullYear(), m: fb.getMonth(), d: fb.getDate() };
    }

    function cleanCardLast4(num) {
        if (!num) return '1016';
        const digits = String(num).replace(/\D/g, '');
        if (digits.length >= 4) return digits.slice(-4);
        const clean = String(num).trim().replace(/\s/g, '');
        return clean.slice(-4) || '1016';
    }

    function generateStatementTransactions(config) {
        const country = (config.country || 'japan').toLowerCase();
        const reg = getRegion(country);
        const baseCurrency = config.accountCurrency || reg.defaultCurrency || 'JPY';
        const card4 = cleanCardLast4(config.cardNumber);

        // Parse calendar dates
        const startParts = parseYMD(config.dateFrom, new Date(Date.now() - 30 * 86400000));
        const endParts = parseYMD(config.dateTo, new Date());

        const startCal = new Date(startParts.y, startParts.m, startParts.d);
        const endCal = new Date(endParts.y, endParts.m, endParts.d);
        const daySpan = Math.max(1, Math.round((endCal.getTime() - startCal.getTime()) / 86400000) + 1);

        const isYen = (baseCurrency === 'JPY');
        const openBal = (typeof config.openingBalance === 'number' && !isNaN(config.openingBalance) && config.openingBalance > 0)
            ? config.openingBalance
            : (isYen || baseCurrency === 'KRW' ? 485000 : 4500.00);

        const scenario = config.scenario || 'everyday';
        const isTraveler = Boolean(config.travelerMode);
        const fxMarkup = typeof config.fxMarkupPercent === 'number' ? config.fxMarkupPercent : 1.5;
        const fxMode = config.fxSettlementMode || 'markup';
        const truncLen = Number(config.truncationLength) || 0;
        const sortOrder = config.sortOrder || 'asc'; // 'desc' = newest first (today on top), 'asc' = oldest first

        // Choose merchant pools matching selected country & currency
        let pool = [];
        let incomePool = MERCHANT_POOLS.income;
        if (country === 'japan' || country === 'jp' || isYen) {
            pool = MERCHANT_POOLS.japan;
            incomePool = MERCHANT_POOLS.japan_income;
        } else if (scenario === 'mixed') {
            pool = [].concat(MERCHANT_POOLS.everyday, MERCHANT_POOLS.subscriptions, MERCHANT_POOLS.business);
        } else if (MERCHANT_POOLS[scenario]) {
            pool = MERCHANT_POOLS[scenario];
        } else {
            pool = MERCHANT_POOLS.everyday;
        }

        if (isTraveler && scenario !== 'travel') {
            pool = pool.concat(MERCHANT_POOLS.travel);
        }

        const transactions = [];

        // 1. Add Salary / Income credits
        let salaryCount = 0;
        if (daySpan >= 25) salaryCount = 2;
        else if (daySpan >= 7) salaryCount = 1;

        for (let i = 0; i < salaryCount; i++) {
            const dayOffset = Math.floor((daySpan / (salaryCount + 1)) * (i + 1));
            const txDate = new Date(startParts.y, startParts.m, startParts.d + dayOffset, 9, 30);
            const incMerchant = incomePool[i % incomePool.length];
            let amt = (incMerchant.min + Math.random() * (incMerchant.max - incMerchant.min));
            if (!isYen && baseCurrency === 'KRW') amt *= 140;
            amt = isYen ? Math.round(amt) : Math.round(amt * 100) / 100;

            transactions.push({
                date: txDate,
                desc: truncateDescriptor(incMerchant.desc, truncLen),
                card: card4,
                amount: amt,
                type: 'credit',
                category: 'income',
                fx: null
            });
        }

        // For short periods (1-6 days), add 1 transfer credit if salaryCount is 0
        if (salaryCount === 0) {
            const incMerchant = incomePool[incomePool.length - 1] || incomePool[0];
            let amt = (incMerchant.min + Math.random() * (incMerchant.max - incMerchant.min));
            amt = isYen ? Math.round(amt * 0.5) : Math.round((140 + Math.random() * 480) * 100) / 100;
            const txDate = new Date(startParts.y, startParts.m, startParts.d, 10, 15);
            transactions.push({
                date: txDate,
                desc: truncateDescriptor(incMerchant.desc, truncLen),
                card: card4,
                amount: amt,
                type: 'credit',
                category: 'income',
                fx: null
            });
        }

        // 2. Add Interest Credit if period >= 14 days
        if (daySpan >= 14) {
            const intDate = new Date(endParts.y, endParts.m, endParts.d - 2, 23, 50);
            let intAmt = isYen ? Math.round(85 + Math.random() * 450) : Math.round((6.5 + Math.random() * 25) * 100) / 100;
            transactions.push({
                date: intDate,
                desc: truncateDescriptor(isYen ? '利息 / INTEREST PAYMENT' : 'INTEREST PAYMENT EARNED', truncLen),
                card: card4,
                amount: intAmt,
                type: 'credit',
                category: 'interest',
                fx: null
            });
        }

        // 3. Generate daily debits with realistic day-by-day distribution
        // For single-day statements: 3 to 4 debits at distinct hours
        if (daySpan === 1) {
            const hours = [9, 12, 15, 19];
            for (let h = 0; h < hours.length; h++) {
                const txDate = new Date(startParts.y, startParts.m, startParts.d, hours[h], 15 + Math.floor(Math.random() * 30));
                const m = pool[Math.floor(Math.random() * pool.length)];
                let rawAmt = (m.min + Math.random() * (m.max - m.min));
                if (!isYen && baseCurrency === 'KRW') rawAmt *= 140;
                rawAmt = isYen ? Math.round(rawAmt) : Math.round(rawAmt * 100) / 100;

                let fxObj = null;
                if (isTraveler && m.origCurrency && m.origCurrency !== baseCurrency) {
                    const markupToApply = fxMode === 'direct' ? 0 : (fxMode === 'subaccount' ? 0 : fxMarkup);
                    const fxData = convertFX(baseCurrency, m.origCurrency, rawAmt, markupToApply);
                    let settlementText = (fxMode === 'subaccount') ? 'Multi-Currency Pocket (0% FX Fee)' :
                                         (fxMode === 'direct') ? 'Direct Rate: 1 ' + baseCurrency + ' = ' + fxData.rate + ' ' + m.origCurrency :
                                         'FX Rate: ' + fxData.effectiveRate + ' (incl ' + markupToApply + '% fee)';
                    fxObj = { origCurrency: m.origCurrency, origAmount: fxData.convertedAmount, rate: fxData.effectiveRate, fee: fxData.fee, settlementMode: fxMode, settlementText: settlementText };
                }

                transactions.push({
                    date: txDate,
                    desc: truncateDescriptor(m.desc, truncLen),
                    card: card4,
                    amount: rawAmt,
                    type: 'debit',
                    category: m.cat,
                    fx: fxObj
                });
            }
        } else {
            // Multi-day statements: iterate through each calendar day
            for (let dayIdx = 0; dayIdx < daySpan; dayIdx++) {
                const isLastDay = (dayIdx === daySpan - 1);
                let dailyTxCount;

                if (isLastDay) {
                    // Last day (today) ALWAYS has at least 1-2 transactions
                    dailyTxCount = Math.random() < 0.4 ? 1 : 2;
                } else {
                    // Realistic daily mix: 15% 0 tx, 45% 1 tx, 25% 2 tx, 15% 3 tx
                    const r = Math.random();
                    if (r < 0.15) dailyTxCount = 0;
                    else if (r < 0.60) dailyTxCount = 1;
                    else if (r < 0.85) dailyTxCount = 2;
                    else dailyTxCount = 3;
                }

                for (let k = 0; k < dailyTxCount; k++) {
                    const hr = isLastDay ? (10 + k * 4 + Math.floor(Math.random() * 2)) : (8 + Math.floor(Math.random() * 13));
                    const mn = Math.floor(Math.random() * 60);
                    const txDate = new Date(startParts.y, startParts.m, startParts.d + dayIdx, hr, mn);
                    const m = pool[Math.floor(Math.random() * pool.length)];

                    let rawAmt = (m.min + Math.random() * (m.max - m.min));
                    if (!isYen && baseCurrency === 'KRW') rawAmt *= 140;
                    rawAmt = isYen ? Math.round(rawAmt) : Math.round(rawAmt * 100) / 100;

                    let fxObj = null;
                    if (isTraveler && m.origCurrency && m.origCurrency !== baseCurrency) {
                        const markupToApply = fxMode === 'direct' ? 0 : (fxMode === 'subaccount' ? 0 : fxMarkup);
                        const fxData = convertFX(baseCurrency, m.origCurrency, rawAmt, markupToApply);
                        let settlementText = (fxMode === 'subaccount') ? 'Multi-Currency Pocket (0% FX Fee)' :
                                             (fxMode === 'direct') ? 'Direct Rate: 1 ' + baseCurrency + ' = ' + fxData.rate + ' ' + m.origCurrency :
                                             'FX Rate: ' + fxData.effectiveRate + ' (incl ' + markupToApply + '% fee)';
                        fxObj = { origCurrency: m.origCurrency, origAmount: fxData.convertedAmount, rate: fxData.effectiveRate, fee: fxData.fee, settlementMode: fxMode, settlementText: settlementText };
                    }

                    transactions.push({
                        date: txDate,
                        desc: truncateDescriptor(m.desc, truncLen),
                        card: card4,
                        amount: rawAmt,
                        type: 'debit',
                        category: m.cat,
                        fx: fxObj
                    });
                }
            }
        }

        // 4. Merge custom transactions if provided
        if (config.customTransactions && Array.isArray(config.customTransactions)) {
            config.customTransactions.forEach(ctx => {
                const cParts = parseYMD(ctx.date, endCal);
                const cDate = new Date(cParts.y, cParts.m, cParts.d, 14, 0);
                let cAmt = Number(ctx.amount) || 0;
                cAmt = isYen ? Math.round(cAmt) : Math.round(cAmt * 100) / 100;
                transactions.push({
                    id: ctx.id || ('ctx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)),
                    date: cDate,
                    desc: truncateDescriptor(ctx.desc || 'Custom Purchase', truncLen),
                    card: ctx.card || card4,
                    amount: cAmt,
                    type: ctx.type === 'credit' ? 'credit' : 'debit',
                    category: ctx.category || (ctx.type === 'credit' ? 'income' : 'shop'),
                    fx: null,
                    isCustom: true
                });
            });
        }

        // Sort chronologically for running balance calculation
        transactions.sort((a, b) => a.date.getTime() - b.date.getTime());

        // 5. Calculate exact running balance and ensure never negative
        let running = openBal;
        let totalCredits = 0;
        let totalDebits = 0;
        const minBuffer = isYen ? 20000 : 150;

        transactions.forEach(tx => {
            if (tx.type === 'credit') {
                totalCredits += tx.amount;
                running += tx.amount;
            } else {
                // Ensure balance never goes negative for non-custom items
                if (running - tx.amount < minBuffer && !tx.isCustom) {
                    tx.amount = Math.max(isYen ? 500 : 5, Math.floor((running - minBuffer) * 0.5));
                    if (isYen) tx.amount = Math.round(tx.amount);
                    else tx.amount = Math.round(tx.amount * 100) / 100;
                }
                totalDebits += tx.amount;
                running -= tx.amount;
            }
            tx.balance = isYen ? Math.round(running) : Math.round(running * 100) / 100;
        });

        // Exact balance invariant
        totalCredits = isYen ? Math.round(totalCredits) : Math.round(totalCredits * 100) / 100;
        totalDebits = isYen ? Math.round(totalDebits) : Math.round(totalDebits * 100) / 100;
        const closingBal = isYen ? Math.round(openBal + totalCredits - totalDebits) : Math.round((openBal + totalCredits - totalDebits) * 100) / 100;

        // Apply sort order if requested ('desc' for newest first / today on top)
        if (sortOrder === 'desc') {
            transactions.sort((a, b) => b.date.getTime() - a.date.getTime());
        }

        return {
            openingBalance: isYen ? Math.round(openBal) : Math.round(openBal * 100) / 100,
            closingBalance: closingBal,
            totalCredits: totalCredits,
            totalDebits: totalDebits,
            accountCurrency: baseCurrency,
            transactions: transactions
        };
    }

    // ──────────────────────────────────────────
    // PUBLIC API EXPORT
    // ──────────────────────────────────────────
    return {
        LANG_NAMES,
        REGIONS,
        REGION_ALIASES,
        ALL_COUNTRIES,
        CURRENCIES,
        FX_RATES_VS_USD,
        I18N_TERMS,
        MERCHANT_POOLS,
        getRegion,
        resolveTerm,
        formatDate,
        formatMoney,
        convertFX,
        truncateDescriptor,
        generateStatementTransactions
    };
}));
