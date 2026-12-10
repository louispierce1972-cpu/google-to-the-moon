/* ═══════════════════════════════════════════════════════════════════
 * DOMAIN ADDRESS POOLS (Part 2: Europe, UK, Turkey & CIS incl. UZ, KG, KZ, UA)
 * Verified Google Maps streets, matching cities, regions, postal codes & area codes.
 * Pure data module (no DOM).
 * ═══════════════════════════════════════════════════════════════════ */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.DomainDataPart2 = factory();
})(typeof window !== 'undefined' ? window : globalThis, function () {
    'use strict';

    const SUITE_EU = ['Office 204', 'Floor 3', 'Floor 4', 'Suite 12', 'Unit 5', 'Apt 8', 'Block B, 2F'];
    const SUITE_CIS = ['Office 204', 'Office 312', 'Floor 3', 'Floor 5', 'Block A, 2F', 'Suite 14', 'Apt 18'];

    const DATA = {
        GB: {
            line2Pool: ['Floor 2', 'Floor 4', 'Suite 301', 'Suite 512', 'Unit 8', 'Office 14'],
            addresses: [
                { street: '400 Oxford Street', city: 'London', region: 'Greater London', postal: 'W1A 1AB', area: '20' },
                { street: '87-135 Brompton Road', city: 'London', region: 'Greater London', postal: 'SW1X 7XL', area: '20' },
                { street: '200 Piccadilly', city: 'London', region: 'Greater London', postal: 'W1J 9HU', area: '20' },
                { street: '6 Pancras Square', city: 'London', region: 'Greater London', postal: 'N1C 4AG', area: '20' },
                { street: '1-13 St Giles High Street', city: 'London', region: 'Greater London', postal: 'WC2H 8AG', area: '20' },
                { street: '123 Buckingham Palace Road', city: 'London', region: 'Greater London', postal: 'SW1W 9SR', area: '20' },
                { street: '22 Bishopsgate', city: 'London', region: 'Greater London', postal: 'EC2N 4BQ', area: '20' },
                { street: '1 Canada Square, Canary Wharf', city: 'London', region: 'Greater London', postal: 'E14 5AB', area: '20' },
                { street: '100 Liverpool Street', city: 'London', region: 'Greater London', postal: 'EC2M 2RH', area: '20' },
                { street: '30 St Mary Axe', city: 'London', region: 'Greater London', postal: 'EC3A 8BF', area: '20' },
                { street: '1 Peter Street', city: 'Manchester', region: 'Greater Manchester', postal: 'M2 5QR', area: '161' },
                { street: '2 St Peter\'s Square', city: 'Manchester', region: 'Greater Manchester', postal: 'M2 3AA', area: '161' },
                { street: '103 Colmore Row', city: 'Birmingham', region: 'West Midlands', postal: 'B3 3AG', area: '121' },
                { street: '1 Centenary Square', city: 'Birmingham', region: 'West Midlands', postal: 'B1 1HQ', area: '121' },
                { street: '10 George Street', city: 'Edinburgh', region: 'Scotland', postal: 'EH2 2PF', area: '131' },
                { street: '145 Morrison Street', city: 'Edinburgh', region: 'Scotland', postal: 'EH3 8AZ', area: '131' },
                { street: '14 Wellington Place', city: 'Leeds', region: 'West Yorkshire', postal: 'LS1 4AP', area: '113' },
                { street: '100 Victoria Street', city: 'Bristol', region: 'Bristol', postal: 'BS1 6HZ', area: '117' },
                { street: '177 Bothwell Street', city: 'Glasgow', region: 'Scotland', postal: 'G2 7ER', area: '141' }
            ]
        },
        DE: {
            line2Pool: ['Etage 3', 'Etage 5', 'Buero 204', 'Aufgang B', 'Haus 2', 'Suite 14'],
            addresses: [
                { street: 'Tauentzienstrasse 21-24', city: 'Berlin', region: 'Berlin', postal: '10789', area: '30' },
                { street: 'Tucholskystrasse 2', city: 'Berlin', region: 'Berlin', postal: '10117', area: '30' },
                { street: 'Friedrichstrasse 148', city: 'Berlin', region: 'Berlin', postal: '10117', area: '30' },
                { street: 'Unter den Linden 21', city: 'Berlin', region: 'Berlin', postal: '10117', area: '30' },
                { street: 'Potsdamer Platz 10', city: 'Berlin', region: 'Berlin', postal: '10785', area: '30' },
                { street: 'Erika-Mann-Strasse 33', city: 'Munich', region: 'Bavaria', postal: '80636', area: '89' },
                { street: 'Maximilianstrasse 35', city: 'Munich', region: 'Bavaria', postal: '80539', area: '89' },
                { street: 'ABC-Strasse 19', city: 'Hamburg', region: 'Hamburg', postal: '20354', area: '40' },
                { street: 'Am Sandtorkai 77', city: 'Hamburg', region: 'Hamburg', postal: '20457', area: '40' },
                { street: 'Taunusanlage 8', city: 'Frankfurt am Main', region: 'Hesse', postal: '60329', area: '69' },
                { street: 'Neue Mainzer Strasse 52', city: 'Frankfurt am Main', region: 'Hesse', postal: '60311', area: '69' },
                { street: 'Mediapark 8', city: 'Cologne', region: 'North Rhine-Westphalia', postal: '50670', area: '221' },
                { street: 'Konigsallee 60F', city: 'Dusseldorf', region: 'North Rhine-Westphalia', postal: '40212', area: '211' },
                { street: 'Konigstrasse 27', city: 'Stuttgart', region: 'Baden-Wurttemberg', postal: '70173', area: '711' },
                { street: 'Augustusplatz 9', city: 'Leipzig', region: 'Saxony', postal: '04109', area: '341' }
            ]
        },
        FR: {
            line2Pool: ['Etage 3', 'Etage 5', 'Bureau 204', 'Batiment B', 'Porte 12'],
            addresses: [
                { street: '40 Boulevard Haussmann', city: 'Paris', region: 'Ile-de-France', postal: '75009', area: '1' },
                { street: '8 Rue de Londres', city: 'Paris', region: 'Ile-de-France', postal: '75009', area: '1' },
                { street: '16 Boulevard des Italiens', city: 'Paris', region: 'Ile-de-France', postal: '75009', area: '1' },
                { street: '52 Avenue des Champs-Elysees', city: 'Paris', region: 'Ile-de-France', postal: '75008', area: '1' },
                { street: '128 Rue du Faubourg Saint-Honore', city: 'Paris', region: 'Ile-de-France', postal: '75008', area: '1' },
                { street: '40 Rue du Louvre', city: 'Paris', region: 'Ile-de-France', postal: '75001', area: '1' },
                { street: '18 Place Bellecour', city: 'Lyon', region: 'Auvergne-Rhone-Alpes', postal: '69002', area: '4' },
                { street: '129 Rue Servient', city: 'Lyon', region: 'Auvergne-Rhone-Alpes', postal: '69003', area: '4' },
                { street: '10 Place de la Joliette', city: 'Marseille', region: 'Provence-Alpes-Cote d\'Azur', postal: '13002', area: '4' },
                { street: '44 Rue de la Republique', city: 'Marseille', region: 'Provence-Alpes-Cote d\'Azur', postal: '13002', area: '4' },
                { street: '25 Rue d\'Alsace-Lorraine', city: 'Toulouse', region: 'Occitanie', postal: '31000', area: '5' },
                { street: '37 Promenade des Anglais', city: 'Nice', region: 'Provence-Alpes-Cote d\'Azur', postal: '06000', area: '4' },
                { street: '14 Cours de l\'Intendance', city: 'Bordeaux', region: 'Nouvelle-Aquitaine', postal: '33000', area: '5' },
                { street: '58 Rue Nationale', city: 'Lille', region: 'Hauts-de-France', postal: '59800', area: '3' },
                { street: '15 Place Kleber', city: 'Strasbourg', region: 'Grand Est', postal: '67000', area: '3' }
            ]
        },
        ES: {
            line2Pool: ['Planta 3', 'Planta 6', 'Oficina 402', 'Puerta B', 'Local 11'],
            addresses: [
                { street: 'Plaza de Pablo Ruiz Picasso 1', city: 'Madrid', region: 'Madrid', postal: '28020', area: '91' },
                { street: 'Paseo de la Castellana 89', city: 'Madrid', region: 'Madrid', postal: '28046', area: '91' },
                { street: 'Calle Gran Via 32', city: 'Madrid', region: 'Madrid', postal: '28013', area: '91' },
                { street: 'Calle de Velazquez 53', city: 'Madrid', region: 'Madrid', postal: '28001', area: '91' },
                { street: 'Av. Diagonal 477', city: 'Barcelona', region: 'Barcelona', postal: '08036', area: '93' },
                { street: 'Passeig de Gracia 55', city: 'Barcelona', region: 'Barcelona', postal: '08007', area: '93' },
                { street: 'Calle de Pallars 193', city: 'Barcelona', region: 'Barcelona', postal: '08005', area: '93' },
                { street: 'Calle Colon 48', city: 'Valencia', region: 'Valencia', postal: '46004', area: '96' },
                { street: 'Av. de la Constitucion 24', city: 'Seville', region: 'Seville', postal: '41004', area: '95' },
                { street: 'Gran Via de Don Diego Lopez de Haro 45', city: 'Bilbao', region: 'Biscay', postal: '48011', area: '94' },
                { street: 'Calle Marques de Larios 10', city: 'Malaga', region: 'Malaga', postal: '29005', area: '95' },
                { street: 'Paseo de la Independencia 21', city: 'Zaragoza', region: 'Zaragoza', postal: '50001', area: '976' }
            ]
        },
        IT: {
            line2Pool: ['Piano 3', 'Piano 5', 'Interno 8', 'Scala B, Int 4', 'Ufficio 204'],
            addresses: [
                { street: 'Via Federico Confalonieri 4', city: 'Milan', region: 'Milan', postal: '20124', area: '02' },
                { street: 'Piazza Gae Aulenti 6', city: 'Milan', region: 'Milan', postal: '20124', area: '02' },
                { street: 'Corso Buenos Aires 54', city: 'Milan', region: 'Milan', postal: '20124', area: '02' },
                { street: 'Via del Corso 184', city: 'Rome', region: 'Rome', postal: '00186', area: '06' },
                { street: 'Via Veneto 89', city: 'Rome', region: 'Rome', postal: '00187', area: '06' },
                { street: 'Via Nazionale 188', city: 'Rome', region: 'Rome', postal: '00184', area: '06' },
                { street: 'Via Roma 255', city: 'Turin', region: 'Turin', postal: '10123', area: '011' },
                { street: 'Via dei Calzaiuoli 73', city: 'Florence', region: 'Florence', postal: '50122', area: '055' },
                { street: 'Via dell\'Indipendenza 67', city: 'Bologna', region: 'Bologna', postal: '40121', area: '051' },
                { street: 'Via Toledo 256', city: 'Naples', region: 'Naples', postal: '80132', area: '081' },
                { street: 'Corso Porta Nuova 22', city: 'Verona', region: 'Verona', postal: '37122', area: '045' },
                { street: 'Via XX Settembre 36', city: 'Genoa', region: 'Genoa', postal: '16121', area: '010' }
            ]
        },
        NL: {
            line2Pool: ['Verdieping 3', 'Verdieping 6', 'Unit 204', 'Kamer 410', 'Suite 12'],
            addresses: [
                { street: 'Claude Debussylaan 34', city: 'Amsterdam', region: 'North Holland', postal: '1082 MD', area: '20' },
                { street: 'Gustav Mahlerplein 2', city: 'Amsterdam', region: 'North Holland', postal: '1082 MA', area: '20' },
                { street: 'Herengracht 420', city: 'Amsterdam', region: 'North Holland', postal: '1017 BZ', area: '20' },
                { street: 'Keizersgracht 520', city: 'Amsterdam', region: 'North Holland', postal: '1017 EK', area: '20' },
                { street: 'Weena 290', city: 'Rotterdam', region: 'South Holland', postal: '3012 NJ', area: '10' },
                { street: 'Coolsingel 104', city: 'Rotterdam', region: 'South Holland', postal: '3011 AG', area: '10' },
                { street: 'Vredenburg 40', city: 'Utrecht', region: 'Utrecht', postal: '3511 BD', area: '30' },
                { street: 'Lange Voorhout 58', city: 'The Hague', region: 'South Holland', postal: '2514 EG', area: '70' },
                { street: 'Stationsplein 4', city: 'Eindhoven', region: 'North Brabant', postal: '5611 AC', area: '40' },
                { street: 'Herestraat 75', city: 'Groningen', region: 'Groningen', postal: '9711 LC', area: '50' },
                { street: 'Markt 45', city: 'Maastricht', region: 'Limburg', postal: '6211 CJ', area: '43' },
                { street: 'Velperweg 26', city: 'Arnhem', region: 'Gelderland', postal: '6824 BJ', area: '26' }
            ]
        },
        PL: {
            line2Pool: ['Pietro 3', 'Pietro 5', 'Lokal 14', 'Biuro 302', 'Klatka B'],
            addresses: [
                { street: 'ul. Emilii Plater 53', city: 'Warsaw', region: 'Masovian', postal: '00-113', area: '22' },
                { street: 'Rondo Daszynskiego 2B', city: 'Warsaw', region: 'Masovian', postal: '00-843', area: '22' },
                { street: 'Aleje Jerozolimskie 65/79', city: 'Warsaw', region: 'Masovian', postal: '00-697', area: '22' },
                { street: 'ul. Marszalkowska 126/134', city: 'Warsaw', region: 'Masovian', postal: '00-008', area: '22' },
                { street: 'Rynek Glowny 29', city: 'Krakow', region: 'Lesser Poland', postal: '31-010', area: '12' },
                { street: 'ul. Lubicz 23A', city: 'Krakow', region: 'Lesser Poland', postal: '31-503', area: '12' },
                { street: 'ul. Bema 2', city: 'Wroclaw', region: 'Lower Silesian', postal: '50-265', area: '71' },
                { street: 'pl. Grunwaldzki 23', city: 'Wroclaw', region: 'Lower Silesian', postal: '50-365', area: '71' },
                { street: 'Aleja Grunwaldzka 472', city: 'Gdansk', region: 'Pomeranian', postal: '80-309', area: '58' },
                { street: 'ul. Polwiejska 42', city: 'Poznan', region: 'Greater Poland', postal: '61-888', area: '61' },
                { street: 'ul. Piotrkowska 157', city: 'Lodz', region: 'Lodz', postal: '90-440', area: '42' },
                { street: 'ul. Chorzowska 6', city: 'Katowice', region: 'Silesian', postal: '40-101', area: '32' }
            ]
        },
        CH: {
            line2Pool: ['3. OG', '4. OG', 'Buro 204', 'Suite 15', 'Etage 2'],
            addresses: [
                { street: 'Brandschenkestrasse 110', city: 'Zurich', region: 'Zurich', postal: '8002', area: '44' },
                { street: 'Bahnhofstrasse 64', city: 'Zurich', region: 'Zurich', postal: '8001', area: '44' },
                { street: 'Europaallee 36', city: 'Zurich', region: 'Zurich', postal: '8004', area: '44' },
                { street: 'Rue du Rhone 42', city: 'Geneva', region: 'Geneva', postal: '1204', area: '22' },
                { street: 'Avenue Giuseppe-Motta 41', city: 'Geneva', region: 'Geneva', postal: '1202', area: '22' },
                { street: 'Aeschenvorstadt 48', city: 'Basel', region: 'Basel-Stadt', postal: '4051', area: '61' },
                { street: 'Freie Strasse 68', city: 'Basel', region: 'Basel-Stadt', postal: '4001', area: '61' },
                { street: 'Bundesplatz 4', city: 'Bern', region: 'Bern', postal: '3011', area: '31' },
                { street: 'Place Saint-Francois 12', city: 'Lausanne', region: 'Vaud', postal: '1003', area: '21' },
                { street: 'Baarerstrasse 75', city: 'Zug', region: 'Zug', postal: '6300', area: '41' },
                { street: 'Pilatusstrasse 38', city: 'Lucerne', region: 'Lucerne', postal: '6003', area: '41' },
                { street: 'Via Nassa 21', city: 'Lugano', region: 'Ticino', postal: '6900', area: '91' }
            ]
        },
        SE: {
            line2Pool: ['Van 3', 'Van 5', 'Kontor 204', 'Trappa B', 'Lgh 1204'],
            addresses: [
                { street: 'Kungsbron 2', city: 'Stockholm', region: 'Stockholm', postal: '111 22', area: '8' },
                { street: 'Kungsgatan 44', city: 'Stockholm', region: 'Stockholm', postal: '111 35', area: '8' },
                { street: 'Vasagatan 16', city: 'Stockholm', region: 'Stockholm', postal: '111 20', area: '8' },
                { street: 'Sveavagen 59', city: 'Stockholm', region: 'Stockholm', postal: '113 59', area: '8' },
                { street: 'Kungsportsavenyen 21', city: 'Gothenburg', region: 'Vastra Gotaland', postal: '411 36', area: '31' },
                { street: 'Ostra Hamngatan 16', city: 'Gothenburg', region: 'Vastra Gotaland', postal: '411 09', area: '31' },
                { street: 'Sodra Forstadsgatan 36', city: 'Malmo', region: 'Skane', postal: '211 43', area: '40' },
                { street: 'Stortorget 9', city: 'Malmo', region: 'Skane', postal: '211 22', area: '40' },
                { street: 'Dragarbrunnsgatan 39', city: 'Uppsala', region: 'Uppsala', postal: '753 20', area: '18' },
                { street: 'Storgatan 28', city: 'Linkoping', region: 'Ostergotland', postal: '582 23', area: '13' },
                { street: 'Drottninggatan 19', city: 'Orebro', region: 'Orebro', postal: '702 10', area: '19' },
                { street: 'Storgatan 45', city: 'Umea', region: 'Vasterbotten', postal: '903 26', area: '90' }
            ]
        },
        NO: {
            line2Pool: ['3. etasje', '5. etasje', 'Kontor 204', 'Suite 12', 'H0302'],
            addresses: [
                { street: 'Aker Brygge 14', city: 'Oslo', region: 'Oslo', postal: '0250', area: '22' },
                { street: 'Karl Johans gate 37', city: 'Oslo', region: 'Oslo', postal: '0162', area: '22' },
                { street: 'Dronning Eufemias gate 16', city: 'Oslo', region: 'Oslo', postal: '0191', area: '22' },
                { street: 'Bryggen 19', city: 'Bergen', region: 'Vestland', postal: '5003', area: '55' },
                { street: 'Torgallmenningen 8', city: 'Bergen', region: 'Vestland', postal: '5014', area: '55' },
                { street: 'Munkegata 26', city: 'Trondheim', region: 'Trondelag', postal: '7011', area: '73' },
                { street: 'Olav Tryggvasons gate 30', city: 'Trondheim', region: 'Trondelag', postal: '7011', area: '73' },
                { street: 'Domkirkeplassen 3', city: 'Stavanger', region: 'Rogaland', postal: '4006', area: '51' },
                { street: 'Storgata 70', city: 'Tromso', region: 'Troms', postal: '9008', area: '77' },
                { street: 'Markens gate 22', city: 'Kristiansand', region: 'Agder', postal: '4611', area: '38' },
                { street: 'Bragernes Torg 6', city: 'Drammen', region: 'Buskerud', postal: '3017', area: '32' },
                { street: 'Storgata 45', city: 'Lillehammer', region: 'Innlandet', postal: '2609', area: '61' }
            ]
        },
        DK: {
            line2Pool: ['3. sal', '4. sal', 'Kontor 12', 'Suite 204', '2. th'],
            addresses: [
                { street: 'Sankt Petri Passage 5', city: 'Copenhagen', region: 'Capital Region', postal: '1165', area: '33' },
                { street: 'Bredgade 45', city: 'Copenhagen', region: 'Capital Region', postal: '1260', area: '33' },
                { street: 'Vesterbrogade 14', city: 'Copenhagen', region: 'Capital Region', postal: '1620', area: '33' },
                { street: 'Kalvebod Brygge 39', city: 'Copenhagen', region: 'Capital Region', postal: '1560', area: '33' },
                { street: 'Sondergade 44', city: 'Aarhus', region: 'Central Denmark', postal: '8000', area: '86' },
                { street: 'Banegardspladsen 10', city: 'Aarhus', region: 'Central Denmark', postal: '8000', area: '86' },
                { street: 'Vestergade 65', city: 'Odense', region: 'Southern Denmark', postal: '5000', area: '66' },
                { street: 'Kongensgade 31', city: 'Odense', region: 'Southern Denmark', postal: '5000', area: '66' },
                { street: 'Bispensgade 16', city: 'Aalborg', region: 'North Denmark', postal: '9000', area: '98' },
                { street: 'Kongensgade 48', city: 'Esbjerg', region: 'Southern Denmark', postal: '6700', area: '75' },
                { street: 'Algade 35', city: 'Roskilde', region: 'Zealand', postal: '4000', area: '46' },
                { street: 'Sondergade 18', city: 'Vejle', region: 'Southern Denmark', postal: '7100', area: '75' }
            ]
        },
        FI: {
            line2Pool: ['3. krs', '5. krs', 'Toimisto 204', 'B-rappu', 'Huoneisto 12'],
            addresses: [
                { street: 'Mannerheimintie 20', city: 'Helsinki', region: 'Uusimaa', postal: '00100', area: '9' },
                { street: 'Aleksanterinkatu 15', city: 'Helsinki', region: 'Uusimaa', postal: '00100', area: '9' },
                { street: 'Pohjoisesplanadi 33', city: 'Helsinki', region: 'Uusimaa', postal: '00100', area: '9' },
                { street: 'Keilaranta 1', city: 'Espoo', region: 'Uusimaa', postal: '02150', area: '9' },
                { street: 'Hameenkatu 18', city: 'Tampere', region: 'Pirkanmaa', postal: '33200', area: '3' },
                { street: 'Yliopistonkatu 22', city: 'Turku', region: 'Southwest Finland', postal: '20100', area: '2' },
                { street: 'Aurakatu 12', city: 'Turku', region: 'Southwest Finland', postal: '20100', area: '2' },
                { street: 'Kirkkokatu 17', city: 'Oulu', region: 'North Ostrobothnia', postal: '90100', area: '8' },
                { street: 'Kauppakatu 31', city: 'Jyvaskyla', region: 'Central Finland', postal: '40100', area: '14' },
                { street: 'Aleksanterinkatu 11', city: 'Lahti', region: 'Paijat-Hame', postal: '15110', area: '3' },
                { street: 'Kauppakatu 45', city: 'Kuopio', region: 'North Savo', postal: '70110', area: '17' },
                { street: 'Koskikatu 25', city: 'Rovaniemi', region: 'Lapland', postal: '96200', area: '16' }
            ]
        },
        IE: {
            line2Pool: ['Floor 2', 'Floor 4', 'Suite 301', 'Unit 12', 'Office 205'],
            addresses: [
                { street: 'Barrow Street, Grand Canal Dock', city: 'Dublin 4', region: 'Dublin', postal: 'D04 V4X7', area: '1' },
                { street: '100 St Stephen\'s Green', city: 'Dublin 2', region: 'Dublin', postal: 'D02 EP79', area: '1' },
                { street: '45 O\'Connell Street Upper', city: 'Dublin 1', region: 'Dublin', postal: 'D01 W308', area: '1' },
                { street: '28 Grafton Street', city: 'Dublin 2', region: 'Dublin', postal: 'D02 P281', area: '1' },
                { street: '1 Georges Quay Plaza', city: 'Dublin 2', region: 'Dublin', postal: 'D02 E440', area: '1' },
                { street: '60 St Patrick\'s Street', city: 'Cork', region: 'Cork', postal: 'T12 K270', area: '21' },
                { street: '15 South Mall', city: 'Cork', region: 'Cork', postal: 'T12 R229', area: '21' },
                { street: '18 Eyre Square', city: 'Galway', region: 'Galway', postal: 'H91 K883', area: '91' },
                { street: '108 O\'Connell Street', city: 'Limerick', region: 'Limerick', postal: 'V94 P221', area: '61' },
                { street: '24 John Roberts Square', city: 'Waterford', region: 'Waterford', postal: 'X91 X661', area: '51' },
                { street: '72 High Street', city: 'Kilkenny', region: 'Kilkenny', postal: 'R95 E094', area: '56' },
                { street: '32 O\'Connell Street', city: 'Sligo', region: 'Sligo', postal: 'F91 R253', area: '71' }
            ]
        },
        PT: {
            line2Pool: ['3. Andar', '5. Andar', 'Escritorio 204', 'Fraccao B', 'Sala 12'],
            addresses: [
                { street: 'Av. da Liberdade 110', city: 'Lisbon', region: 'Lisbon', postal: '1269-046', area: '21' },
                { street: 'Rua Garrett 84', city: 'Lisbon', region: 'Lisbon', postal: '1200-204', area: '21' },
                { street: 'Av. Dom Joao II 35', city: 'Lisbon', region: 'Lisbon', postal: '1990-083', area: '21' },
                { street: 'Av. dos Aliados 107', city: 'Porto', region: 'Porto', postal: '4000-066', area: '22' },
                { street: 'Rua de Santa Catarina 112', city: 'Porto', region: 'Porto', postal: '4000-442', area: '22' },
                { street: 'Av. da Boavista 1203', city: 'Porto', region: 'Porto', postal: '4100-130', area: '22' },
                { street: 'Av. Central 33', city: 'Braga', region: 'Braga', postal: '4710-228', area: '253' },
                { street: 'Rua Ferreira Borges 55', city: 'Coimbra', region: 'Coimbra', postal: '3000-180', area: '239' },
                { street: 'Av. da Republica 14', city: 'Faro', region: 'Faro', postal: '8000-079', area: '289' },
                { street: 'Av. Arriaga 42', city: 'Funchal', region: 'Madeira', postal: '9000-064', area: '291' },
                { street: 'Av. Dr. Lourenco Peixinho 90', city: 'Aveiro', region: 'Aveiro', postal: '3800-161', area: '234' },
                { street: 'Praca do Giraldo 25', city: 'Evora', region: 'Evora', postal: '7000-508', area: '266' }
            ]
        },
        BE: {
            line2Pool: ['Etage 3', 'Bureau 204', 'Bte 12', 'Verdieping 4', 'Bus 6'],
            addresses: [
                { street: 'Chaussee d\'Etterbeek 180', city: 'Brussels', region: 'Brussels', postal: '1040', area: '2' },
                { street: 'Avenue Louise 149', city: 'Brussels', region: 'Brussels', postal: '1050', area: '2' },
                { street: 'Rue de la Loi 155', city: 'Brussels', region: 'Brussels', postal: '1040', area: '2' },
                { street: 'Meir 78', city: 'Antwerp', region: 'Antwerp', postal: '2000', area: '3' },
                { street: 'De Keyserlei 58', city: 'Antwerp', region: 'Antwerp', postal: '2018', area: '3' },
                { street: 'Korenmarkt 16', city: 'Ghent', region: 'East Flanders', postal: '9000', area: '9' },
                { street: 'Veldstraat 52', city: 'Ghent', region: 'East Flanders', postal: '9000', area: '9' },
                { street: 'Steenstraat 38', city: 'Bruges', region: 'West Flanders', postal: '8000', area: '50' },
                { street: 'Bondgenotenlaan 116', city: 'Leuven', region: 'Flemish Brabant', postal: '3000', area: '16' },
                { street: 'Place Saint-Lambert 27', city: 'Liege', region: 'Liege', postal: '4000', area: '4' },
                { street: 'Rue de Fer 54', city: 'Namur', region: 'Namur', postal: '5000', area: '81' },
                { street: 'Grand-Place 22', city: 'Mons', region: 'Hainaut', postal: '7000', area: '65' }
            ]
        },
        AT: {
            line2Pool: ['3. Stock', '5. Stock', 'Top 12', 'Buro 204', 'Stiege 2'],
            addresses: [
                { street: 'Graben 19', city: 'Vienna', region: 'Vienna', postal: '1010', area: '1' },
                { street: 'Karntner Strasse 28', city: 'Vienna', region: 'Vienna', postal: '1010', area: '1' },
                { street: 'Mariahilfer Strasse 77', city: 'Vienna', region: 'Vienna', postal: '1060', area: '1' },
                { street: 'Donau-City-Strasse 7', city: 'Vienna', region: 'Vienna', postal: '1220', area: '1' },
                { street: 'Herrengasse 16', city: 'Graz', region: 'Styria', postal: '8010', area: '316' },
                { street: 'Sporgasse 22', city: 'Graz', region: 'Styria', postal: '8010', area: '316' },
                { street: 'Landstrasse 36', city: 'Linz', region: 'Upper Austria', postal: '4020', area: '732' },
                { street: 'Getreidegasse 25', city: 'Salzburg', region: 'Salzburg', postal: '5020', area: '662' },
                { street: 'Maria-Theresien-Strasse 31', city: 'Innsbruck', region: 'Tyrol', postal: '6020', area: '512' },
                { street: 'Alter Platz 24', city: 'Klagenfurt', region: 'Carinthia', postal: '9020', area: '463' },
                { street: 'Rathausplatz 5', city: 'St. Polten', region: 'Lower Austria', postal: '3100', area: '2742' },
                { street: 'Kaiserstrasse 14', city: 'Bregenz', region: 'Vorarlberg', postal: '6900', area: '5574' }
            ]
        },
        CZ: {
            line2Pool: ['3. patro', '5. patro', 'Kancelar 204', 'Budova B', 'Jednotka 12'],
            addresses: [
                { street: 'Vaclavske namesti 47', city: 'Prague 1', region: 'Prague', postal: '110 00', area: '2' },
                { street: 'Na Prikope 14', city: 'Prague 1', region: 'Prague', postal: '110 00', area: '2' },
                { street: 'Karlinske namesti 12', city: 'Prague 8', region: 'Prague', postal: '186 00', area: '2' },
                { street: 'Radlicka 333/150', city: 'Prague 5', region: 'Prague', postal: '150 00', area: '2' },
                { street: 'Namesti Svobody 17', city: 'Brno', region: 'South Moravian', postal: '602 00', area: '5' },
                { street: 'Masarykova 31', city: 'Brno', region: 'South Moravian', postal: '602 00', area: '5' },
                { street: 'Masarykovo namesti 20', city: 'Ostrava', region: 'Moravian-Silesian', postal: '702 00', area: '59' },
                { street: 'Namesti Republiky 12', city: 'Plzen', region: 'Plzen', postal: '301 00', area: '37' },
                { street: 'Horni namesti 24', city: 'Olomouc', region: 'Olomouc', postal: '779 00', area: '58' },
                { street: 'Dr. Edvarda Benese 15', city: 'Liberec', region: 'Liberec', postal: '460 01', area: '48' },
                { street: 'Namesti Premysla Otakara II 22', city: 'Ceske Budejovice', region: 'South Bohemian', postal: '370 01', area: '38' },
                { street: 'Gočárova trida 504', city: 'Hradec Kralove', region: 'Hradec Kralove', postal: '500 02', area: '49' }
            ]
        },
        RO: {
            line2Pool: ['Etaj 3', 'Etaj 5', 'Birou 204', 'Ap 12', 'Corp B'],
            addresses: [
                { street: 'Bulevardul Unirii 45', city: 'Bucharest', region: 'Bucharest', postal: '030824', area: '21' },
                { street: 'Calea Victoriei 155', city: 'Bucharest', region: 'Bucharest', postal: '010073', area: '21' },
                { street: 'Soseaua Pipera 42', city: 'Bucharest', region: 'Bucharest', postal: '020112', area: '21' },
                { street: 'Bulevardul Eroilor 18', city: 'Cluj-Napoca', region: 'Cluj', postal: '400129', area: '264' },
                { street: 'Piata Unirii 24', city: 'Cluj-Napoca', region: 'Cluj', postal: '400098', area: '264' },
                { street: 'Piata Victoriei 5', city: 'Timisoara', region: 'Timis', postal: '300006', area: '256' },
                { street: 'Bulevardul Stefan cel Mare 8', city: 'Iasi', region: 'Iasi', postal: '700063', area: '232' },
                { street: 'Strada Republicii 44', city: 'Brasov', region: 'Brasov', postal: '500030', area: '268' },
                { street: 'Bulevardul Mamaia 158', city: 'Constanta', region: 'Constanta', postal: '900575', area: '241' },
                { street: 'Strada Nicolae Balcescu 28', city: 'Sibiu', region: 'Sibiu', postal: '550159', area: '269' },
                { street: 'Calea Republicii 26', city: 'Oradea', region: 'Bihor', postal: '410035', area: '259' },
                { street: 'Calea Bucuresti 80', city: 'Craiova', region: 'Dolj', postal: '200440', area: '251' }
            ]
        },
        HU: {
            line2Pool: ['3. emelet', '5. emelet', 'Iroda 204', 'B epulet', 'Ajto 12'],
            addresses: [
                { street: 'Andrassy ut 45', city: 'Budapest', region: 'Budapest', postal: '1061', area: '1' },
                { street: 'Vaci utca 38', city: 'Budapest', region: 'Budapest', postal: '1056', area: '1' },
                { street: 'Vaci ut 117', city: 'Budapest', region: 'Budapest', postal: '1138', area: '1' },
                { street: 'Deak Ferenc utca 15', city: 'Budapest', region: 'Budapest', postal: '1052', area: '1' },
                { street: 'Piac utca 42', city: 'Debrecen', region: 'Hajdu-Bihar', postal: '4025', area: '52' },
                { street: 'Karacz utca 12', city: 'Szeged', region: 'Csongrad-Csanad', postal: '6720', area: '62' },
                { street: 'Baross Gabor ut 24', city: 'Gyor', region: 'Gyor-Moson-Sopron', postal: '9021', area: '96' },
                { street: 'Kossuth Lajos utca 14', city: 'Pecs', region: 'Baranya', postal: '7621', area: '72' },
                { street: 'Szechenyi Istvan utca 48', city: 'Miskolc', region: 'Borsod-Abauj-Zemplen', postal: '3525', area: '46' },
                { street: 'Kossuth ter 9', city: 'Kecskemet', region: 'Bacs-Kiskun', postal: '6000', area: '76' },
                { street: 'Kossuth Lajos utca 33', city: 'Szekesfehervar', region: 'Fejer', postal: '8000', area: '22' },
                { street: 'Dobo Istvan ter 6', city: 'Eger', region: 'Heves', postal: '3300', area: '36' }
            ]
        },
        TR: {
            line2Pool: ['Kat: 3, Daire: 8', 'Kat: 5, No: 14', 'B Blok, Kat 4', 'Ofis 302', 'Kat: 2'],
            addresses: [
                { street: 'Vadi Caddesi No: 2, Levazim', city: 'Besiktas, Istanbul', region: 'Istanbul', postal: '34340', area: '212' },
                { street: 'Buyukdere Cad. No: 185, Levent', city: 'Sisli, Istanbul', region: 'Istanbul', postal: '34394', area: '212' },
                { street: 'Istiklal Cad. No: 140, Beyoglu', city: 'Beyoglu, Istanbul', region: 'Istanbul', postal: '34435', area: '212' },
                { street: 'Bagdat Cad. No: 320, Kadikoy', city: 'Kadikoy, Istanbul', region: 'Istanbul', postal: '34728', area: '216' },
                { street: 'Nispetiye Cad. No: 24, Etiler', city: 'Besiktas, Istanbul', region: 'Istanbul', postal: '34337', area: '212' },
                { street: 'Ataturk Bulvari No: 127, Kizilay', city: 'Cankaya, Ankara', region: 'Ankara', postal: '06640', area: '312' },
                { street: 'Tunalı Hilmi Cad. No: 88, Kavaklidere', city: 'Cankaya, Ankara', region: 'Ankara', postal: '06700', area: '312' },
                { street: 'Kibris Sehitleri Cad. No: 52, Alsancak', city: 'Konak, Izmir', region: 'Izmir', postal: '35220', area: '232' },
                { street: 'Cumhuriyet Bulvari No: 142', city: 'Konak, Izmir', region: 'Izmir', postal: '35210', area: '232' },
                { street: 'Isiklar Cad. No: 45, Muratpasa', city: 'Antalya', region: 'Antalya', postal: '07100', area: '242' },
                { street: 'Ataturk Cad. No: 68, Osmangazi', city: 'Bursa', region: 'Bursa', postal: '16040', area: '224' },
                { street: 'Ataturk Cad. No: 112, Seyhan', city: 'Adana', region: 'Adana', postal: '01120', area: '322' },
                { street: 'Mevlana Cad. No: 40, Karatay', city: 'Konya', region: 'Konya', postal: '42030', area: '332' }
            ]
        },
        UZ: {
            line2Pool: SUITE_CIS,
            addresses: [
                { street: '7 Botir Zokirov Street', city: 'Shaykhontohur District, Tashkent', region: 'Tashkent', postal: '100011', area: '71' },
                { street: '107B Amir Temur Avenue', city: 'Yunusabad District, Tashkent', region: 'Tashkent', postal: '100084', area: '71' },
                { street: '108 Amir Temur Avenue', city: 'Yunusabad District, Tashkent', region: 'Tashkent', postal: '100084', area: '71' },
                { street: '4 Navoi Avenue', city: 'Shaykhontohur District, Tashkent', region: 'Tashkent', postal: '100011', area: '71' },
                { street: '28 Navoi Avenue', city: 'Shaykhontohur District, Tashkent', region: 'Tashkent', postal: '100011', area: '71' },
                { street: '10 Islam Karimov Street', city: 'Chilanzar District, Tashkent', region: 'Tashkent', postal: '100066', area: '71' },
                { street: '45 Islam Karimov Street', city: 'Shaykhontohur District, Tashkent', region: 'Tashkent', postal: '100027', area: '71' },
                { street: '16 Shota Rustaveli Street', city: 'Yakkasaroy District, Tashkent', region: 'Tashkent', postal: '100070', area: '71' },
                { street: '53 Shota Rustaveli Street', city: 'Yakkasaroy District, Tashkent', region: 'Tashkent', postal: '100100', area: '71' },
                { street: '15 Buyuk Ipak Yuli Street', city: 'Mirzo Ulugbek District, Tashkent', region: 'Tashkent', postal: '100077', area: '71' },
                { street: '78 Mustaqillik Avenue', city: 'Mirzo Ulugbek District, Tashkent', region: 'Tashkent', postal: '100000', area: '71' },
                { street: '21 Bunyodkor Avenue', city: 'Chilanzar District, Tashkent', region: 'Tashkent', postal: '100097', area: '71' },
                { street: '32 Oybek Street', city: 'Mirobod District, Tashkent', region: 'Tashkent', postal: '100015', area: '71' },
                { street: '24 Nukus Street', city: 'Mirobod District, Tashkent', region: 'Tashkent', postal: '100015', area: '71' },
                { street: '14 Taras Shevchenko Street', city: 'Mirobod District, Tashkent', region: 'Tashkent', postal: '100060', area: '71' },
                { street: '42 Mirzo Ulugbek Street', city: 'Samarkand', region: 'Samarkand Region', postal: '140104', area: '66' },
                { street: '15 University Boulevard', city: 'Samarkand', region: 'Samarkand Region', postal: '140104', area: '66' },
                { street: '75 Rudaki Street', city: 'Samarkand', region: 'Samarkand Region', postal: '140100', area: '66' },
                { street: '8 Mustaqillik Street', city: 'Bukhara', region: 'Bukhara Region', postal: '200100', area: '65' },
                { street: '19 Mustaqillik Street', city: 'Fergana', region: 'Fergana Region', postal: '150100', area: '73' },
                { street: '120 Bobur Avenue', city: 'Andijan', region: 'Andijan Region', postal: '170100', area: '74' },
                { street: '40 Alisher Navoi Street', city: 'Namangan', region: 'Namangan Region', postal: '160100', area: '69' }
            ]
        },
        KG: {
            line2Pool: SUITE_CIS,
            addresses: [
                { street: '148 Kievskaya Street', city: 'Bishkek', region: 'Bishkek', postal: '720001', area: '312' },
                { street: '114 Chuy Avenue', city: 'Bishkek', region: 'Bishkek', postal: '720040', area: '312' },
                { street: '155 Chuy Avenue', city: 'Bishkek', region: 'Bishkek', postal: '720001', area: '312' },
                { street: '204 Chuy Avenue', city: 'Bishkek', region: 'Bishkek', postal: '720001', area: '312' },
                { street: '40 Manas Avenue', city: 'Bishkek', region: 'Bishkek', postal: '720017', area: '312' },
                { street: '57 Manas Avenue', city: 'Bishkek', region: 'Bishkek', postal: '720001', area: '312' },
                { street: '95 Kievskaya Street', city: 'Bishkek', region: 'Bishkek', postal: '720001', area: '312' },
                { street: '107 Kievskaya Street', city: 'Bishkek', region: 'Bishkek', postal: '720001', area: '312' },
                { street: '170 Yusup Abdrahmanov Street', city: 'Bishkek', region: 'Bishkek', postal: '720021', area: '312' },
                { street: '191 Yusup Abdrahmanov Street', city: 'Bishkek', region: 'Bishkek', postal: '720011', area: '312' },
                { street: '125 Toktogul Street', city: 'Bishkek', region: 'Bishkek', postal: '720040', area: '312' },
                { street: '72 Erkindik Boulevard', city: 'Bishkek', region: 'Bishkek', postal: '720040', area: '312' },
                { street: '198 Baitik Baatyr Street', city: 'Bishkek', region: 'Bishkek', postal: '720005', area: '312' },
                { street: '150 Moskovskaya Street', city: 'Bishkek', region: 'Bishkek', postal: '720010', area: '312' },
                { street: '119 Isa Akhunbaev Street', city: 'Bishkek', region: 'Bishkek', postal: '720044', area: '312' },
                { street: '115 Ibraimov Street', city: 'Bishkek', region: 'Bishkek', postal: '720021', area: '312' },
                { street: '272 Lenin Street', city: 'Osh', region: 'Osh Region', postal: '723500', area: '3222' },
                { street: '118 Kurmanjan Datka Street', city: 'Osh', region: 'Osh Region', postal: '723500', area: '3222' },
                { street: '124 Toktogul Street', city: 'Karakol', region: 'Issyk-Kul Region', postal: '722200', area: '3922' },
                { street: '92 Lenin Street', city: 'Jalal-Abad', region: 'Jalal-Abad Region', postal: '721000', area: '3722' }
            ]
        },
        KZ: {
            line2Pool: SUITE_CIS,
            addresses: [
                { street: '111 Dostyk Avenue', city: 'Almaty', region: 'Almaty', postal: '050010', area: '727' },
                { street: '62 Kabanbai Batyr Avenue', city: 'Astana', region: 'Astana', postal: '010000', area: '7172' },
                { street: '77 Al-Farabi Avenue', city: 'Almaty', region: 'Almaty', postal: '050040', area: '727' },
                { street: '115 Abay Avenue', city: 'Almaty', region: 'Almaty', postal: '050008', area: '727' },
                { street: '240 Nazarbayev Avenue', city: 'Almaty', region: 'Almaty', postal: '050059', area: '727' },
                { street: '150 Dostyk Avenue', city: 'Almaty', region: 'Almaty', postal: '050051', area: '727' },
                { street: '85 Gogol Street', city: 'Almaty', region: 'Almaty', postal: '050000', area: '727' },
                { street: '16 Dostyk Street', city: 'Astana', region: 'Astana', postal: '010016', area: '7172' },
                { street: '55 Mangilik El Avenue', city: 'Astana', region: 'Astana', postal: '010017', area: '7172' },
                { street: '12 Kunaev Street', city: 'Astana', region: 'Astana', postal: '010000', area: '7172' },
                { street: '35 Turan Avenue', city: 'Astana', region: 'Astana', postal: '010000', area: '7172' },
                { street: '28 Tauke Khan Avenue', city: 'Shymkent', region: 'Shymkent', postal: '160012', area: '7252' },
                { street: '45 Bukhar Zhyrau Avenue', city: 'Karaganda', region: 'Karaganda Region', postal: '100000', area: '7212' },
                { street: '19 Satpayev Street', city: 'Atyrau', region: 'Atyrau Region', postal: '060002', area: '7122' },
                { street: '88 Abulkhair Khan Avenue', city: 'Aktobe', region: 'Aktobe Region', postal: '030000', area: '7132' },
                { street: '64 Kazakhstan Street', city: 'Oskemen', region: 'East Kazakhstan', postal: '070004', area: '7232' }
            ]
        },
        UA: {
            line2Pool: SUITE_CIS,
            addresses: [
                { street: '22 Khreshchatyk Street', city: 'Kyiv', region: 'Kyiv', postal: '01001', area: '44' },
                { street: '1A Sportyvna Square', city: 'Kyiv', region: 'Kyiv', postal: '01023', area: '44' },
                { street: '12 Velyka Vasylkivska Street', city: 'Kyiv', region: 'Kyiv', postal: '01004', area: '44' },
                { street: '75 Zhylianska Street', city: 'Kyiv', region: 'Kyiv', postal: '01032', area: '44' },
                { street: '17A Petra Sahaidachnoho Street', city: 'Kyiv', region: 'Kyiv', postal: '04070', area: '44' },
                { street: '27 Svobody Avenue', city: 'Lviv', region: 'Lviv Oblast', postal: '79007', area: '32' },
                { street: '18 Rynok Square', city: 'Lviv', region: 'Lviv Oblast', postal: '79008', area: '32' },
                { street: '21 Derybasivska Street', city: 'Odesa', region: 'Odesa Oblast', postal: '65026', area: '48' },
                { street: '14 Hretska Street', city: 'Odesa', region: 'Odesa Oblast', postal: '65026', area: '48' },
                { street: '48 Dmytra Yavornytskoho Avenue', city: 'Dnipro', region: 'Dnipropetrovsk Oblast', postal: '49000', area: '56' },
                { street: '64 Sumska Street', city: 'Kharkiv', region: 'Kharkiv Oblast', postal: '61002', area: '57' },
                { street: '62 Soborna Street', city: 'Vinnytsia', region: 'Vinnytsia Oblast', postal: '21050', area: '432' }
            ]
        },
        GE: {
            line2Pool: SUITE_CIS,
            addresses: [
                { street: '14 Shota Rustaveli Avenue', city: 'Tbilisi', region: 'Tbilisi', postal: '0108', area: '32' },
                { street: '37M Ilia Chavchavadze Avenue', city: 'Tbilisi', region: 'Tbilisi', postal: '0179', area: '32' },
                { street: '70 Merab Kostava Street', city: 'Tbilisi', region: 'Tbilisi', postal: '0171', area: '32' },
                { street: '24 Davit Aghmashenebeli Avenue', city: 'Tbilisi', region: 'Tbilisi', postal: '0102', area: '32' },
                { street: '45 Pekini Avenue', city: 'Tbilisi', region: 'Tbilisi', postal: '0160', area: '32' },
                { street: '30 Vazha-Pshavela Avenue', city: 'Tbilisi', region: 'Tbilisi', postal: '0177', area: '32' },
                { street: '28 Rustaveli Avenue', city: 'Batumi', region: 'Adjara', postal: '6010', area: '422' },
                { street: '55 Zurab Gorgiladze Street', city: 'Batumi', region: 'Adjara', postal: '6010', area: '422' },
                { street: '12 Tamar Mepe Street', city: 'Kutaisi', region: 'Imereti', postal: '4600', area: '431' },
                { street: '18 Merab Kostava Avenue', city: 'Rustavi', region: 'Kvemo Kartli', postal: '3700', area: '341' },
                { street: '40 Stalin Avenue', city: 'Gori', region: 'Shida Kartli', postal: '1400', area: '370' },
                { street: '10 Erekle II Street', city: 'Telavi', region: 'Kakheti', postal: '2200', area: '350' }
            ]
        },
        AM: {
            line2Pool: SUITE_CIS,
            addresses: [
                { street: '10 Northern Avenue', city: 'Yerevan', region: 'Yerevan', postal: '0001', area: '10' },
                { street: '26 Mesrop Mashtots Avenue', city: 'Yerevan', region: 'Yerevan', postal: '0002', area: '10' },
                { street: '18 Abovyan Street', city: 'Yerevan', region: 'Yerevan', postal: '0001', area: '10' },
                { street: '45 Marshal Baghramyan Avenue', city: 'Yerevan', region: 'Yerevan', postal: '0019', area: '10' },
                { street: '22 Komitas Avenue', city: 'Yerevan', region: 'Yerevan', postal: '0012', area: '10' },
                { street: '15 Tigran Mets Avenue', city: 'Yerevan', region: 'Yerevan', postal: '0010', area: '10' },
                { street: '8 Vazgen Sargsyan Street', city: 'Yerevan', region: 'Yerevan', postal: '0010', area: '10' },
                { street: '12 Sayat-Nova Avenue', city: 'Yerevan', region: 'Yerevan', postal: '0001', area: '10' },
                { street: '32 Abovyan Street', city: 'Gyumri', region: 'Shirak', postal: '3101', area: '312' },
                { street: '44 Tigran Mets Avenue', city: 'Vanadzor', region: 'Lori', postal: '2001', area: '322' },
                { street: '16 Myasnikyan Street', city: 'Dilijan', region: 'Tavush', postal: '3901', area: '268' },
                { street: '24 Nairyan Street', city: 'Sevan', region: 'Gegharkunik', postal: '1501', area: '261' }
            ]
        },
        AZ: {
            line2Pool: SUITE_CIS,
            addresses: [
                { street: '90 Nizami Street', city: 'Baku', region: 'Baku', postal: 'AZ1010', area: '12' },
                { street: '153 Neftchilar Avenue', city: 'Baku', region: 'Baku', postal: 'AZ1010', area: '12' },
                { street: '1062 Heydar Aliyev Avenue', city: 'Baku', region: 'Baku', postal: 'AZ1029', area: '12' },
                { street: '46 Rashid Behbudov Street', city: 'Baku', region: 'Baku', postal: 'AZ1014', area: '12' },
                { street: '28 Izmir Street', city: 'Baku', region: 'Baku', postal: 'AZ1065', area: '12' },
                { street: '38 Uzeyir Hajibeyov Street', city: 'Baku', region: 'Baku', postal: 'AZ1000', area: '12' },
                { street: '175 Azadliq Avenue', city: 'Baku', region: 'Baku', postal: 'AZ1106', area: '12' },
                { street: '70 Tbilisi Avenue', city: 'Baku', region: 'Baku', postal: 'AZ1122', area: '12' },
                { street: '219 Heydar Aliyev Avenue', city: 'Ganja', region: 'Ganja', postal: 'AZ2000', area: '22' },
                { street: '14 Azerbaijan Avenue', city: 'Sumgait', region: 'Sumgait', postal: 'AZ5000', area: '18' },
                { street: '22 Heydar Aliyev Avenue', city: 'Mingachevir', region: 'Mingachevir', postal: 'AZ4500', area: '24' },
                { street: '10 Nizami Street', city: 'Lankaran', region: 'Lankaran', postal: 'AZ4200', area: '25' }
            ]
        },
        MD: {
            line2Pool: SUITE_CIS,
            addresses: [
                { street: '124 Stefan cel Mare si Sfant Blvd', city: 'Chisinau', region: 'Chisinau', postal: 'MD-2012', area: '22' },
                { street: '77 Stefan cel Mare si Sfant Blvd', city: 'Chisinau', region: 'Chisinau', postal: 'MD-2001', area: '22' },
                { street: '20 Dacia Boulevard', city: 'Chisinau', region: 'Chisinau', postal: 'MD-2038', area: '22' },
                { street: '45 Alexandru cel Bun Street', city: 'Chisinau', region: 'Chisinau', postal: 'MD-2012', area: '22' },
                { street: '18 Constantin Negruzzi Blvd', city: 'Chisinau', region: 'Chisinau', postal: 'MD-2001', area: '22' },
                { street: '14 Mircea cel Batran Blvd', city: 'Chisinau', region: 'Chisinau', postal: 'MD-2075', area: '22' },
                { street: '60 Mihai Eminescu Street', city: 'Chisinau', region: 'Chisinau', postal: 'MD-2012', area: '22' },
                { street: '16 Independents Street', city: 'Balti', region: 'Balti', postal: 'MD-3100', area: '231' },
                { street: '32 Stefan cel Mare Street', city: 'Cahul', region: 'Cahul', postal: 'MD-3909', area: '299' },
                { street: '28 Vasile Lupu Street', city: 'Orhei', region: 'Orhei', postal: 'MD-3505', area: '235' }
            ]
        }
    };

    return DATA;
});
