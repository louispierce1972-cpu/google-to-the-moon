/* ═══════════════════════════════════════════════════════════════════
 * DOMAIN DATA — Name pools & country metadata for profile generator.
 * Pure data module (no DOM). Works in browser and Node tests.
 * ═══════════════════════════════════════════════════════════════════ */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.DomainDataNames = factory();
})(typeof window !== 'undefined' ? window : globalThis, function () {
    'use strict';

    const NAME_POOLS = {
        jp: {
            first: [
                'AKITO', 'HARUTO', 'REN', 'YUTO', 'SORA', 'KAITO', 'HIROSHI', 'TAKESHI', 'RYOTA', 'KENJI',
                'DAIKI', 'NAOKI', 'SHOTA', 'YUKI', 'KENTA', 'MASARU', 'TOSHIRO', 'SHIN', 'KAZUYA', 'NOBORU',
                'AKIRA', 'MAKOTO', 'SATOSHI', 'YUSEI', 'HAYATO', 'RIKU', 'MINATO', 'SOUTA', 'ASAHI', 'HINATA',
                'TAIGA', 'YAMATO', 'ITSUKI', 'AOI', 'HARU', 'KAI', 'SHINJI', 'TSUBASA', 'KOKI', 'REI'
            ],
            last: [
                'TANAKA', 'SUZUKI', 'TAKAHASHI', 'WATANABE', 'SATO', 'ITO', 'YAMAMOTO', 'NAKAMURA', 'KOBAYASHI', 'KATO',
                'YOSHIDA', 'YAMADA', 'SASAKI', 'YAMAGUCHI', 'MATSUMOTO', 'INOUE', 'KIMURA', 'SHIMIZU', 'HAYASHI', 'SAITO',
                'SAGURO', 'OKAZAKI', 'UEDA', 'FUJITA', 'OGAWA', 'HASEGAWA', 'MURAKAMI', 'KONDOH', 'ISHIKAWA', 'MAEDA',
                'OKADA', 'NISHIMURA', 'MORITA', 'ENDO', 'AOKI', 'IKEDA', 'SAKAMOTO', 'HASHIMOTO', 'NOGUCHI', 'KAWAMURA'
            ]
        },
        en_us: {
            first: [
                'JAMES', 'MICHAEL', 'DAVID', 'DANIEL', 'MATTHEW', 'CHRISTOPHER', 'ANDREW', 'JOSHUA', 'RYAN', 'TYLER',
                'ETHAN', 'NOAH', 'LIAM', 'MASON', 'LOGAN', 'LUCAS', 'BENJAMIN', 'SAMUEL', 'NATHAN', 'CALEB',
                'HANNAH', 'EMILY', 'OLIVIA', 'SOPHIA', 'CHLOE', 'RACHEL', 'LAUREN', 'MEGAN', 'CLAIRE', 'GRACE',
                'JORDAN', 'MORGAN', 'ALEXANDER', 'BRANDON', 'KEVIN', 'JUSTIN', 'JACOB', 'ZACHARY', 'OWEN', 'DYLAN'
            ],
            last: [
                'SMITH', 'JOHNSON', 'WILLIAMS', 'BROWN', 'JONES', 'MILLER', 'DAVIS', 'GARCIA', 'RODRIGUEZ', 'WILSON',
                'MARTINEZ', 'ANDERSON', 'TAYLOR', 'THOMAS', 'MOORE', 'JACKSON', 'MARTIN', 'LEE', 'PEREZ', 'THOMPSON',
                'WHITE', 'HARRIS', 'CLARK', 'LEWIS', 'ROBINSON', 'WALKER', 'YOUNG', 'ALLEN', 'KING', 'WRIGHT',
                'SCOTT', 'TORRES', 'HILL', 'ADAMS', 'BAKER', 'NELSON', 'CARTER', 'MITCHELL', 'ROBERTS', 'TURNER'
            ]
        },
        en_gb: {
            first: [
                'OLIVER', 'GEORGE', 'HARRY', 'JACK', 'CHARLIE', 'ARTHUR', 'HENRY', 'EDWARD', 'THOMAS', 'ALFIE',
                'WILLIAM', 'FREDDIE', 'ARCHIE', 'THEO', 'OSCAR', 'SEBASTIAN', 'CALLUM', 'CONNOR', 'DECLAN', 'FINLEY',
                'AMELIA', 'ISLA', 'CHARLOTTE', 'POPPY', 'ALICE', 'ELEANOR', 'HARRIET', 'FREYA', 'IMOGEN', 'SOPHIE'
            ],
            last: [
                'SMITH', 'JONES', 'TAYLOR', 'BROWN', 'WILLIAMS', 'WILSON', 'JOHNSON', 'DAVIES', 'ROBINSON', 'WRIGHT',
                'THOMPSON', 'EVANS', 'WALKER', 'WHITE', 'ROBERTS', 'GREEN', 'HALL', 'WOOD', 'JACKSON', 'CLARKE',
                'PATEL', 'BENNETT', 'SHAW', 'HARRISON', 'BAILEY', 'COOPER', 'RICHARDSON', 'COX', 'WARD', 'PARKER'
            ]
        },
        uz: {
            first: [
                'AZIZ', 'TIMUR', 'SARDOR', 'JASUR', 'BEHZOD', 'DILSHOD', 'FARRUH', 'BOBUR', 'ULUGBEK', 'RUSTAM',
                'SHERZOD', 'ALISHER', 'OTABEK', 'OYBEK', 'SANJAR', 'NODIR', 'KAMOL', 'SHOHRUX', 'ELDOR', 'MURODJON',
                'DAVRON', 'JAVOHIR', 'BEKZOD', 'ABROR', 'ZAFAR', 'RAVSHAN', 'AKMAL', 'ISlom', 'NIGORA', 'MADINA',
                'DILNOZA', 'ZARINA', 'SHAHNOZA', 'MALIKA', 'KAMOLA', 'GULNOZA'
            ].map(s => s.toUpperCase()),
            last: [
                'KARIMOV', 'RAHIMOV', 'TOSHMATOV', 'YULDASHEV', 'ABDULLAEV', 'MIRZAEV', 'ISMAILOV', 'UMAROV',
                'QODIROV', 'TURSUNOV', 'ALIMOV', 'RUSTAMOV', 'XOLMATOV', 'SAIDOV', 'NAZAROV', 'ERGASHEV',
                'AZIMOV', 'SOBIROV', 'NORMATOV', 'KHAMIDOV', 'AKHMEDOV', 'SULTONOV', 'MUKHAMEDOV', 'MAMATOV',
                'RAKHMATOV', 'SHARIPOV', 'HASANOV', 'USMONOV', 'JURAyEV', 'NOSIROV'
            ].map(s => s.toUpperCase())
        },
        kg: {
            first: [
                'AZAMAT', 'BAKTYBEK', 'CHYNGYZ', 'DANIYAR', 'ERLAN', 'KUBAT', 'MEDER', 'NURLAN', 'OMURBEK', 'RUSLAN',
                'TALGAT', 'ULAN', 'ADILET', 'ALMAZ', 'BEKBOLOT', 'KANAT', 'MIRLAN', 'SAMAT', 'TEMIRLAN', 'ELDAR',
                'NURBEK', 'AIBEK', 'ARSEN', 'BAIYSH', 'EMIL', 'ISLAM', 'ZAMIR', 'AIGERIM', 'AIZADA', 'BERMET',
                'CHOLPON', 'GULNARA', 'JIBEK', 'KYZGALDAK', 'MADINA', 'MEERIM'
            ],
            last: [
                'ASANOV', 'BAKIROV', 'DJUMABAEV', 'ESENOV', 'ISAKOV', 'KADYROV', 'MAMATOV', 'OMOROV',
                'OSMONOV', 'SADYROV', 'SYDYKOV', 'TASHIEV', 'TOKTOGULOV', 'TURSUNBEKOV', 'USUBALIEV', 'ZAKIROV',
                'ALIEV', 'BEKNAZAROV', 'SULTANOV', 'ABDYLDAYEV', 'AKMATOV', 'ALYMBEKOV', 'BAZARBAEV', 'CHOTONOV',
                'DZHUMAGULOV', 'IMANOV', 'KALILOV', 'KASENOV', 'KYDYRALIEV', 'MAMYTBEKOV'
            ]
        },
        kz: {
            first: [
                'AIDAR', 'ALMAT', 'ARMAN', 'ASKAR', 'BAGDAT', 'BERIK', 'DANIYAR', 'DAUREN', 'DIAS', 'ERLAN',
                'KAIRAT', 'KANAT', 'MARAT', 'MURAT', 'NURLAN', 'NURZHAN', 'OLZHAS', 'RUSLAN', 'SANZHAR', 'SERIK',
                'TIMUR', 'YERBOL', 'AIGUL', 'AINUR', 'ALIYA', 'ASSYL', 'DANA', 'DINARA', 'MADINA', 'ZHANAR'
            ],
            last: [
                'AKHMETOV', 'ALIMOV', 'AMANGELDI', 'BAZARBAEV', 'BEKTURSYN', 'DOSANOV', 'ESENOV', 'IBRAEV',
                'ISMAILOV', 'KASYMOV', 'KAZAKBAEV', 'KULMANOV', 'MUKASHEV', 'NAZARBAEV', 'NURPEISOV', 'OMAROV',
                'ORAZBAEV', 'RAKHIMOV', 'SAGINTAEV', 'SATPAEV', 'SEITOV', 'SHARIPOV', 'SULEIMENOV', 'TAZHIN',
                'TURSYNBEKOV', 'UMAROV', 'ZHAKSYLYKOV', 'ZHANABAEV', 'ZHUMABAEV', 'ZHANDOSOV'
            ]
        },
        ua: {
            first: [
                'ANDRII', 'BOHDAN', 'DMYTRO', 'IHOR', 'IVAN', 'MAKSYM', 'MYKOLA', 'OLEH', 'OLEKSANDR', 'PAVLO',
                'ROMAN', 'SERHII', 'TARAS', 'VADYM', 'VASYL', 'VIKTOR', 'VITALII', 'VOLODYMYR', 'YAROSLAV', 'YURII',
                'ALINA', 'ANASTASIIA', 'DARIIA', 'IRYNA', 'KATERYNA', 'MARIIA', 'NATALIIA', 'OKSANA', 'OLHA', 'YULIIA'
            ],
            last: [
                'SHEVCHENKO', 'KOVALENKO', 'BONDARENKO', 'TKACHENKO', 'KRAVCHENKO', 'OLIINYK', 'MELNYK', 'SAVCHENKO',
                'RUDENKO', 'MOROZ', 'LYSENKO', 'PETRENKO', 'KLIMENKO', 'PAVLENKO', 'SAVCHUK', 'MARCHENKO',
                'POLISHCHUK', 'HONCHARENKO', 'SYDORENKO', 'LEVCHENKO', 'MAKARENKO', 'TYMOSHENKO', 'BABENKO', 'KOSTENKO'
            ]
        },
        caucasus: {
            first: [
                'GIORGI', 'LEVAN', 'DAVID', 'NIKA', 'LUKA', 'IRAKLI', 'TORNIK', 'ARAM', 'ARMEN', 'HAYK',
                'TIGRAN', 'VARDAN', 'ELCHIN', 'KAMRAN', 'MURAD', 'ORXAN', 'RASHAD', 'SAMIR', 'TARIK', 'VUGAR',
                'NINO', 'MARIAM', 'TAMAR', 'ANI', 'NARINE', 'LEYLA', 'AYGUN', 'SABINA', 'IRINA', 'ELENA'
            ],
            last: [
                'BERIDZE', 'KAPANADZE', 'GELASHVILI', 'MAISURADZE', 'TSIKLAURI', 'LOMIDZE', 'SARGSYAN', 'HARUTYUNYAN',
                'GRIGORYAN', 'HAKOBYAN', 'PETROSYAN', 'STEPANYAN', 'ALIEV', 'MAMMADOV', 'HASANOV', 'GUSEINOV',
                'KARIMOV', 'MUSTAFAEV', 'SULEYMANOV', 'CEBAN', 'RUSU', 'MUNTEANU', 'COJOCARU', 'POPESCU'
            ]
        },
        de: {
            first: [
                'LUKAS', 'LEON', 'MAXIMILIAN', 'FELIX', 'PAUL', 'JONAS', 'TIM', 'MORITZ', 'NIKLAS', 'TOBIAS',
                'FLORIAN', 'JAN', 'JANIK', 'STEFAN', 'CHRISTIAN', 'SEBASTIAN', 'MATTHIAS', 'MARKUS', 'DANIEL', 'PHILIPP',
                'ANNA', 'LAURA', 'LENA', 'SOPHIE', 'MARIE', 'JULIA', 'KATHARINA', 'HANNAH', 'LEA', 'CLARA'
            ],
            last: [
                'MULLER', 'SCHMIDT', 'SCHNEIDER', 'FISCHER', 'WEBER', 'MEYER', 'WAGNER', 'BECKER', 'SCHULZ', 'HOFFMANN',
                'SCHAFER', 'KOCH', 'BAUER', 'RICHTER', 'KLEIN', 'WOLF', 'SCHRODER', 'NEUMANN', 'SCHWARZ', 'ZIMMERMANN',
                'BRAUN', 'KRUGER', 'HOFMANN', 'HARTMANN', 'LANGE', 'SCHMITT', 'WERNER', 'SCHMITZ', 'KRAUSE', 'MEIER'
            ]
        },
        fr: {
            first: [
                'LUCAS', 'HUGO', 'GABRIEL', 'ARTHUR', 'LOUIS', 'JULES', 'RAPHAEL', 'LEO', 'NATHAN', 'ANTOINE',
                'THOMAS', 'NICOLAS', 'ALEXANDRE', 'JULIEN', 'MAXIME', 'ROMAIN', 'PIERRE', 'PAUL', 'CLEMENT', 'BAPTISTE',
                'CAMILLE', 'LEA', 'MANON', 'CHLOE', 'EMMA', 'CLARA', 'SARAH', 'JULIETTE', 'LOUISE', 'ALICE'
            ],
            last: [
                'MARTIN', 'BERNARD', 'THOMAS', 'PETIT', 'ROBERT', 'RICHARD', 'DURAND', 'DUBOIS', 'MOREAU', 'LAURENT',
                'SIMON', 'MICHEL', 'LEFEBVRE', 'LEROY', 'ROUX', 'DAVID', 'BERTRAND', 'MOREL', 'FOURNIER', 'GIRARD',
                'BONNET', 'DUPONT', 'LAMBERT', 'FONTAINE', 'ROUSSEAU', 'VINCENT', 'MULLER', 'LEFEVRE', 'FAURE', 'ANDRE'
            ]
        },
        es: {
            first: [
                'MATEO', 'SANTIAGO', 'SEBASTIAN', 'ALEJANDRO', 'DIEGO', 'CARLOS', 'JAVIER', 'DANIEL', 'PABLO', 'LUCAS',
                'HUGO', 'MARTIN', 'ALVARO', 'ADRIAN', 'MIGUEL', 'DAVID', 'JORGE', 'FERNANDO', 'RODRIGO', 'ANDRES',
                'SOFIA', 'LUCIA', 'VALENTINA', 'MARTINA', 'PAULA', 'CAMILA', 'MARIA', 'ELENA', 'CARMEN', 'LAURA'
            ],
            last: [
                'GARCIA', 'RODRIGUEZ', 'GONZALEZ', 'FERNANDEZ', 'LOPEZ', 'MARTINEZ', 'SANCHEZ', 'PEREZ', 'GOMEZ', 'MARTIN',
                'JIMENEZ', 'RUIZ', 'HERNANDEZ', 'DIAZ', 'MORENO', 'ALVAREZ', 'MUNOZ', 'ROMERO', 'ALONSO', 'GUTIERREZ',
                'NAVARRO', 'TORRES', 'DOMINGUEZ', 'VAZQUEZ', 'RAMOS', 'GIL', 'RAMIREZ', 'SERRANO', 'BLANCO', 'MOLINA'
            ]
        },
        pt: {
            first: [
                'JOAO', 'PEDRO', 'LUCAS', 'GABRIEL', 'MATEUS', 'RAFAEL', 'BRUNO', 'TIAGO', 'DIOGO', 'GUILHERME',
                'FELIPE', 'RODRIGO', 'GUSTAVO', 'HENRIQUE', 'EDUARDO', 'LEONARDO', 'DANIEL', 'ANDRE', 'CARLOS', 'MARCOS',
                'MARIA', 'ANA', 'BEATRIZ', 'MARIANA', 'SOFIA', 'JULIA', 'CAMILA', 'LARISSA', 'CAROLINA', 'ISABELA'
            ],
            last: [
                'SILVA', 'SANTOS', 'FERREIRA', 'PEREIRA', 'OLIVEIRA', 'COSTA', 'RODRIGUES', 'MARTINS', 'JESUS', 'SOUSA',
                'FERNANDES', 'GONCALVES', 'GOMES', 'LOPES', 'MARQUES', 'ALVES', 'ALMEIDA', 'RIBEIRO', 'PINTO', 'CARVALHO',
                'TEIXEIRA', 'MOREIRA', 'CORREIA', 'MENDES', 'NUNES', 'SOARES', 'VIEIRA', 'MONTEIRO', 'CARDOSO', 'ROCHA'
            ]
        },
        it: {
            first: [
                'LEONARDO', 'FRANCESCO', 'ALESSANDRO', 'LORENZO', 'MATTIA', 'ANDREA', 'GABRIELE', 'MATTEO', 'TOMMASO', 'RICCARDO',
                'MARCO', 'LUCA', 'DAVIDE', 'SIMONE', 'FEDERICO', 'GIOVANNI', 'GIUSEPPE', 'ANTONIO', 'FILIPPO', 'STEFANO',
                'SOFIA', 'GIULIA', 'AURORA', 'ALICE', 'GINEVRA', 'EMMA', 'GIORGIA', 'BEATRICE', 'CHIARA', 'SARA'
            ],
            last: [
                'ROSSI', 'RUSSO', 'FERRARI', 'ESPOSITO', 'BIANCHI', 'ROMANO', 'COLOMBO', 'RICCI', 'MARINO', 'GRECO',
                'BRUNO', 'GALLO', 'CONTI', 'DE LUCA', 'MANCINI', 'COSTA', 'GIORDANO', 'RIZZO', 'LOMBARDI', 'MORETTI',
                'BARBIERI', 'FONTANA', 'SANTORO', 'MARIANI', 'RINALDI', 'CARUSO', 'FERRARA', 'GALLI', 'MARTINI', 'LEONE'
            ]
        },
        nl: {
            first: [
                'DAAN', 'SEM', 'LUCAS', 'LEVI', 'FINN', 'NOAH', 'JESSE', 'BRAM', 'THIJS', 'LARS',
                'RUBEN', 'THOMAS', 'STIJN', 'MILAN', 'JOEP', 'TIM', 'BAS', 'MAX', 'KOEN', 'PIETER',
                'EMMA', 'SOPHIE', 'JULIA', 'TESS', 'LOTTA', 'MILA', 'EVA', 'ANNA', 'LISA', 'SANNE'
            ],
            last: [
                'DE JONG', 'JANSEN', 'DE VRIES', 'VAN DEN BERG', 'VAN DIJK', 'BAKKER', 'JANSSEN', 'VISSSER', 'SMIT', 'MEIJER',
                'DE BOER', 'MULDER', 'DE GROOT', 'BOS', 'VOS', 'PETERS', 'HENDRIKS', 'VAN LEEUWEN', 'DEKKER', 'BROUWER',
                'DE WIT', 'DIJKSTRA', 'SMITS', 'DE GRAAF', 'VAN DER MEER', 'VERMEULEN', 'KOK', 'JACOBS', 'DE HAAN', 'SCHOUTEN'
            ]
        },
        pl: {
            first: [
                'JAKUB', 'ANTONI', 'JAN', 'SZYMON', 'ALEKSANDER', 'FRANCISZEK', 'FILIP', 'MIKOLAJ', 'WOJCIECH', 'KACPER',
                'ADAM', 'MICHAL', 'PIOTR', 'PAWEL', 'TOMASZ', 'MARCIN', 'KRZYSZTOF', 'LUKASZ', 'MATEUSZ', 'KAMIL',
                'ZUZANNA', 'JULIA', 'MAJA', 'ZOFIA', 'HANNA', 'LENA', 'ALICJA', 'AMELIA', 'OLIWIA', 'NATALIA'
            ],
            last: [
                'NOWAK', 'KOWALSKI', 'WISNIEWSKI', 'WOJCIK', 'KOWALCZYK', 'KAMINSKI', 'LEWANDOWSKI', 'ZIELINSKI', 'SZYMANSKI', 'WOZNIAK',
                'DABROWSKI', 'KOZLOWSKI', 'JANKOWSKI', 'MAZUR', 'KWIATKOWSKI', 'WOJCIECHOWSKI', 'KRAWCZYK', 'KACZMAREK', 'PIOTROWSKI', 'GRABOWSKI',
                'ZAJAC', 'PAWLOWSKI', 'MICHALSKI', 'KROL', 'WIECZOREK', 'JABLOWSKI', 'WROBEL', 'NOWAKOWSKI', 'MAJEWSKI', 'OLSZEWSKI'
            ]
        },
        nordic: {
            first: [
                'OSCAR', 'WILLIAM', 'LIAM', 'LUCAS', 'ELIAS', 'HUGO', 'OLIVER', 'AXEL', 'NOAH', 'EMIL',
                'MIKKEL', 'KASPER', 'FREDERIK', 'MAGNUS', 'HENRIK', 'ERIK', 'JONAS', 'ANDERS', 'LARS', 'MATIAS',
                'MAJA', 'ALICE', 'ELLA', 'ASTRID', 'FREJA', 'SOFIA', 'EMMA', 'NORA', 'INGRID', 'AADA'
            ],
            last: [
                'ANDERSSON', 'JOHANSSON', 'KARLSSON', 'NILSSON', 'ERIKSSON', 'LARSSON', 'OLSSON', 'PERSSON', 'SVENSSON', 'GUSTAFSSON',
                'HANSEN', 'JENSEN', 'NIELSEN', 'PEDERSEN', 'ANDERSEN', 'OLSEN', 'LARSEN', 'SOLBERG', 'BERGE', 'HAUGEN',
                'KORHONEN', 'VIRTANEN', 'MAKINEN', 'NIEMINEN', 'HAMALAINEN', 'LAINE', 'HEIKKINEN', 'KOSKINEN', 'JARVINEN', 'LEHTONEN'
            ]
        },
        tr: {
            first: [
                'MEHMET', 'MUSTAFA', 'AHMET', 'ALI', 'HASAN', 'HUSEYIN', 'IBRAHIM', 'ISMAIL', 'OSMAN', 'YUSUF',
                'MURAT', 'OMER', 'EMRE', 'BURAK', 'CAN', 'KEREM', 'ARDA', 'BERK', 'KAAN', 'ENIS',
                'ZEYNEP', 'ELIF', 'DEFNE', 'ASYA', 'AZRA', 'EBRU', 'SELIN', 'MERVE', 'DERYA', 'YASEMIN'
            ],
            last: [
                'YILMAZ', 'KAYA', 'DEMIR', 'CELIK', 'SAHIN', 'YILDIZ', 'YILDIRIM', 'OZTURK', 'AYDIN', 'OZDEMIR',
                'ARSLAN', 'DOGAN', 'KILIC', 'ASLAN', 'CETIN', 'KARA', 'KOC', 'KURT', 'OZKAN', 'SIMSEK',
                'POLAT', 'OZCAN', 'KORKMAZ', 'CAKIR', 'ERDOGAN', 'YAVUZ', 'CAN', 'ACAR', 'SEN', 'GULER'
            ]
        },
        mena: {
            first: [
                'OMAR', 'AHMED', 'MOHAMMED', 'ALI', 'YOUSSEF', 'KHALID', 'TARIQ', 'KARIM', 'RASHID', 'ZAID',
                'HAMZA', 'SAMI', 'ADAM', 'DANIEL', 'NOAM', 'ITAI', 'URI', 'YONATAN', 'ARIEL', 'DAVID',
                'LAYLA', 'NOUR', 'AMIRA', 'SARA', 'YASMIN', 'MAYA', 'NOOR', 'TAMAR', 'SHIRA', 'RACHEL'
            ],
            last: [
                'AL MANSOOR', 'AL HASHIMI', 'AL SUWAIDI', 'AL MAKTUM', 'AL NAHYAN', 'AL HARBI', 'AL QAHTANI', 'AL DOSARI',
                'HADDAD', 'KHOURY', 'NASSER', 'FARAH', 'SALEH', 'MANSOUR', 'SHALOM', 'COHEN',
                'LEVY', 'MIZRAHI', 'PERETZ', 'BITON', 'FRIEDMAN', 'KAHAN', 'SHAPIRO', 'KATZ'
            ]
        },
        kr: {
            first: [
                'MINJUN', 'SEOJUN', 'DOYUN', 'YEJUN', 'SIWOO', 'HAJUN', 'JIHO', 'JUNSEO', 'HYUNWOO', 'JIHOON',
                'SUNGMIN', 'JUNHYUK', 'TAEHYUN', 'DONGHYUN', 'WOOJIN', 'SEUNGHYUN', 'JAEWON', 'MINSEOK', 'GEONWOO', 'YUJIN',
                'SEOYEON', 'SEOYUN', 'JIWOO', 'SEOHYUN', 'MINSEO', 'HAEUN', 'JIYOO', 'SUBIN', 'YUNA', 'SOOMIN'
            ],
            last: [
                'KIM', 'LEE', 'PARK', 'CHOI', 'JUNG', 'KANG', 'CHO', 'YOON', 'JANG', 'LIM',
                'HAN', 'OH', 'SEO', 'SHIN', 'KWON', 'HWANG', 'AHN', 'SONG', 'YOO', 'HONG',
                'JEON', 'GO', 'MOON', 'YANG', 'SON', 'BAE', 'BAEK', 'HEO', 'NAM', 'SIM'
            ]
        },
        zh_en: {
            first: [
                'WEI', 'MING', 'HAO', 'JIAN', 'CHENG', 'KEVIN', 'JASON', 'ERIC', 'ALAN', 'RAYMOND',
                'ALEX', 'IVAN', 'VINCENT', 'DANIEL', 'BENSON', 'ANDREW', 'KENNETH', 'TERENCE', 'PATRICK', 'DEREK',
                'CHLOE', 'EMILY', 'GRACE', 'TIFFANY', 'VIVIAN', 'MICHELLE', 'JESSICA', 'SOPHIA', 'NICOLE', 'YUKI'
            ],
            last: [
                'CHEN', 'LIN', 'WANG', 'CHANG', 'LIU', 'HUANG', 'LEE', 'WU', 'TSAI', 'YANG',
                'CHAN', 'CHEUNG', 'WONG', 'LAU', 'HO', 'NG', 'LEUNG', 'TANG', 'CHENG', 'KWOK',
                'TAN', 'LIM', 'CHUA', 'KOH', 'GOH', 'ONG', 'TEO', 'YAP', 'LOW', 'SIM'
            ]
        },
        in: {
            first: [
                'AARAV', 'VIVAAN', 'ADITYA', 'VIHAAN', 'ARJUN', 'SAI', 'REYANSH', 'AYAAN', 'KRISHNA', 'ISHAN',
                'ROHAN', 'VIKRAM', 'RAHUL', 'KARAN', 'SIDDHARTH', 'NIKHIL', 'ANKIT', 'PRAVEEN', 'SANJAY', 'AMIT',
                'ANANYA', 'DIYA', 'PRIYA', 'NEHA', 'POOJA', 'KAVYA', 'AANYA', 'ISHITA', 'RIYA', 'SHREYA'
            ],
            last: [
                'SHARMA', 'VERMA', 'PATEL', 'GUPTA', 'SINGH', 'KUMAR', 'REDDY', 'NAIR', 'MEHTA', 'JOSHI',
                'IYER', 'RAO', 'KULKARNI', 'DESHMUKH', 'SHAH', 'AGARWAL', 'MISHRA', 'BANERJEE', 'CHATTERJEE', 'BOSE',
                'DAS', 'KAPOOR', 'MALHOTRA', 'KHANNA', 'CHOPRA', 'SETH', 'BHAT', 'SHETTY', 'PILLAI', 'MENON'
            ]
        },
        se_asia: {
            first: [
                'RIZKY', 'ADITYA', 'BUDI', 'BAGUS', 'ANDI', 'DIMAS', 'FAJAR', 'HENDRA', 'PUTRA', 'WAHYU',
                'SOMCHAI', 'NATTAPONG', 'KITTIPONG', 'THANAKORN', 'ARTHIT', 'MINH', 'TUAN', 'HOANG', 'DUC', 'HUNG',
                'PUTRI', 'SITI', 'DEWI', 'LINDA', 'PLOM', 'PIM', 'MAI', 'LINH', 'NGOC', 'NURUL'
            ],
            last: [
                'PRATAMA', 'SAPUTRA', 'WIJAYA', 'SANTOSO', 'SUSANTO', 'HIDAYAT', 'KUSUMA', 'SETIAWAN', 'NUGROHO', 'PUTRA',
                'SRISAI', 'CHAIYASIT', 'RATTANAKUL', 'SUWAN', 'NGUYEN', 'TRAN', 'LE', 'PHAM', 'HUYNH', 'VO',
                'ABDULLAH', 'RAHMAN', 'ISMAIL', 'HASSAN', 'AHMAD', 'IBRAHIM', 'OTHMAN', 'YUSOF', 'ZAINAL', 'HAMID'
            ]
        },
        eu_central: {
            first: [
                'JAKUB', 'JAN', 'TOMAS', 'LUKAS', 'MARTIN', 'PETR', 'ONDREJ', 'MAREK', 'FILIP', 'DAVID',
                'ANDREI', 'ALEXANDRU', 'GABRIEL', 'CRISTIAN', 'MIHAI', 'STEFAN', 'BENCE', 'MATE', 'BALAZS', 'ZOLTAN',
                'TEREZA', 'ELISKA', 'ADELA', 'IOANA', 'ELENA', 'ANDREEA', 'ANNA', 'HANNA', 'ZSÓFIA', 'ESZTER'
            ].map(s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')),
            last: [
                'NOVAK', 'SVOBODA', 'NOVOTNY', 'DVORAK', 'CERNY', 'PROCHAZKA', 'KUCERA', 'VESELY', 'HORAK', 'NEMEC',
                'POPESCU', 'IONESCU', 'POPA', 'RADU', 'DUMITRU', 'STAN', 'STOICA', 'GHEORGHE', 'MATEI', 'CIOBANU',
                'NAGY', 'KOVACS', 'TOTH', 'SZABO', 'HORVATH', 'VARGA', 'KISS', 'MOLNAR', 'NEMETH', 'FARKAS'
            ]
        }
    };

    const COMMON_BIZ_SECOND = [
        'Digital', 'Works', 'Web', 'Creative', 'Studio', 'Solutions', 'Tech', 'Labs', 'Media',
        'Nexus', 'Systems', 'Cloud', 'Logic', 'Hub', 'Bridge', 'Link', 'Point', 'Core', 'Ventures', 'Group'
    ];

    const DOM_SUFFIXES = ['21', '337', '4082', '59', '1706', '803', '247', '55', '9021', '612', '78', '3301', '14', '88', '420'];

    const COUNTRY_META = {
        JP: {
            code: 'JP', name: 'Japan', dial: '81', regionLabel: 'Prefecture',
            namePool: 'jp', phoneLen: 9,
            aliases: ['JPN', 'Japan', 'Япония', 'Hokkaido', 'Sapporo'],
            bizSeeds: ['Hokkai', 'Yukimura', 'Sapporo', 'Otaru', 'Kamui', 'Tokachi', 'Shiretoko', 'Niseko', 'Furano', 'Asahiyama', 'Kitami', 'Rumoi', 'Kushiro', 'Taisetsu', 'Sorachi', 'Ishikari', 'Hidaka', 'Kamikawa', 'Iburi', 'Oshima'],
            bizSuffix: ['JP', 'Japan', 'Co', 'Inc', ''],
            domPrefixes: ['hokkaidovault', 'sapporofield', 'kamuilogic', 'tokachinet', 'otaruworks', 'nisekohub', 'furanolabs', 'asahicloud', 'kushirotech', 'hidakalink', 'sorachicore', 'ishikarinova']
        },
        US: {
            code: 'US', name: 'United States', dial: '1', regionLabel: 'State',
            namePool: 'en_us', phoneLen: 10,
            aliases: ['USA', 'United States', 'America', 'США', 'Америка'],
            bizSeeds: ['Hudson', 'Pacific', 'Beacon', 'Liberty', 'Cascade', 'Summit', 'Sierra', 'Metro', 'Harbor', 'Vanguard', 'Atlas', 'Redwood', 'Midtown', 'Keystone'],
            bizSuffix: ['Inc', 'LLC', 'Co', 'Corp', ''],
            domPrefixes: ['hudsoncloud', 'pacificworks', 'beaconhub', 'sierralabs', 'cascadenet', 'atlaslogic', 'midtowncore', 'redwoodtech', 'harborlink', 'summitmedia']
        },
        GB: {
            code: 'GB', name: 'United Kingdom', dial: '44', regionLabel: 'County',
            namePool: 'en_gb', phoneLen: 10,
            aliases: ['UK', 'GBR', 'United Kingdom', 'Britain', 'England', 'Великобритания', 'Англия'],
            bizSeeds: ['Thames', 'Albion', 'Crown', 'Sterling', 'Camden', 'Mayfair', 'Clyde', 'Severn', 'Mersey', 'Britannia', 'Soho', 'Oxford'],
            bizSuffix: ['Ltd', 'PLC', 'LLP', 'Group', ''],
            domPrefixes: ['thamesdigital', 'albionworks', 'soholabs', 'mayfaircloud', 'sterlingtech', 'camdenhub', 'oxfordlogic', 'crownmedia', 'clydenet', 'severncore']
        },
        CA: {
            code: 'CA', name: 'Canada', dial: '1', regionLabel: 'Province',
            namePool: 'en_us', phoneLen: 10,
            aliases: ['CAN', 'Canada', 'Канада'],
            bizSeeds: ['Maple', 'Laurentian', 'Fraser', 'Boreal', 'Northstar', 'Ontarian', 'Chinook', 'StLawrence', 'Cascade', 'Yukon'],
            bizSuffix: ['Inc', 'Ltd', 'Corp', 'Co', ''],
            domPrefixes: ['mapledigital', 'borealcloud', 'fraserworks', 'northstarhub', 'chinooklabs', 'laurentiannet', 'ontariatech', 'yukonlogic']
        },
        AU: {
            code: 'AU', name: 'Australia', dial: '61', regionLabel: 'State',
            namePool: 'en_gb', phoneLen: 9,
            aliases: ['AUS', 'Australia', 'Австралия'],
            bizSeeds: ['Southern', 'Tasman', 'Pacific', 'Bayside', 'Yarra', 'Harbour', 'Coral', 'Outback', 'Swan', 'Darling'],
            bizSuffix: ['Pty Ltd', 'Ltd', 'Group', 'Co', ''],
            domPrefixes: ['tasmantech', 'yarracloud', 'harbourworks', 'coralhub', 'baysidelabs', 'swandigital', 'darlingnet', 'southerncore']
        },
        DE: {
            code: 'DE', name: 'Germany', dial: '49', regionLabel: 'State',
            namePool: 'de', phoneLen: 10,
            aliases: ['DEU', 'GER', 'Germany', 'Deutschland', 'Германия'],
            bizSeeds: ['Rhein', 'Berlin', 'Bavaria', 'Elbe', 'Isar', 'Hanse', 'Main', 'Neckar', 'Spree', 'Nord'],
            bizSuffix: ['GmbH', 'AG', 'UG', 'KG', ''],
            domPrefixes: ['rheintech', 'spreelabs', 'isarcloud', 'hanseworks', 'bavariadigital', 'elbelogic', 'mainhub', 'neckarnet']
        },
        FR: {
            code: 'FR', name: 'France', dial: '33', regionLabel: 'Region',
            namePool: 'fr', phoneLen: 9,
            aliases: ['FRA', 'France', 'Франция'],
            bizSeeds: ['Seine', 'Lumiere', 'Rhone', 'Loire', 'Bastille', 'Montmartre', 'Azur', 'Provence', 'Bordeaux', 'Garonne'],
            bizSuffix: ['SAS', 'SARL', 'SA', 'Group', ''],
            domPrefixes: ['seinedigital', 'lumierelabs', 'rhonecloud', 'loireworks', 'bastillehub', 'azurtech', 'garonnelogic', 'montmartrenet']
        },
        ES: {
            code: 'ES', name: 'Spain', dial: '34', regionLabel: 'Province',
            namePool: 'es', phoneLen: 9,
            aliases: ['ESP', 'Spain', 'Espana', 'Испания'],
            bizSeeds: ['Iberia', 'Sol', 'Catalonia', 'Castilla', 'Valencia', 'Andaluz', 'Retiro', 'Norte', 'Costa', 'Sierra'],
            bizSuffix: ['SL', 'SA', 'Group', ''],
            domPrefixes: ['iberiatech', 'solcloud', 'retirodigital', 'castillalabs', 'costaworks', 'sierramedia', 'valencianet', 'nortelogic']
        },
        IT: {
            code: 'IT', name: 'Italy', dial: '39', regionLabel: 'Province',
            namePool: 'it', phoneLen: 10,
            aliases: ['ITA', 'Italy', 'Italia', 'Италия'],
            bizSeeds: ['Milano', 'Roma', 'Tevere', 'Navigli', 'Brera', 'Adriatico', 'Alpi', 'Toscana', 'Veneto', 'Lombardia'],
            bizSuffix: ['Srl', 'SpA', 'Group', ''],
            domPrefixes: ['breradigital', 'naviglilabs', 'teverecloud', 'alpitech', 'toscanaworks', 'venetohub', 'adriaticonet', 'lombardialogic']
        },
        NL: {
            code: 'NL', name: 'Netherlands', dial: '31', regionLabel: 'Province',
            namePool: 'nl', phoneLen: 9,
            aliases: ['NLD', 'NED', 'Netherlands', 'Holland', 'Нидерланды', 'Голландия'],
            bizSeeds: ['Amstel', 'Rijn', 'Maas', 'Polder', 'Delta', 'Canal', 'Holland', 'Oranje', 'Noord', 'Zuid'],
            bizSuffix: ['BV', 'NV', 'Group', ''],
            domPrefixes: ['amstelcloud', 'poldertech', 'deltalabs', 'rijnworks', 'maasdigital', 'canalhub', 'noordlogic', 'zuiddigital']
        },
        PL: {
            code: 'PL', name: 'Poland', dial: '48', regionLabel: 'Region',
            namePool: 'pl', phoneLen: 9,
            aliases: ['POL', 'Poland', 'Polska', 'Польша'],
            bizSeeds: ['Vistula', 'Wawel', 'Baltic', 'Odra', 'Mazovia', 'Silesia', 'Tatry', 'Warsaw', 'Krakow', 'Pomerania'],
            bizSuffix: ['Sp z o o', 'SA', 'Group', ''],
            domPrefixes: ['vistulatech', 'wawelcloud', 'balticworks', 'odralabs', 'mazoviahub', 'silesiadigital', 'tatrylogic', 'pomeranianet']
        },
        CH: {
            code: 'CH', name: 'Switzerland', dial: '41', regionLabel: 'Canton',
            namePool: 'de', phoneLen: 9,
            aliases: ['CHE', 'SUI', 'Switzerland', 'Schweiz', 'Швейцария'],
            bizSeeds: ['Alpine', 'Helvetia', 'Limmat', 'Leman', 'Rhone', 'Matterhorn', 'Bernese', 'Basel', 'Aare', 'Zug'],
            bizSuffix: ['AG', 'GmbH', 'SA', ''],
            domPrefixes: ['alpinevault', 'helvetiacloud', 'limmatlabs', 'lemanworks', 'aaretech', 'zugdigital', 'baselhub', 'bernesenet']
        },
        SE: {
            code: 'SE', name: 'Sweden', dial: '46', regionLabel: 'Region',
            namePool: 'nordic', phoneLen: 9,
            aliases: ['SWE', 'Sweden', 'Sverige', 'Швеция'],
            bizSeeds: ['Nordic', 'Svea', 'Malar', 'Baltic', 'Krona', 'Aurora', 'Fjord', 'Uppland', 'Skane', 'Vasa'],
            bizSuffix: ['AB', 'Group', ''],
            domPrefixes: ['nordicworks', 'sveacloud', 'vasalabs', 'malarhub', 'kronatech', 'auroradigital', 'skanelogic', 'upplandnet']
        },
        NO: {
            code: 'NO', name: 'Norway', dial: '47', regionLabel: 'Region',
            namePool: 'nordic', phoneLen: 8,
            aliases: ['NOR', 'Norway', 'Norge', 'Норвегия'],
            bizSeeds: ['Fjord', 'Oslo', 'Bergen', 'Norse', 'Nord', 'Boreal', 'Skagen', 'Troms', 'Viken', 'Rogaland'],
            bizSuffix: ['AS', 'ASA', ''],
            domPrefixes: ['fjordcloud', 'norseworks', 'vikentech', 'skagenlabs', 'bergenhub', 'oslodigital', 'boreallogic', 'rogalandnet']
        },
        DK: {
            code: 'DK', name: 'Denmark', dial: '45', regionLabel: 'Region',
            namePool: 'nordic', phoneLen: 8,
            aliases: ['DNK', 'DEN', 'Denmark', 'Danmark', 'Дания'],
            bizSeeds: ['Oresund', 'Danube', 'Jutland', 'Zealand', 'Nordhavn', 'Fyn', 'Aarhus', 'Kattegat'],
            bizSuffix: ['ApS', 'AS', ''],
            domPrefixes: ['oresundtech', 'nordhavncloud', 'jutlandworks', 'zealandlabs', 'kattegathub', 'fynlogic', 'aarhusdigital', 'danenet']
        },
        FI: {
            code: 'FI', name: 'Finland', dial: '358', regionLabel: 'Region',
            namePool: 'nordic', phoneLen: 9,
            aliases: ['FIN', 'Finland', 'Suomi', 'Финляндия'],
            bizSeeds: ['Suomi', 'Sisu', 'Kaleva', 'Espoo', 'Tammer', 'Aura', 'Saimaa', 'Bothnia'],
            bizSuffix: ['Oy', 'Oyj', ''],
            domPrefixes: ['sisucloud', 'kalevatech', 'espoodigital', 'tammerlabs', 'auraworks', 'saimaahub', 'bothnianet', 'suomilogic']
        },
        IE: {
            code: 'IE', name: 'Ireland', dial: '353', regionLabel: 'County',
            namePool: 'en_gb', phoneLen: 9,
            aliases: ['IRL', 'Ireland', 'Eire', 'Ирландия'],
            bizSeeds: ['Liffey', 'Emerald', 'Celtic', 'Shannon', 'Galway', 'Leinster', 'Hibernia', 'Munster'],
            bizSuffix: ['Ltd', 'DAC', 'PLC', ''],
            domPrefixes: ['liffeycloud', 'emeraldworks', 'shannonlabs', 'leinstertech', 'celtichub', 'galwaydigital', 'hibernianet', 'munsterlogic']
        },
        PT: {
            code: 'PT', name: 'Portugal', dial: '351', regionLabel: 'District',
            namePool: 'pt', phoneLen: 9,
            aliases: ['PRT', 'POR', 'Portugal', 'Португалия'],
            bizSeeds: ['Tejo', 'Lusitania', 'Douro', 'Atlantico', 'Chiado', 'Algarve', 'Minho', 'Beira'],
            bizSuffix: ['Lda', 'SA', ''],
            domPrefixes: ['tejocloud', 'douroworks', 'chiadotech', 'lusitanialabs', 'minhodigital', 'algarvehub', 'beiralogic', 'atlanticonet']
        },
        BE: {
            code: 'BE', name: 'Belgium', dial: '32', regionLabel: 'Province',
            namePool: 'fr', phoneLen: 9,
            aliases: ['BEL', 'Belgium', 'Бельгия'],
            bizSeeds: ['Flanders', 'Brabant', 'Scheldt', 'Meuse', 'Ardennes', 'Bruges', 'Antwerp', 'Ghent'],
            bizSuffix: ['BV', 'SA', 'NV', ''],
            domPrefixes: ['flanderscloud', 'brabanttech', 'scheldtworks', 'meuselabs', 'ardenneshub', 'ghentdigital', 'antwerplogic', 'brugesnet']
        },
        AT: {
            code: 'AT', name: 'Austria', dial: '43', regionLabel: 'State',
            namePool: 'de', phoneLen: 10,
            aliases: ['AUT', 'Austria', 'Osterreich', 'Австрия'],
            bizSeeds: ['Danube', 'Tyrol', 'Styria', 'Salzach', 'Hofburg', 'Alpine', 'Vindobona', 'Mur'],
            bizSuffix: ['GmbH', 'AG', ''],
            domPrefixes: ['danubecloud', 'tyroltech', 'styriaworks', 'salzachlabs', 'hofburghub', 'vindobonadigital', 'murlogic', 'alpinenet']
        },
        CZ: {
            code: 'CZ', name: 'Czech Republic', dial: '420', regionLabel: 'Region',
            namePool: 'eu_central', phoneLen: 9,
            aliases: ['CZE', 'Czechia', 'Czech Republic', 'Чехия'],
            bizSeeds: ['Bohemia', 'Vltava', 'Moravia', 'Karlin', 'Prague', 'Silesia', 'Sudety', 'Elbe'],
            bizSuffix: ['sro', 'as', ''],
            domPrefixes: ['bohemiacloud', 'vltavatech', 'moraviaworks', 'karlinlabs', 'praguedigital', 'elbehub', 'sudetylogic', 'cznet']
        },
        RO: {
            code: 'RO', name: 'Romania', dial: '40', regionLabel: 'County',
            namePool: 'eu_central', phoneLen: 9,
            aliases: ['ROU', 'ROM', 'Romania', 'Румыния'],
            bizSeeds: ['Carpathian', 'Dacia', 'Danube', 'Transylvania', 'Mures', 'Olt', 'Bega', 'Moldavia'],
            bizSuffix: ['SRL', 'SA', ''],
            domPrefixes: ['carpathiancloud', 'daciatech', 'muresworks', 'begalabs', 'transylvaniahub', 'oltdigital', 'danubenet', 'romanialogic']
        },
        HU: {
            code: 'HU', name: 'Hungary', dial: '36', regionLabel: 'County',
            namePool: 'eu_central', phoneLen: 9,
            aliases: ['HUN', 'Hungary', 'Magyarorszag', 'Венгрия'],
            bizSeeds: ['Buda', 'Pest', 'Tisza', 'Pannonia', 'Balaton', 'Duna', 'Matra', 'Alfold'],
            bizSuffix: ['Kft', 'Zrt', ''],
            domPrefixes: ['budacloud', 'tiszatech', 'pannonworks', 'balatonlabs', 'dunahub', 'matradigital', 'pestlogic', 'alfoldnet']
        },
        TR: {
            code: 'TR', name: 'Turkey', dial: '90', regionLabel: 'Province',
            namePool: 'tr', phoneLen: 10,
            aliases: ['TUR', 'Turkey', 'Turkiye', 'Турция'],
            bizSeeds: ['Bosphorus', 'Anatolia', 'Marmara', 'Galata', 'Aegean', 'Levent', 'Kizilay', 'Kapadokya'],
            bizSuffix: ['AS', 'Ltd', 'Group', ''],
            domPrefixes: ['bosphoruscloud', 'anatoliatech', 'galataworks', 'marmaralabs', 'leventhub', 'aegeandigital', 'kizilaylogic', 'turknet']
        },
        AE: {
            code: 'AE', name: 'United Arab Emirates', dial: '971', regionLabel: 'Emirate',
            namePool: 'mena', phoneLen: 9,
            aliases: ['ARE', 'UAE', 'United Arab Emirates', 'Dubai', 'ОАЭ', 'Дубай'],
            bizSeeds: ['Gulf', 'Oasis', 'Crescent', 'Mirage', 'Marina', 'Falcon', 'Pearl', 'Emirates'],
            bizSuffix: ['LLC', 'FZCO', 'Group', ''],
            domPrefixes: ['gulfcloud', 'oasisworks', 'marinahub', 'falcontech', 'pearldigital', 'crescentlabs', 'emirateslogic', 'dubainet']
        },
        SA: {
            code: 'SA', name: 'Saudi Arabia', dial: '966', regionLabel: 'Region',
            namePool: 'mena', phoneLen: 9,
            aliases: ['SAU', 'KSA', 'Saudi Arabia', 'Саудовская Аравия'],
            bizSeeds: ['Najd', 'Hijaz', 'Diriyah', 'RedSea', 'Riyadh', 'Desert', 'Palm', 'Qiddiya'],
            bizSuffix: ['LLC', 'Co', 'Group', ''],
            domPrefixes: ['najdcloud', 'hijaztech', 'diriyahworks', 'redsealabs', 'riyadhhub', 'palmdigital', 'ksalogic', 'arabianet']
        },
        IL: {
            code: 'IL', name: 'Israel', dial: '972', regionLabel: 'District',
            namePool: 'mena', phoneLen: 9,
            aliases: ['ISR', 'Israel', 'Израиль'],
            bizSeeds: ['Carmel', 'Sharon', 'Negev', 'Yarkon', 'Galilee', 'Rothschild', 'Sarona', 'Jaffa'],
            bizSuffix: ['Ltd', 'Inc', 'Tech', ''],
            domPrefixes: ['carmelcloud', 'yarkontech', 'saronaworks', 'negevlabs', 'galileehub', 'jaffadigital', 'sharonlogic', 'telavivnet']
        },
        SG: {
            code: 'SG', name: 'Singapore', dial: '65', regionLabel: 'District',
            namePool: 'zh_en', phoneLen: 8,
            aliases: ['SGP', 'SIN', 'Singapore', 'Сингапур'],
            bizSeeds: ['Marina', 'Merlion', 'Orchard', 'Raffles', 'Sentosa', 'Straits', 'Tanjong', 'Bugis'],
            bizSuffix: ['Pte Ltd', 'Group', ''],
            domPrefixes: ['rafflescloud', 'straitstech', 'orchardworks', 'tanjonglabs', 'marinahub', 'bugisdigital', 'sentosalogic', 'singanet']
        },
        KR: {
            code: 'KR', name: 'South Korea', dial: '82', regionLabel: 'Province',
            namePool: 'kr', phoneLen: 9,
            aliases: ['KOR', 'Korea', 'South Korea', 'Корея', 'Южная Корея'],
            bizSeeds: ['Han', 'Gangnam', 'Namsan', 'Sejong', 'Haeundae', 'Yeouido', 'Pangyo', 'Baekje'],
            bizSuffix: ['Co Ltd', 'Inc', 'Labs', ''],
            domPrefixes: ['hanrivercloud', 'gangnamtech', 'pangyoworks', 'yeouidolabs', 'namsanhub', 'sejongdigital', 'baekjelogic', 'koreatech']
        },
        HK: {
            code: 'HK', name: 'Hong Kong', dial: '852', regionLabel: 'District',
            namePool: 'zh_en', phoneLen: 8,
            aliases: ['HKG', 'Hong Kong', 'Гонконг'],
            bizSeeds: ['Victoria', 'Kowloon', 'Harbour', 'Peak', 'Central', 'Lantau', 'Causeway', 'Admiralty'],
            bizSuffix: ['Limited', 'Ltd', 'Holdings', ''],
            domPrefixes: ['victoriacloud', 'kowloontech', 'harbourworks', 'peaklabs', 'lantauhub', 'admiraltynet', 'centraldigital', 'hklogic']
        },
        TW: {
            code: 'TW', name: 'Taiwan', dial: '886', regionLabel: 'Region',
            namePool: 'zh_en', phoneLen: 9,
            aliases: ['TWN', 'Taiwan', 'Тайвань'],
            bizSeeds: ['Formosa', 'Taipei', 'Xinyi', 'Tamsui', 'Hsinchu', 'Alishan', 'Taroko', 'Jade'],
            bizSuffix: ['Co Ltd', 'Inc', 'Corp', ''],
            domPrefixes: ['formosacloud', 'xinyitech', 'tamsuiworks', 'hsinchulabs', 'jadehub', 'tarokodigital', 'alishanlogic', 'taipeinet']
        },
        IN: {
            code: 'IN', name: 'India', dial: '91', regionLabel: 'State',
            namePool: 'in', phoneLen: 10,
            aliases: ['IND', 'India', 'Индия'],
            bizSeeds: ['Deccan', 'Indus', 'Ganga', 'Sahyadri', 'Vindhya', 'Lotus', 'Banyan', 'Malabar'],
            bizSuffix: ['Pvt Ltd', 'Ltd', 'Tech', ''],
            domPrefixes: ['deccancloud', 'industech', 'banyanworks', 'malabarlabs', 'lotushub', 'sahyadridigital', 'vindhyalogic', 'indianet']
        },
        ID: {
            code: 'ID', name: 'Indonesia', dial: '62', regionLabel: 'Province',
            namePool: 'se_asia', phoneLen: 10,
            aliases: ['IDN', 'Indonesia', 'Индонезия'],
            bizSeeds: ['Nusantara', 'Java', 'Garuda', 'Batavia', 'Archipelago', 'Bali', 'Sunda', 'Merdeka'],
            bizSuffix: ['PT', 'Tbk', 'Group', ''],
            domPrefixes: ['nusantaracloud', 'bataviatech', 'garudaworks', 'sundalabs', 'merdekahub', 'balidigital', 'javalogic', 'indonet']
        },
        TH: {
            code: 'TH', name: 'Thailand', dial: '66', regionLabel: 'Province',
            namePool: 'se_asia', phoneLen: 9,
            aliases: ['THA', 'Thailand', 'Таиланд'],
            bizSeeds: ['Siam', 'ChaoPhraya', 'Sukhumvit', 'Lanna', 'Andaman', 'Silom', 'Asok', 'Thonglor'],
            bizSuffix: ['Co Ltd', 'Group', ''],
            domPrefixes: ['siamcloud', 'lannatech', 'silomworks', 'asoklabs', 'andamanhub', 'sukhumvitnet', 'chaophrayadigital', 'thailogic']
        },
        VN: {
            code: 'VN', name: 'Vietnam', dial: '84', regionLabel: 'Province',
            namePool: 'se_asia', phoneLen: 9,
            aliases: ['VNM', 'Vietnam', 'Вьетнам'],
            bizSeeds: ['Mekong', 'Saigon', 'RedRiver', 'Lotus', 'HaLong', 'ThangLong', 'Danang', 'Dragon'],
            bizSuffix: ['JSC', 'Co Ltd', ''],
            domPrefixes: ['mekongcloud', 'saigontech', 'halongworks', 'thanglonglabs', 'lotushub', 'danangdigital', 'vietlogic', 'dragonnet']
        },
        MY: {
            code: 'MY', name: 'Malaysia', dial: '60', regionLabel: 'State',
            namePool: 'se_asia', phoneLen: 9,
            aliases: ['MYS', 'Malaysia', 'Малайзия'],
            bizSeeds: ['Klang', 'Malacca', 'Penang', 'Borneo', 'Putra', 'Bukit', 'Titiwangsa', 'Straits'],
            bizSuffix: ['Sdn Bhd', 'Bhd', ''],
            domPrefixes: ['klangcloud', 'penangtech', 'borneoworks', 'putralabs', 'malaccahub', 'bukitdigital', 'malaylogic', 'straitsnet']
        },
        NZ: {
            code: 'NZ', name: 'New Zealand', dial: '64', regionLabel: 'Region',
            namePool: 'en_gb', phoneLen: 9,
            aliases: ['NZL', 'New Zealand', 'Новая Зеландия'],
            bizSeeds: ['Kiwi', 'Aotearoa', 'Waitemata', 'Southern', 'Tasman', 'CookStrait', 'Kauri', 'Milford'],
            bizSuffix: ['Ltd', 'Group', ''],
            domPrefixes: ['kauricloud', 'waitematatech', 'milfordworks', 'kiwilabs', 'tasmanhub', 'nzlogic', 'aotearoadigital', 'southernet']
        },
        UZ: {
            code: 'UZ', name: 'Uzbekistan', dial: '998', regionLabel: 'Region',
            namePool: 'uz', phoneLen: 9,
            aliases: ['UZB', 'Uzbekistan', 'Узбекистан', 'Ташкент', 'Tashkent', 'Самарканд'],
            bizSeeds: ['Silkway', 'Tashkent', 'Registan', 'Bukhara', 'Navoi', 'Zarafshan', 'Samarkand', 'Chorsu', 'Turon', 'Amudarya'],
            bizSuffix: ['LLC', 'MCHJ', 'Group', ''],
            domPrefixes: ['silkwaycloud', 'tashkenttech', 'registanworks', 'navoilabs', 'turonhub', 'samarkanddigital', 'bukharalogic', 'chorsunet', 'zarafshantech', 'amudaryacloud']
        },
        KG: {
            code: 'KG', name: 'Kyrgyzstan', dial: '996', regionLabel: 'Region',
            namePool: 'kg', phoneLen: 9,
            aliases: ['KGZ', 'Kyrgyzstan', 'Kirghizia', 'Кыргызстан', 'Киргизия', 'Бишкек', 'Bishkek'],
            bizSeeds: ['AlaToo', 'Issyk', 'Manas', 'TienShan', 'Bishkek', 'Chuy', 'Pamir', 'Sulaiman', 'Naryn', 'Talas'],
            bizSuffix: ['LLC', 'OsOO', 'Group', ''],
            domPrefixes: ['alatoocloud', 'issyktech', 'tienshanworks', 'bishkeklabs', 'manashub', 'chuydigital', 'narynlogic', 'pamirnet', 'talasworks', 'oshcloud']
        },
        KZ: {
            code: 'KZ', name: 'Kazakhstan', dial: '7', regionLabel: 'Region',
            namePool: 'kz', phoneLen: 10,
            aliases: ['KAZ', 'Kazakhstan', 'Казахстан', 'Алматы', 'Астана'],
            bizSeeds: ['Alatau', 'Steppe', 'Eurasia', 'Esil', 'Medeu', 'Caspian', 'Saryarka', 'Turan', 'Koktobe', 'Baiterek'],
            bizSuffix: ['LLP', 'TOO', 'Group', ''],
            domPrefixes: ['alataucloud', 'medeutech', 'esilworks', 'caspianlabs', 'baiterekhub', 'turandigital', 'steppelogic', 'eurasianet']
        },
        UA: {
            code: 'UA', name: 'Ukraine', dial: '380', regionLabel: 'Oblast',
            namePool: 'ua', phoneLen: 9,
            aliases: ['UKR', 'Ukraine', 'Украина', 'Киев', 'Львов'],
            bizSeeds: ['Dnipro', 'Carpathian', 'Kyiv', 'Podil', 'Pechersk', 'Lviv', 'BlackSea', 'Tavria', 'Galicia', 'Volyn'],
            bizSuffix: ['LLC', 'TOV', 'Group', ''],
            domPrefixes: ['dniprocloud', 'podiltech', 'galiciaworks', 'kyivlabs', 'lvivhub', 'tavriadigital', 'pechersklogic', 'uacraftnet']
        },
        GE: {
            code: 'GE', name: 'Georgia', dial: '995', regionLabel: 'Region',
            namePool: 'caucasus', phoneLen: 9,
            aliases: ['GEO', 'Georgia', 'Sakartvelo', 'Грузия', 'Тбилиси'],
            bizSeeds: ['Caucasus', 'Mtkvari', 'Rustaveli', 'Colchis', 'Iberia', 'Kazbegi', 'Batumi', 'Svaneti'],
            bizSuffix: ['LLC', 'Ltd', ''],
            domPrefixes: ['caucasuscloud', 'mtkvaritech', 'rustaveliworks', 'colchislabs', 'kazbegihub', 'tbilisidigital', 'batumilogic', 'svanetinet']
        },
        AM: {
            code: 'AM', name: 'Armenia', dial: '374', regionLabel: 'Province',
            namePool: 'caucasus', phoneLen: 8,
            aliases: ['ARM', 'Armenia', 'Армения', 'Ереван'],
            bizSeeds: ['Ararat', 'Sevan', 'Yerevan', 'Dilijan', 'Shirak', 'Lori', 'Syunik', 'Hrazdan'],
            bizSuffix: ['LLC', 'CJSC', ''],
            domPrefixes: ['araratcloud', 'sevantech', 'yerevanworks', 'dilijanlabs', 'shirakhub', 'hrazdandigital', 'lorilogic', 'armnet']
        },
        AZ: {
            code: 'AZ', name: 'Azerbaijan', dial: '994', regionLabel: 'Region',
            namePool: 'caucasus', phoneLen: 9,
            aliases: ['AZE', 'Azerbaijan', 'Азербайджан', 'Баку'],
            bizSeeds: ['Caspian', 'Baku', 'Absheron', 'Shirvan', 'Gobustan', 'Karabakh', 'Mugan', 'Khazar'],
            bizSuffix: ['LLC', 'MMC', ''],
            domPrefixes: ['caspiancloud', 'absherontech', 'khazarworks', 'shirvanlabs', 'bakuhub', 'gobustandigital', 'muganlogic', 'aznet']
        },
        MD: {
            code: 'MD', name: 'Moldova', dial: '373', regionLabel: 'District',
            namePool: 'caucasus', phoneLen: 8,
            aliases: ['MDA', 'Moldova', 'Молдова', 'Кишинев'],
            bizSeeds: ['Nistru', 'Codru', 'Prut', 'Chisinau', 'Orhei', 'Bugeac', 'Dacia', 'Soroca'],
            bizSuffix: ['SRL', 'SA', ''],
            domPrefixes: ['nistrucloud', 'codrutech', 'prutworks', 'orheilabs', 'chisinaulab', 'bugeachub', 'moldovalogic', 'sorocanet']
        },
        BR: {
            code: 'BR', name: 'Brazil', dial: '55', regionLabel: 'State',
            namePool: 'pt', phoneLen: 10,
            aliases: ['BRA', 'Brazil', 'Brasil', 'Бразилия'],
            bizSeeds: ['Paulista', 'Atlantico', 'Carioca', 'Amazonas', 'Ipanema', 'Cerrado', 'Sul', 'Horizonte'],
            bizSuffix: ['Ltda', 'SA', ''],
            domPrefixes: ['paulistacloud', 'cariocatech', 'ipanemaworks', 'cerradolabs', 'horizontehub', 'brdigital', 'sullogic', 'atlanticobr']
        },
        MX: {
            code: 'MX', name: 'Mexico', dial: '52', regionLabel: 'State',
            namePool: 'es', phoneLen: 10,
            aliases: ['MEX', 'Mexico', 'Мексика'],
            bizSeeds: ['Azteca', 'Reforma', 'Polanco', 'Sierra', 'Maya', 'Jalisco', 'Norte', 'Valle'],
            bizSuffix: ['SA de CV', 'S de RL', ''],
            domPrefixes: ['reformacloud', 'polancotech', 'aztecaworks', 'jaliscohub', 'sierralabs', 'valledigital', 'mayalogic', 'mxnet']
        },
        AR: {
            code: 'AR', name: 'Argentina', dial: '54', regionLabel: 'Province',
            namePool: 'es', phoneLen: 10,
            aliases: ['ARG', 'Argentina', 'Аргентина'],
            bizSeeds: ['Plata', 'Pampa', 'Andes', 'Patagonia', 'Palermo', 'Belgrano', 'Austral', 'Sur'],
            bizSuffix: ['SRL', 'SA', ''],
            domPrefixes: ['platacloud', 'palermotech', 'pampaworks', 'andeslabs', 'australhub', 'belgranodigital', 'patagonialogic', 'arnet']
        },
        CL: {
            code: 'CL', name: 'Chile', dial: '56', regionLabel: 'Region',
            namePool: 'es', phoneLen: 9,
            aliases: ['CHL', 'Chile', 'Чили'],
            bizSeeds: ['Andina', 'Pacifico', 'Mapocho', 'Valpo', 'Atacama', 'Austral', 'Cordillera', 'Providencia'],
            bizSuffix: ['SpA', 'Ltda', ''],
            domPrefixes: ['andinacloud', 'mapochotech', 'valpoworks', 'atacamalabs', 'providenciahub', 'cordilleradigital', 'pacificologic', 'clnet']
        },
        CO: {
            code: 'CO', name: 'Colombia', dial: '57', regionLabel: 'Department',
            namePool: 'es', phoneLen: 10,
            aliases: ['COL', 'Colombia', 'Колумбия'],
            bizSeeds: ['Andes', 'Bogota', 'Antioquia', 'Caribe', 'Cauca', 'Chapinero', 'ElDorado', 'Sabana'],
            bizSuffix: ['SAS', 'Ltda', ''],
            domPrefixes: ['sabanaCloud'.toLowerCase(), 'chapinerotech', 'antioquiaworks', 'caribelabs', 'eldoradohub', 'caucaDigital'.toLowerCase(), 'andeslogic', 'colnet']
        },
        ZA: {
            code: 'ZA', name: 'South Africa', dial: '27', regionLabel: 'Province',
            namePool: 'en_gb', phoneLen: 9,
            aliases: ['ZAF', 'South Africa', 'ЮАР'],
            bizSeeds: ['Cape', 'Highveld', 'Sandton', 'TableBay', 'Kalahari', 'Karoo', 'Natal', 'Protea'],
            bizSuffix: ['Pty Ltd', 'Ltd', ''],
            domPrefixes: ['sandtoncloud', 'tablebaytech', 'highveldworks', 'karoolabs', 'proteahub', 'nataldigital', 'capelogic', 'zanet']
        }
    };

    return {
        NAME_POOLS,
        COMMON_BIZ_SECOND,
        DOM_SUFFIXES,
        COUNTRY_META
    };
});
