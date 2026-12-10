/* ═══════════════════════════════════════════════════════════════════
 * DOMAIN ADDRESS POOLS (Part 1: JP, Americas, Oceania, APAC, MENA, Africa)
 * Verified Google Maps streets, matching cities, regions, postal codes & area codes.
 * Pure data module (no DOM).
 * ═══════════════════════════════════════════════════════════════════ */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.DomainDataPart1 = factory();
})(typeof window !== 'undefined' ? window : globalThis, function () {
    'use strict';

    const SUITE_EN = [
        'Suite 200', 'Suite 310', 'Suite 405', 'Suite 520', 'Suite 600',
        'Floor 2', 'Floor 3', 'Floor 4', 'Floor 5', 'Unit 104', 'Unit 208', 'Unit 312'
    ];

    const JP_BUILDINGS = [
        'Sapporo Ekimae-dori Building', 'JR Tower Office Sapporo', 'Sapporo Factory',
        'Hokkaido Keizai Center', 'Sapporo Grand Hotel Annex', 'Odori Bus Center Building',
        'Sapporo Tokyu Building', 'Norubesa Building', 'Tanuki-koji 2F',
        'Hokkaido Building', 'Sapporo Stellar Place', 'APIA Shopping Mall',
        'Pole Town Underground', 'Sapporo TV Tower Side', 'Akarenga Terrace',
        'Sapporo ESTA Building', 'Daimaru Sapporo Building', 'Mitsui Garden Hotel',
        'Cross Hotel Sapporo Annex', 'Sapporo Central Building'
    ];

    const DATA = {
        JP: {
            line2Pool: JP_BUILDINGS,
            addresses: [
                { street: 'Kita 1-jo Nishi 2-chome', city: 'Chuo-ku, Sapporo-shi', region: 'Hokkaido', postal: '060-0001', area: '11' },
                { street: 'Kita 2-jo Nishi 3-chome', city: 'Chuo-ku, Sapporo-shi', region: 'Hokkaido', postal: '060-0002', area: '11' },
                { street: 'Kita 3-jo Nishi 4-chome', city: 'Chuo-ku, Sapporo-shi', region: 'Hokkaido', postal: '060-0003', area: '11' },
                { street: 'Kita 4-jo Nishi 5-chome', city: 'Chuo-ku, Sapporo-shi', region: 'Hokkaido', postal: '060-0004', area: '11' },
                { street: 'Kita 5-jo Nishi 2-chome 5', city: 'Chuo-ku, Sapporo-shi', region: 'Hokkaido', postal: '060-0005', area: '11' },
                { street: 'Odori Nishi 3-chome 6', city: 'Chuo-ku, Sapporo-shi', region: 'Hokkaido', postal: '060-0042', area: '11' },
                { street: 'Odori Nishi 4-chome 1', city: 'Chuo-ku, Sapporo-shi', region: 'Hokkaido', postal: '060-0042', area: '11' },
                { street: 'Minami 1-jo Nishi 5-chome', city: 'Chuo-ku, Sapporo-shi', region: 'Hokkaido', postal: '060-0061', area: '11' },
                { street: 'Minami 1-jo Nishi 6-chome 20-1', city: 'Chuo-ku, Sapporo-shi', region: 'Hokkaido', postal: '060-0061', area: '11' },
                { street: 'Minami 2-jo Nishi 3-chome', city: 'Chuo-ku, Sapporo-shi', region: 'Hokkaido', postal: '060-0062', area: '11' },
                { street: 'Minami 3-jo Nishi 4-chome', city: 'Chuo-ku, Sapporo-shi', region: 'Hokkaido', postal: '060-0063', area: '11' },
                { street: 'Minami 4-jo Nishi 4-chome 1', city: 'Chuo-ku, Sapporo-shi', region: 'Hokkaido', postal: '060-0064', area: '11' },
                { street: 'Kita 7-jo Nishi 2-chome', city: 'Kita-ku, Sapporo-shi', region: 'Hokkaido', postal: '060-0807', area: '11' },
                { street: 'Kita 8-jo Nishi 3-chome 28', city: 'Kita-ku, Sapporo-shi', region: 'Hokkaido', postal: '060-0808', area: '11' },
                { street: 'Kita 9-jo Nishi 4-chome', city: 'Kita-ku, Sapporo-shi', region: 'Hokkaido', postal: '060-0809', area: '11' },
                { street: 'Kita 10-jo Nishi 3-chome', city: 'Kita-ku, Sapporo-shi', region: 'Hokkaido', postal: '001-0010', area: '11' },
                { street: 'Kita 12-jo Nishi 4-chome 1-1', city: 'Kita-ku, Sapporo-shi', region: 'Hokkaido', postal: '001-0012', area: '11' },
                { street: 'Shinoro 2-jo 5-chome', city: 'Kita-ku, Sapporo-shi', region: 'Hokkaido', postal: '002-8021', area: '11' },
                { street: 'Tsukisamu Higashi 1-jo 9-chome', city: 'Toyohira-ku, Sapporo-shi', region: 'Hokkaido', postal: '062-0051', area: '11' },
                { street: 'Hiragishi 3-jo 5-chome 1-27', city: 'Toyohira-ku, Sapporo-shi', region: 'Hokkaido', postal: '062-0933', area: '11' },
                { street: 'Nango-dori 1-chome Kita 4-1', city: 'Shiroishi-ku, Sapporo-shi', region: 'Hokkaido', postal: '003-0023', area: '11' },
                { street: 'Hondori 14-chome Kita 1-3', city: 'Shiroishi-ku, Sapporo-shi', region: 'Hokkaido', postal: '003-0027', area: '11' },
                { street: 'Kotoni 2-jo 1-chome', city: 'Nishi-ku, Sapporo-shi', region: 'Hokkaido', postal: '063-0812', area: '11' },
                { street: 'Hassamu 6-jo 2-chome', city: 'Nishi-ku, Sapporo-shi', region: 'Hokkaido', postal: '063-0826', area: '11' },
                { street: 'Miyashita-dori 7-chome', city: 'Asahikawa-shi', region: 'Hokkaido', postal: '070-0030', area: '166' },
                { street: '1-jo-dori 8-chome', city: 'Asahikawa-shi', region: 'Hokkaido', postal: '070-0031', area: '166' },
                { street: '3-jo-dori 6-chome', city: 'Asahikawa-shi', region: 'Hokkaido', postal: '070-0033', area: '166' },
                { street: 'Wakamatsu-cho 33-6', city: 'Hakodate-shi', region: 'Hokkaido', postal: '040-0063', area: '138' },
                { street: 'Suehiro-cho 14-12', city: 'Hakodate-shi', region: 'Hokkaido', postal: '040-0053', area: '138' },
                { street: 'Motomachi 12-18', city: 'Hakodate-shi', region: 'Hokkaido', postal: '040-0054', area: '138' },
                { street: 'Ironai 1-chome 1-1', city: 'Otaru-shi', region: 'Hokkaido', postal: '047-0031', area: '134' },
                { street: 'Inaho 2-chome 22-1', city: 'Otaru-shi', region: 'Hokkaido', postal: '047-0032', area: '134' },
                { street: 'Nishi 2-jo Minami 12-chome', city: 'Obihiro-shi', region: 'Hokkaido', postal: '080-0012', area: '155' },
                { street: 'Odori Minami 7-chome 15', city: 'Obihiro-shi', region: 'Hokkaido', postal: '080-0010', area: '155' },
                { street: 'Kita-Odori 1-chome 2', city: 'Kushiro-shi', region: 'Hokkaido', postal: '085-0015', area: '154' },
                { street: 'Saiwai-cho 9-chome 1', city: 'Kushiro-shi', region: 'Hokkaido', postal: '085-0017', area: '154' }
            ]
        },
        US: {
            line2Pool: SUITE_EN,
            addresses: [
                // Florida (Miami, Miami Beach, Aventura, Fort Lauderdale, Orlando, Tampa, Sunrise, Boca Raton, Jacksonville)
                { street: '701 S Miami Ave', city: 'Miami', region: 'Florida', stateCode: 'FL', postal: '33131', area: '305' },
                { street: '1450 Brickell Ave', city: 'Miami', region: 'Florida', stateCode: 'FL', postal: '33131', area: '305' },
                { street: '200 S Biscayne Blvd', city: 'Miami', region: 'Florida', stateCode: 'FL', postal: '33131', area: '305' },
                { street: '300 S Biscayne Blvd', city: 'Miami', region: 'Florida', stateCode: 'FL', postal: '33131', area: '305' },
                { street: '1001 Brickell Bay Dr', city: 'Miami', region: 'Florida', stateCode: 'FL', postal: '33131', area: '305' },
                { street: '401 Biscayne Blvd', city: 'Miami', region: 'Florida', stateCode: 'FL', postal: '33132', area: '305' },
                { street: '7535 N Kendall Dr', city: 'Miami', region: 'Florida', stateCode: 'FL', postal: '33156', area: '305' },
                { street: '690 Lincoln Rd', city: 'Miami Beach', region: 'Florida', stateCode: 'FL', postal: '33139', area: '305' },
                { street: '19501 Biscayne Blvd', city: 'Aventura', region: 'Florida', stateCode: 'FL', postal: '33180', area: '305' },
                { street: '200 E Las Olas Blvd', city: 'Fort Lauderdale', region: 'Florida', stateCode: 'FL', postal: '33301', area: '954' },
                { street: '4200 Conroy Rd', city: 'Orlando', region: 'Florida', stateCode: 'FL', postal: '32839', area: '407' },
                { street: '8001 S Orange Blossom Trl', city: 'Orlando', region: 'Florida', stateCode: 'FL', postal: '32809', area: '407' },
                { street: '9101 International Dr', city: 'Orlando', region: 'Florida', stateCode: 'FL', postal: '32819', area: '407' },
                { street: '400 S Orange Ave', city: 'Orlando', region: 'Florida', stateCode: 'FL', postal: '32801', area: '407' },
                { street: '1500 E Buena Vista Dr', city: 'Orlando', region: 'Florida', stateCode: 'FL', postal: '32830', area: '407' },
                { street: '2223 N Westshore Blvd', city: 'Tampa', region: 'Florida', stateCode: 'FL', postal: '33607', area: '813' },
                { street: '101 E Kennedy Blvd', city: 'Tampa', region: 'Florida', stateCode: 'FL', postal: '33602', area: '813' },
                { street: '12801 W Sunrise Blvd', city: 'Sunrise', region: 'Florida', stateCode: 'FL', postal: '33323', area: '954' },
                { street: '6000 Glades Rd', city: 'Boca Raton', region: 'Florida', stateCode: 'FL', postal: '33431', area: '561' },
                { street: '4663 River City Dr', city: 'Jacksonville', region: 'Florida', stateCode: 'FL', postal: '32246', area: '904' },
                // California (Los Angeles, Beverly Hills, Santa Monica, San Francisco, Silicon Valley, San Diego)
                { street: '6801 Hollywood Blvd', city: 'Los Angeles', region: 'California', stateCode: 'CA', postal: '90028', area: '323' },
                { street: '189 The Grove Dr', city: 'Los Angeles', region: 'California', stateCode: 'CA', postal: '90036', area: '323' },
                { street: '8500 Beverly Blvd', city: 'Los Angeles', region: 'California', stateCode: 'CA', postal: '90048', area: '310' },
                { street: '10250 Santa Monica Blvd', city: 'Los Angeles', region: 'California', stateCode: 'CA', postal: '90067', area: '310' },
                { street: '10250 Constellation Blvd', city: 'Los Angeles', region: 'California', stateCode: 'CA', postal: '90067', area: '310' },
                { street: '8400 Melrose Ave', city: 'Los Angeles', region: 'California', stateCode: 'CA', postal: '90069', area: '323' },
                { street: '633 W 5th St', city: 'Los Angeles', region: 'California', stateCode: 'CA', postal: '90071', area: '213' },
                { street: '1900 Avenue of the Stars', city: 'Los Angeles', region: 'California', stateCode: 'CA', postal: '90067', area: '310' },
                { street: '9500 Wilshire Blvd', city: 'Beverly Hills', region: 'California', stateCode: 'CA', postal: '90212', area: '310' },
                { street: '462 N Rodeo Dr', city: 'Beverly Hills', region: 'California', stateCode: 'CA', postal: '90210', area: '310' },
                { street: '395 Santa Monica Pl', city: 'Santa Monica', region: 'California', stateCode: 'CA', postal: '90401', area: '310' },
                { street: '333 Post St', city: 'San Francisco', region: 'California', stateCode: 'CA', postal: '94108', area: '415' },
                { street: '1 Ferry Building', city: 'San Francisco', region: 'California', stateCode: 'CA', postal: '94111', area: '415' },
                { street: '345 Spear St', city: 'San Francisco', region: 'California', stateCode: 'CA', postal: '94105', area: '415' },
                { street: '1600 Amphitheatre Pkwy', city: 'Mountain View', region: 'California', stateCode: 'CA', postal: '94043', area: '650' },
                { street: '1 Apple Park Way', city: 'Cupertino', region: 'California', stateCode: 'CA', postal: '95014', area: '408' },
                { street: '377 Santana Row', city: 'San Jose', region: 'California', stateCode: 'CA', postal: '95128', area: '408' },
                { street: '4545 La Jolla Village Dr', city: 'San Diego', region: 'California', stateCode: 'CA', postal: '92122', area: '858' },
                { street: '525 B St', city: 'San Diego', region: 'California', stateCode: 'CA', postal: '92101', area: '619' },
                // New York (Manhattan commercial & landmark districts)
                { street: '350 5th Ave', city: 'New York', region: 'New York', stateCode: 'NY', postal: '10118', area: '212' },
                { street: '285 Fulton St', city: 'New York', region: 'New York', stateCode: 'NY', postal: '10007', area: '212' },
                { street: '30 Rockefeller Plaza', city: 'New York', region: 'New York', stateCode: 'NY', postal: '10112', area: '212' },
                { street: '1515 Broadway', city: 'New York', region: 'New York', stateCode: 'NY', postal: '10036', area: '212' },
                { street: '89 E 42nd St', city: 'New York', region: 'New York', stateCode: 'NY', postal: '10017', area: '212' },
                { street: '151 W 34th St', city: 'New York', region: 'New York', stateCode: 'NY', postal: '10001', area: '212' },
                { street: '175 5th Ave', city: 'New York', region: 'New York', stateCode: 'NY', postal: '10010', area: '212' },
                { street: '1211 Avenue of the Americas', city: 'New York', region: 'New York', stateCode: 'NY', postal: '10036', area: '212' },
                { street: '594 Broadway', city: 'New York', region: 'New York', stateCode: 'NY', postal: '10012', area: '212' },
                { street: '111 8th Ave', city: 'New York', region: 'New York', stateCode: 'NY', postal: '10011', area: '212' },
                // Illinois (Chicago Magnificent Mile & Loop)
                { street: '835 N Michigan Ave', city: 'Chicago', region: 'Illinois', stateCode: 'IL', postal: '60611', area: '312' },
                { street: '233 S Wacker Dr', city: 'Chicago', region: 'Illinois', stateCode: 'IL', postal: '60606', area: '312' },
                { street: '600 N Michigan Ave', city: 'Chicago', region: 'Illinois', stateCode: 'IL', postal: '60611', area: '312' },
                { street: '500 N Michigan Ave', city: 'Chicago', region: 'Illinois', stateCode: 'IL', postal: '60611', area: '312' },
                // Texas (Dallas, Houston, Austin)
                { street: '13350 Dallas Pkwy', city: 'Dallas', region: 'Texas', stateCode: 'TX', postal: '75240', area: '214' },
                { street: '8687 N Central Expy', city: 'Dallas', region: 'Texas', stateCode: 'TX', postal: '75225', area: '214' },
                { street: '2200 Ross Ave', city: 'Dallas', region: 'Texas', stateCode: 'TX', postal: '75201', area: '214' },
                { street: '5085 Westheimer Rd', city: 'Houston', region: 'Texas', stateCode: 'TX', postal: '77056', area: '713' },
                { street: '11410 Century Oaks Terrace', city: 'Austin', region: 'Texas', stateCode: 'TX', postal: '78758', area: '512' },
                { street: '301 W 2nd St', city: 'Austin', region: 'Texas', stateCode: 'TX', postal: '78701', area: '512' },
                // Nevada (Las Vegas Strip)
                { street: '3500 Las Vegas Blvd S', city: 'Las Vegas', region: 'Nevada', stateCode: 'NV', postal: '89109', area: '702' },
                { street: '3200 Las Vegas Blvd S', city: 'Las Vegas', region: 'Nevada', stateCode: 'NV', postal: '89109', area: '702' },
                // Massachusetts (Boston)
                { street: '800 Boylston St', city: 'Boston', region: 'Massachusetts', stateCode: 'MA', postal: '02199', area: '617' },
                { street: '100 Huntington Ave', city: 'Boston', region: 'Massachusetts', stateCode: 'MA', postal: '02116', area: '617' },
                // Other prime US commercial hubs
                { street: '3393 Peachtree Rd NE', city: 'Atlanta', region: 'Georgia', stateCode: 'GA', postal: '30326', area: '404' },
                { street: '400 Pine St', city: 'Seattle', region: 'Washington', stateCode: 'WA', postal: '98101', area: '206' },
                { street: '575 Bellevue Square', city: 'Bellevue', region: 'Washington', stateCode: 'WA', postal: '98004', area: '425' },
                { street: '1300 Pennsylvania Ave NW', city: 'Washington', region: 'District of Columbia', stateCode: 'DC', postal: '20004', area: '202' },
                { street: '7014 E Camelback Rd', city: 'Scottsdale', region: 'Arizona', stateCode: 'AZ', postal: '85251', area: '480' },
                { street: '3000 E 1st Ave', city: 'Denver', region: 'Colorado', stateCode: 'CO', postal: '80206', area: '303' },
                { street: '1650 Market St', city: 'Philadelphia', region: 'Pennsylvania', stateCode: 'PA', postal: '19103', area: '215' },
                { street: '4400 Sharon Rd', city: 'Charlotte', region: 'North Carolina', stateCode: 'NC', postal: '28211', area: '704' },
                { street: '2126 Abbott Martin Rd', city: 'Nashville', region: 'Tennessee', stateCode: 'TN', postal: '37215', area: '615' },
                { street: '1961 Chain Bridge Rd', city: 'Tysons', region: 'Virginia', stateCode: 'VA', postal: '22102', area: '703' }
            ]
        },
        CA: {
            line2Pool: SUITE_EN,
            addresses: [
                { street: '220 Yonge Street', city: 'Toronto', region: 'Ontario', postal: 'M5B 2H1', area: '416' },
                { street: '181 Bay Street', city: 'Toronto', region: 'Ontario', postal: 'M5J 2T3', area: '416' },
                { street: '111 Richmond Street West', city: 'Toronto', region: 'Ontario', postal: 'M5H 2G4', area: '416' },
                { street: '200 King Street West', city: 'Toronto', region: 'Ontario', postal: 'M5H 3T4', area: '416' },
                { street: '120 Adelaide Street West', city: 'Toronto', region: 'Ontario', postal: 'M5H 1T1', area: '416' },
                { street: '701 West Georgia Street', city: 'Vancouver', region: 'British Columbia', postal: 'V7Y 1G5', area: '604' },
                { street: '666 Burrard Street', city: 'Vancouver', region: 'British Columbia', postal: 'V6C 3P6', area: '604' },
                { street: '1055 West Georgia Street', city: 'Vancouver', region: 'British Columbia', postal: 'V6E 3P3', area: '604' },
                { street: '401 West Georgia Street', city: 'Vancouver', region: 'British Columbia', postal: 'V6B 5A1', area: '604' },
                { street: '1000 Rue Saint-Catherine Ouest', city: 'Montreal', region: 'Quebec', postal: 'H3B 3S3', area: '514' },
                { street: '1115 Sherbrooke Street West', city: 'Montreal', region: 'Quebec', postal: 'H3A 1H3', area: '514' },
                { street: '1250 Boulevard Rene-Levesque Ouest', city: 'Montreal', region: 'Quebec', postal: 'H3B 4W8', area: '514' },
                { street: '1000 Rue de la Gauchetiere Ouest', city: 'Montreal', region: 'Quebec', postal: 'H3B 4W5', area: '514' },
                { street: '225 6 Avenue SW', city: 'Calgary', region: 'Alberta', postal: 'T2P 1N2', area: '403' },
                { street: '525 8 Avenue SW', city: 'Calgary', region: 'Alberta', postal: 'T2P 1G1', area: '403' },
                { street: '10180 101 Street NW', city: 'Edmonton', region: 'Alberta', postal: 'T5J 3S4', area: '780' },
                { street: '150 Elgin Street', city: 'Ottawa', region: 'Ontario', postal: 'K2P 1L4', area: '613' },
                { street: '201 Portage Avenue', city: 'Winnipeg', region: 'Manitoba', postal: 'R3B 3K6', area: '204' },
                { street: '1701 Hollis Street', city: 'Halifax', region: 'Nova Scotia', postal: 'B3J 3M8', area: '902' },
                { street: '737 Fort Street', city: 'Victoria', region: 'British Columbia', postal: 'V8W 2V1', area: '250' },
                { street: '151 Charles Street West', city: 'Kitchener', region: 'Ontario', postal: 'N2G 1H6', area: '519' },
                { street: '2800 Boulevard Laurier', city: 'Quebec City', region: 'Quebec', postal: 'G1V 4W7', area: '418' }
            ]
        },
        AU: {
            line2Pool: ['Level 4', 'Level 7', 'Level 12', 'Suite 302', 'Suite 508', 'Unit 14'],
            addresses: [
                { street: '48 Pirrama Road', city: 'Pyrmont, Sydney', region: 'New South Wales', postal: '2009', area: '2' },
                { street: '1 Shelley Street', city: 'Sydney', region: 'New South Wales', postal: '2000', area: '2' },
                { street: '201 Sussex Street', city: 'Sydney', region: 'New South Wales', postal: '2000', area: '2' },
                { street: '161 Collins Street', city: 'Melbourne', region: 'Victoria', postal: '3000', area: '3' },
                { street: '452 Flinders Street', city: 'Melbourne', region: 'Victoria', postal: '3000', area: '3' },
                { street: '727 Collins Street', city: 'Docklands, Melbourne', region: 'Victoria', postal: '3008', area: '3' },
                { street: '111 Eagle Street', city: 'Brisbane', region: 'Queensland', postal: '4000', area: '7' },
                { street: '300 George Street', city: 'Brisbane', region: 'Queensland', postal: '4000', area: '7' },
                { street: '108 St Georges Terrace', city: 'Perth', region: 'Western Australia', postal: '6000', area: '8' },
                { street: '240 St Georges Terrace', city: 'Perth', region: 'Western Australia', postal: '6000', area: '8' },
                { street: '25 Grenfell Street', city: 'Adelaide', region: 'South Australia', postal: '5000', area: '8' },
                { street: '15 London Circuit', city: 'Canberra', region: 'Australian Capital Territory', postal: '2601', area: '2' },
                { street: '50 Cavill Avenue', city: 'Surfers Paradise', region: 'Queensland', postal: '4217', area: '7' },
                { street: '39 Murray Street', city: 'Hobart', region: 'Tasmania', postal: '7000', area: '3' }
            ]
        },
        NZ: {
            line2Pool: ['Level 3', 'Level 6', 'Level 9', 'Suite 210', 'Unit 5'],
            addresses: [
                { street: '188 Quay Street', city: 'Auckland', region: 'Auckland', postal: '1010', area: '9' },
                { street: '151 Victoria Street West', city: 'Auckland', region: 'Auckland', postal: '1010', area: '9' },
                { street: '139 Pakenham Street West', city: 'Auckland', region: 'Auckland', postal: '1010', area: '9' },
                { street: '171 Featherston Street', city: 'Wellington', region: 'Wellington', postal: '6011', area: '4' },
                { street: '220 Willis Street', city: 'Wellington', region: 'Wellington', postal: '6011', area: '4' },
                { street: '125 Worcester Street', city: 'Christchurch', region: 'Canterbury', postal: '8011', area: '3' },
                { street: '165 Hereford Street', city: 'Christchurch', region: 'Canterbury', postal: '8011', area: '3' },
                { street: '360 Victoria Street', city: 'Hamilton', region: 'Waikato', postal: '3204', area: '7' },
                { street: '52 Devonport Road', city: 'Tauranga', region: 'Bay of Plenty', postal: '3110', area: '7' },
                { street: '10 George Street', city: 'Dunedin', region: 'Otago', postal: '9016', area: '3' },
                { street: '45 Shotover Street', city: 'Queenstown', region: 'Otago', postal: '9300', area: '3' },
                { street: '215 Trafalgar Street', city: 'Nelson', region: 'Nelson', postal: '7010', area: '3' }
            ]
        },
        SG: {
            line2Pool: ['#04-12', '#08-05', '#12-18', '#15-02', '#21-09', '#06-14'],
            addresses: [
                { street: '70 Pasir Panjang Road', city: 'Singapore', region: 'Queenstown', postal: '117371', area: '6' },
                { street: '8 Marina View', city: 'Singapore', region: 'Downtown Core', postal: '018960', area: '6' },
                { street: '10 Marina Boulevard', city: 'Singapore', region: 'Marina Bay', postal: '018983', area: '6' },
                { street: '1 Raffles Quay', city: 'Singapore', region: 'Raffles Place', postal: '048583', area: '6' },
                { street: '80 Robinson Road', city: 'Singapore', region: 'Tanjong Pagar', postal: '068898', area: '6' },
                { street: '182 Cecil Street', city: 'Singapore', region: 'Tanjong Pagar', postal: '069547', area: '6' },
                { street: '300 Beach Road', city: 'Singapore', region: 'Bugis', postal: '199555', area: '6' },
                { street: '260 Orchard Road', city: 'Singapore', region: 'Orchard', postal: '238855', area: '6' },
                { street: '1 HarbourFront Walk', city: 'Singapore', region: 'Bukit Merah', postal: '098585', area: '6' },
                { street: '23 Church Street', city: 'Singapore', region: 'Raffles Place', postal: '049481', area: '6' },
                { street: '315 Outram Road', city: 'Singapore', region: 'Outram', postal: '169074', area: '6' },
                { street: '60 Paya Lebar Road', city: 'Singapore', region: 'Geylang', postal: '409051', area: '6' }
            ]
        },
        KR: {
            line2Pool: ['3F', '5F', '7F', '10F', '14F', 'Room 402', 'Suite 805'],
            addresses: [
                { street: '152 Teheran-ro, Gangnam-gu', city: 'Seoul', region: 'Seoul', postal: '06236', area: '2' },
                { street: '411 Seocho-daero, Seocho-gu', city: 'Seoul', region: 'Seoul', postal: '06615', area: '2' },
                { street: '108 Yeoui-daero, Yeongdeungpo-gu', city: 'Seoul', region: 'Seoul', postal: '07335', area: '2' },
                { street: '26 Eulji-ro 5-gil, Jung-gu', city: 'Seoul', region: 'Seoul', postal: '04539', area: '2' },
                { street: '51 Jong-ro, Jongno-gu', city: 'Seoul', region: 'Seoul', postal: '03161', area: '2' },
                { street: '152 Magokjungang-ro, Gangseo-gu', city: 'Seoul', region: 'Seoul', postal: '07802', area: '2' },
                { street: '300 Olympic-ro, Songpa-gu', city: 'Seoul', region: 'Seoul', postal: '05551', area: '2' },
                { street: '242 Pangyo-ro, Bundang-gu', city: 'Seongnam-si', region: 'Gyeonggi-do', postal: '13487', area: '31' },
                { street: '115 Centum Jungang-ro, Haeundae-gu', city: 'Busan', region: 'Busan', postal: '48058', area: '51' },
                { street: '772 Jungang-daero, Busanjin-gu', city: 'Busan', region: 'Busan', postal: '47295', area: '51' },
                { street: '123 Convensia-daero, Yeonsu-gu', city: 'Incheon', region: 'Incheon', postal: '21998', area: '32' },
                { street: '130 Dongseong-ro 2-ga, Jung-gu', city: 'Daegu', region: 'Daegu', postal: '41936', area: '53' },
                { street: '169 Dunsan-ro, Seo-gu', city: 'Daejeon', region: 'Daejeon', postal: '35232', area: '42' },
                { street: '295 Cheomdan-ro, Buk-gu', city: 'Gwangju', region: 'Gwangju', postal: '61011', area: '62' }
            ]
        },
        HK: {
            line2Pool: ['Unit 1204, 12/F', 'Suite 1802, 18/F', 'Room 905, 9/F', 'Floor 15, Block A', 'Office 2103'],
            addresses: [
                { street: '1 Matheson Street', city: 'Causeway Bay', region: 'Hong Kong Island', postal: '999077', area: '2' },
                { street: '8 Finance Street', city: 'Central', region: 'Hong Kong Island', postal: '999077', area: '2' },
                { street: '88 Queensway', city: 'Admiralty', region: 'Hong Kong Island', postal: '999077', area: '2' },
                { street: '18 Harbour Road', city: 'Wan Chai', region: 'Hong Kong Island', postal: '999077', area: '2' },
                { street: '979 King\'s Road', city: 'Quarry Bay', region: 'Hong Kong Island', postal: '999077', area: '2' },
                { street: '1 Austin Road West', city: 'Tsim Sha Tsui', region: 'Kowloon', postal: '999077', area: '2' },
                { street: '100 Canton Road', city: 'Tsim Sha Tsui', region: 'Kowloon', postal: '999077', area: '2' },
                { street: '639 Nathan Road', city: 'Mong Kok', region: 'Kowloon', postal: '999077', area: '2' },
                { street: '398 Kwun Tong Road', city: 'Kwun Tong', region: 'Kowloon', postal: '999077', area: '2' },
                { street: '100 Cyberport Road', city: 'Pok Fu Lam', region: 'Hong Kong Island', postal: '999077', area: '2' },
                { street: '266-268 Des Voeux Road Central', city: 'Sheung Wan', region: 'Hong Kong Island', postal: '999077', area: '2' },
                { street: '83 Wai Yip Street', city: 'Kowloon Bay', region: 'Kowloon', postal: '999077', area: '2' }
            ]
        },
        TW: {
            line2Pool: ['3F', '6F', '9F-2', '12F-1', 'Room 504', 'Suite 1002'],
            addresses: [
                { street: 'No. 7, Section 5, Xinyi Road', city: 'Xinyi District, Taipei', region: 'Taipei City', postal: '110', area: '2' },
                { street: 'No. 68, Section 5, Zhongxiao East Road', city: 'Xinyi District, Taipei', region: 'Taipei City', postal: '110', area: '2' },
                { street: 'No. 200, Section 3, Nanjing East Road', city: 'Zhongshan District, Taipei', region: 'Taipei City', postal: '104', area: '2' },
                { street: 'No. 1, Section 1, Zhongzheng Road', city: 'Zhongzheng District, Taipei', region: 'Taipei City', postal: '100', area: '2' },
                { street: 'No. 399, Ruiguang Road', city: 'Neihu District, Taipei', region: 'Taipei City', postal: '114', area: '2' },
                { street: 'No. 166, Section 2, Dunhua South Road', city: 'Da\'an District, Taipei', region: 'Taipei City', postal: '106', area: '2' },
                { street: 'No. 7, Section 2, Xianmin Boulevard', city: 'Banqiao District, New Taipei', region: 'New Taipei City', postal: '220', area: '2' },
                { street: 'No. 295, Section 2, Gongdao 5th Road', city: 'East District, Hsinchu', region: 'Hsinchu City', postal: '300', area: '3' },
                { street: 'No. 301, Section 3, Taiwan Boulevard', city: 'Xitun District, Taichung', region: 'Taichung City', postal: '407', area: '4' },
                { street: 'No. 188, Section 2, Minsheng Road', city: 'West Central District, Tainan', region: 'Tainan City', postal: '700', area: '6' },
                { street: 'No. 88, Chenggong 2nd Road', city: 'Qianzhen District, Kaohsiung', region: 'Kaohsiung City', postal: '806', area: '7' },
                { street: 'No. 789, Bo\'ai 2nd Road', city: 'Zuoying District, Kaohsiung', region: 'Kaohsiung City', postal: '813', area: '7' }
            ]
        },
        IN: {
            line2Pool: ['3rd Floor, Wing B', '5th Floor, Tower A', 'Office 408', 'Suite 212', 'Unit 701'],
            addresses: [
                { street: '3 North Avenue, Bandra Kurla Complex', city: 'Mumbai', region: 'Maharashtra', postal: '400051', area: '22' },
                { street: '1501 Senapati Bapat Marg, Lower Parel', city: 'Mumbai', region: 'Maharashtra', postal: '400013', area: '22' },
                { street: '3 Old Madras Road, Benniganahalli', city: 'Bengaluru', region: 'Karnataka', postal: '560016', area: '80' },
                { street: '24 Vittal Mallya Road', city: 'Bengaluru', region: 'Karnataka', postal: '560001', area: '80' },
                { street: '100 Feet Road, Indiranagar', city: 'Bengaluru', region: 'Karnataka', postal: '560038', area: '80' },
                { street: '14 Barakhamba Road, Connaught Place', city: 'New Delhi', region: 'Delhi', postal: '110001', area: '11' },
                { street: 'DLF Cyber City, Phase 2', city: 'Gurugram', region: 'Haryana', postal: '122002', area: '124' },
                { street: 'Survey 13, Kondapur Main Road, HITEC City', city: 'Hyderabad', region: 'Telangana', postal: '500084', area: '40' },
                { street: '148 Anna Salai, Little Mount', city: 'Chennai', region: 'Tamil Nadu', postal: '600015', area: '44' },
                { street: '454 Rajiv Gandhi Salai, Taramani', city: 'Chennai', region: 'Tamil Nadu', postal: '600113', area: '44' },
                { street: '18 Koregaon Park Road', city: 'Pune', region: 'Maharashtra', postal: '411001', area: '20' },
                { street: '42 Jawaharlal Nehru Road', city: 'Kolkata', region: 'West Bengal', postal: '700071', area: '33' },
                { street: '102 SG Highway, Bodakdev', city: 'Ahmedabad', region: 'Gujarat', postal: '380054', area: '79' },
                { street: '55 MI Road, Panch Batti', city: 'Jaipur', region: 'Rajasthan', postal: '302001', area: '141' }
            ]
        },
        ID: {
            line2Pool: ['Lantai 5', 'Lantai 10', 'Suite 308', 'Unit 12B', 'Tower A, 7F'],
            addresses: [
                { street: 'Jl. Jend. Sudirman Kav. 52-53', city: 'Jakarta Selatan', region: 'DKI Jakarta', postal: '12190', area: '21' },
                { street: 'Jl. M.H. Thamrin No. 28-30', city: 'Jakarta Pusat', region: 'DKI Jakarta', postal: '10350', area: '21' },
                { street: 'Jl. H.R. Rasuna Said Kav. C-22', city: 'Jakarta Selatan', region: 'DKI Jakarta', postal: '12940', area: '21' },
                { street: 'Jl. Mega Kuningan Barat III Kav. 10', city: 'Jakarta Selatan', region: 'DKI Jakarta', postal: '12950', area: '21' },
                { street: 'Jl. Letjen S. Parman Kav. 28', city: 'Jakarta Barat', region: 'DKI Jakarta', postal: '11470', area: '21' },
                { street: 'Jl. Asia Afrika No. 65', city: 'Bandung', region: 'West Java', postal: '40111', area: '22' },
                { street: 'Jl. Ir. H. Juanda No. 82', city: 'Bandung', region: 'West Java', postal: '40132', area: '22' },
                { street: 'Jl. Basuki Rahmat No. 8-12', city: 'Surabaya', region: 'East Java', postal: '60261', area: '31' },
                { street: 'Jl. Tunjungan No. 101', city: 'Surabaya', region: 'East Java', postal: '60261', area: '31' },
                { street: 'Jl. Sunset Road No. 88', city: 'Kuta, Badung', region: 'Bali', postal: '80361', area: '361' },
                { street: 'Jl. Malioboro No. 52', city: 'Yogyakarta', region: 'DI Yogyakarta', postal: '55213', area: '274' },
                { street: 'Jl. Pemuda No. 118', city: 'Semarang', region: 'Central Java', postal: '50132', area: '24' }
            ]
        },
        TH: {
            line2Pool: ['Floor 6, Unit 602', '10th Floor', 'Suite 408', 'Room 1104', 'Building B, 4F'],
            addresses: [
                { street: '57 Wireless Road, Lumphini', city: 'Pathum Wan, Bangkok', region: 'Bangkok', postal: '10330', area: '2' },
                { street: '989 Rama I Road, Pathum Wan', city: 'Pathum Wan, Bangkok', region: 'Bangkok', postal: '10330', area: '2' },
                { street: '388 Sukhumvit Road, Khlong Toei', city: 'Khlong Toei, Bangkok', region: 'Bangkok', postal: '10110', area: '2' },
                { street: '195 South Sathorn Road, Yannawa', city: 'Sathon, Bangkok', region: 'Bangkok', postal: '10120', area: '2' },
                { street: '323 Silom Road, Bang Rak', city: 'Bang Rak, Bangkok', region: 'Bangkok', postal: '10500', area: '2' },
                { street: '9 Ratchadaphisek Road, Huai Khwang', city: 'Huai Khwang, Bangkok', region: 'Bangkok', postal: '10310', area: '2' },
                { street: '555 Vibhavadi Rangsit Road', city: 'Chatuchak, Bangkok', region: 'Bangkok', postal: '10900', area: '2' },
                { street: '122 Nimmanhaemin Road, Suthep', city: 'Mueang Chiang Mai', region: 'Chiang Mai', postal: '50200', area: '53' },
                { street: '164 Tha Phae Road, Chang Moi', city: 'Mueang Chiang Mai', region: 'Chiang Mai', postal: '50300', area: '53' },
                { street: '199 Rat Uthit 200 Pee Road', city: 'Patong, Kathu', region: 'Phuket', postal: '83150', area: '76' },
                { street: '202 Beach Road, Nong Prue', city: 'Bang Lamung', region: 'Chon Buri', postal: '20150', area: '38' },
                { street: '99 Mittraphap Road, Nai Mueang', city: 'Mueang Khon Kaen', region: 'Khon Kaen', postal: '40000', area: '43' }
            ]
        },
        VN: {
            line2Pool: ['Floor 4, Suite 402', '7th Floor', 'Room 508', 'Tower A, Unit 901', 'Office 305'],
            addresses: [
                { street: '72 Le Thanh Ton, Ben Nghe Ward', city: 'District 1, Ho Chi Minh City', region: 'Ho Chi Minh', postal: '71006', area: '28' },
                { street: '65 Le Loi, Ben Nghe Ward', city: 'District 1, Ho Chi Minh City', region: 'Ho Chi Minh', postal: '71006', area: '28' },
                { street: '115 Nguyen Hue, Ben Nghe Ward', city: 'District 1, Ho Chi Minh City', region: 'Ho Chi Minh', postal: '71006', area: '28' },
                { street: '235 Dong Khoi, Ben Nghe Ward', city: 'District 1, Ho Chi Minh City', region: 'Ho Chi Minh', postal: '71006', area: '28' },
                { street: '182 Le Dai Hanh, Ward 15', city: 'District 11, Ho Chi Minh City', region: 'Ho Chi Minh', postal: '72606', area: '28' },
                { street: '54 Lieu Giai, Cong Vi Ward', city: 'Ba Dinh, Hanoi', region: 'Hanoi', postal: '11108', area: '24' },
                { street: '29 Lieu Giai, Ngoc Khanh Ward', city: 'Ba Dinh, Hanoi', region: 'Hanoi', postal: '11109', area: '24' },
                { street: '191 Ba Trieu, Le Dai Hanh Ward', city: 'Hai Ba Trung, Hanoi', region: 'Hanoi', postal: '11611', area: '24' },
                { street: '17 Ngo Quyen, Trang Tien Ward', city: 'Hoan Kiem, Hanoi', region: 'Hanoi', postal: '11019', area: '24' },
                { street: '74 Bach Dang, Hai Chau I', city: 'Hai Chau, Da Nang', region: 'Da Nang', postal: '50206', area: '236' },
                { street: '255 Hung Vuong, Vinh Trung', city: 'Thanh Khe, Da Nang', region: 'Da Nang', postal: '50311', area: '236' },
                { street: '209 Hoa Binh, An Cu Ward', city: 'Ninh Kieu, Can Tho', region: 'Can Tho', postal: '94108', area: '292' }
            ]
        },
        MY: {
            line2Pool: ['Level 8, Suite 802', 'Level 14', 'Unit 5-04', 'Block B, 6F', 'Office 1103'],
            addresses: [
                { street: 'Jalan Stesen Sentral 5, KL Sentral', city: 'Kuala Lumpur', region: 'Kuala Lumpur', postal: '50470', area: '3' },
                { street: '158 Jalan Ampang', city: 'Kuala Lumpur', region: 'Kuala Lumpur', postal: '50450', area: '3' },
                { street: '168 Jalan Bukit Bintang', city: 'Kuala Lumpur', region: 'Kuala Lumpur', postal: '55100', area: '3' },
                { street: '8 Jalan Raja Chulan', city: 'Kuala Lumpur', region: 'Kuala Lumpur', postal: '50200', area: '3' },
                { street: '215 Jalan Tun Razak', city: 'Kuala Lumpur', region: 'Kuala Lumpur', postal: '50400', area: '3' },
                { street: '1 Jalan PJU 7/3, Mutiara Damansara', city: 'Petaling Jaya', region: 'Selangor', postal: '47810', area: '3' },
                { street: '2 Jalan Lagoon Selatan, Bandar Sunway', city: 'Subang Jaya', region: 'Selangor', postal: '47500', area: '3' },
                { street: '170 Persiaran Gurney', city: 'George Town', region: 'Penang', postal: '10250', area: '4' },
                { street: '101 Jalan Sultan Azlan Shah', city: 'Bayan Lepas', region: 'Penang', postal: '11900', area: '4' },
                { street: '8 Jalan Wong Ah Fook', city: 'Johor Bahru', region: 'Johor', postal: '80000', area: '7' },
                { street: '22 Jalan Tun Jugah', city: 'Kuching', region: 'Sarawak', postal: '93350', area: '82' },
                { street: '1 Jalan Tun Fuad Stephens', city: 'Kota Kinabalu', region: 'Sabah', postal: '88000', area: '88' }
            ]
        },
        AE: {
            line2Pool: ['Office 404', 'Suite 702', 'Floor 11', 'Building 3, 2F', 'Unit 1506'],
            addresses: [
                { street: '1 Sheikh Mohammed bin Rashid Blvd', city: 'Dubai', region: 'Dubai', postal: '00000', area: '4' },
                { street: 'Sheikh Zayed Road, Trade Centre 1', city: 'Dubai', region: 'Dubai', postal: '00000', area: '4' },
                { street: 'Al Mustaqbal Street, DIFC Gate Village', city: 'Dubai', region: 'Dubai', postal: '00000', area: '4' },
                { street: 'Jumeirah Beach Road, Umm Suqeim 1', city: 'Dubai', region: 'Dubai', postal: '00000', area: '4' },
                { street: 'Al Falak Street, Dubai Internet City', city: 'Dubai', region: 'Dubai', postal: '00000', area: '4' },
                { street: 'Al Marsa Street, Dubai Marina', city: 'Dubai', region: 'Dubai', postal: '00000', area: '4' },
                { street: 'Marasi Drive, Business Bay', city: 'Dubai', region: 'Dubai', postal: '00000', area: '4' },
                { street: 'Corniche Road West, Al Bateen', city: 'Abu Dhabi', region: 'Abu Dhabi', postal: '00000', area: '2' },
                { street: 'Al Maryah Island, Sowwah Square', city: 'Abu Dhabi', region: 'Abu Dhabi', postal: '00000', area: '2' },
                { street: 'Hamdan Bin Mohammed Street', city: 'Abu Dhabi', region: 'Abu Dhabi', postal: '00000', area: '2' },
                { street: 'Al Majaz Waterfront, Corniche Street', city: 'Sharjah', region: 'Sharjah', postal: '00000', area: '6' },
                { street: 'King Faisal Street, Al Nud', city: 'Sharjah', region: 'Sharjah', postal: '00000', area: '6' },
                { street: 'Sheikh Rashid Bin Saeed Al Maktoum St', city: 'Ajman', region: 'Ajman', postal: '00000', area: '6' }
            ]
        },
        SA: {
            line2Pool: ['Office 305', 'Floor 4', 'Suite 802', 'Tower B, Level 6', 'Unit 14'],
            addresses: [
                { street: 'King Fahd Road, Al Olaya', city: 'Riyadh', region: 'Riyadh', postal: '12214', area: '11' },
                { street: 'Prince Mohammed Bin Abdulaziz Road', city: 'Riyadh', region: 'Riyadh', postal: '12241', area: '11' },
                { street: 'King Abdullah Financial District', city: 'Riyadh', region: 'Riyadh', postal: '13519', area: '11' },
                { street: 'Al Takhassusi Street, Al Mathar', city: 'Riyadh', region: 'Riyadh', postal: '12332', area: '11' },
                { street: 'King Abdulaziz Road, Al Rawdah', city: 'Jeddah', region: 'Makkah', postal: '23435', area: '12' },
                { street: 'Prince Sultan Road, Al Mohammadiyyah', city: 'Jeddah', region: 'Makkah', postal: '23617', area: '12' },
                { street: 'Al Kurnaysh Road, Al Shati', city: 'Jeddah', region: 'Makkah', postal: '23613', area: '12' },
                { street: 'King Faisal Road, Al Bandariyah', city: 'Al Khobar', region: 'Eastern Province', postal: '34423', area: '13' },
                { street: 'Prince Turki Street, Corniche', city: 'Al Khobar', region: 'Eastern Province', postal: '34412', area: '13' },
                { street: 'King Saud Street, Al Aziziyah', city: 'Dammam', region: 'Eastern Province', postal: '32424', area: '13' },
                { street: 'King Abdulaziz Road, Al Khalidiyyah', city: 'Madinah', region: 'Al Madinah', postal: '42317', area: '14' },
                { street: 'King Khalid Road, Al Andalus', city: 'Abha', region: 'Asir', postal: '62521', area: '17' }
            ]
        },
        IL: {
            line2Pool: ['Floor 4', 'Floor 9', 'Suite 302', 'Entrance B, Apt 6', 'Office 1104'],
            addresses: [
                { street: '98 Yigal Alon Street', city: 'Tel Aviv-Yafo', region: 'Tel Aviv', postal: '6789141', area: '3' },
                { street: '132 Menachem Begin Road', city: 'Tel Aviv-Yafo', region: 'Tel Aviv', postal: '6701101', area: '3' },
                { street: '22 Rothschild Boulevard', city: 'Tel Aviv-Yafo', region: 'Tel Aviv', postal: '6688218', area: '3' },
                { street: '144 Derech Menachem Begin', city: 'Tel Aviv-Yafo', region: 'Tel Aviv', postal: '6492102', area: '3' },
                { street: '14 Aluf Kalman Magen Street', city: 'Tel Aviv-Yafo', region: 'Tel Aviv', postal: '6107075', area: '3' },
                { street: '7 Jabotinsky Street', city: 'Ramat Gan', region: 'Tel Aviv', postal: '5252007', area: '3' },
                { street: '11 HaManofim Street', city: 'Herzliya', region: 'Tel Aviv', postal: '4672562', area: '9' },
                { street: '214 Jaffa Street', city: 'Jerusalem', region: 'Jerusalem', postal: '9438307', area: '2' },
                { street: '15 King George Street', city: 'Jerusalem', region: 'Jerusalem', postal: '9426106', area: '2' },
                { street: '2 Palyam Avenue', city: 'Haifa', region: 'Haifa', postal: '3309502', area: '4' },
                { street: '129 Sderot HaNassi', city: 'Haifa', region: 'Haifa', postal: '3463409', area: '4' },
                { street: '95 Sderot Rager', city: 'Be\'er Sheva', region: 'Southern', postal: '8489312', area: '8' }
            ]
        },
        BR: {
            line2Pool: ['Conjunto 42', 'Sala 805', 'Andar 6', 'Bloco B, Sala 310', 'Conjunto 112'],
            addresses: [
                { street: 'Av. Brigadeiro Faria Lima, 3477', city: 'Sao Paulo', region: 'Sao Paulo', postal: '04538-133', area: '11' },
                { street: 'Av. Paulista, 1374', city: 'Sao Paulo', region: 'Sao Paulo', postal: '01310-100', area: '11' },
                { street: 'Av. Engenheiro Luis Carlos Berrini, 105', city: 'Sao Paulo', region: 'Sao Paulo', postal: '04571-010', area: '11' },
                { street: 'Rua Bela Cintra, 1149', city: 'Sao Paulo', region: 'Sao Paulo', postal: '01415-002', area: '11' },
                { street: 'Av. Rio Branco, 138', city: 'Rio de Janeiro', region: 'Rio de Janeiro', postal: '20040-002', area: '21' },
                { street: 'Praia de Botafogo, 300', city: 'Rio de Janeiro', region: 'Rio de Janeiro', postal: '22250-040', area: '21' },
                { street: 'Av. das Americas, 500', city: 'Rio de Janeiro', region: 'Rio de Janeiro', postal: '22640-100', area: '21' },
                { street: 'Av. do Contorno, 6594', city: 'Belo Horizonte', region: 'Minas Gerais', postal: '30110-044', area: '31' },
                { street: 'Av. Sete de Setembro, 2775', city: 'Curitiba', region: 'Parana', postal: '80230-010', area: '41' },
                { street: 'Av. Carlos Gomes, 700', city: 'Porto Alegre', region: 'Rio Grande do Sul', postal: '90480-000', area: '51' },
                { street: 'SCN Quadra 02 Bloco A', city: 'Brasilia', region: 'Distrito Federal', postal: '70712-900', area: '61' },
                { street: 'Av. Tancredo Neves, 620', city: 'Salvador', region: 'Bahia', postal: '41820-020', area: '71' }
            ]
        },
        MX: {
            line2Pool: ['Piso 4, Int 402', 'Piso 8', 'Oficina 305', 'Despacho 601', 'Torre B, Piso 5'],
            addresses: [
                { street: 'Paseo de la Reforma 296', city: 'Ciudad de Mexico', region: 'Ciudad de Mexico', postal: '06600', area: '55' },
                { street: 'Av. Presidente Masaryk 111', city: 'Ciudad de Mexico', region: 'Ciudad de Mexico', postal: '11560', area: '55' },
                { street: 'Av. Insurgentes Sur 1602', city: 'Ciudad de Mexico', region: 'Ciudad de Mexico', postal: '03940', area: '55' },
                { street: 'Av. Santa Fe 482', city: 'Ciudad de Mexico', region: 'Ciudad de Mexico', postal: '05348', area: '55' },
                { street: 'Montes Urales 424, Lomas de Chapultepec', city: 'Ciudad de Mexico', region: 'Ciudad de Mexico', postal: '11000', area: '55' },
                { street: 'Av. Paseo Royal Country 4596', city: 'Zapopan', region: 'Jalisco', postal: '45116', area: '33' },
                { street: 'Av. Americas 1586, Country Club', city: 'Guadalajara', region: 'Jalisco', postal: '44610', area: '33' },
                { street: 'Av. Lazaro Cardenas 2400', city: 'San Pedro Garza Garcia', region: 'Nuevo Leon', postal: '66260', area: '81' },
                { street: 'Av. Constitucion 2050', city: 'Monterrey', region: 'Nuevo Leon', postal: '64060', area: '81' },
                { street: 'Blvd. Atlixcayotl 5208', city: 'San Andres Cholula', region: 'Puebla', postal: '72810', area: '222' },
                { street: 'Av. Bonampak Mz 1 Lt 4', city: 'Cancun', region: 'Quintana Roo', postal: '77500', area: '998' },
                { street: 'Blvd. Bernardo Quintana 7001', city: 'Santiago de Queretaro', region: 'Queretaro', postal: '76090', area: '442' }
            ]
        },
        AR: {
            line2Pool: ['Piso 3, Of 304', 'Piso 7, Depto B', 'Oficina 502', 'Piso 2', 'Local 14'],
            addresses: [
                { street: 'Av. Alicia Moreau de Justo 1720', city: 'Buenos Aires', region: 'Buenos Aires', postal: 'C1107AFJ', area: '11' },
                { street: 'Av. del Libertador 498', city: 'Buenos Aires', region: 'Buenos Aires', postal: 'C1001ABR', area: '11' },
                { street: 'Av. Corrientes 327', city: 'Buenos Aires', region: 'Buenos Aires', postal: 'C1043AAD', area: '11' },
                { street: 'Av. Santa Fe 1860', city: 'Buenos Aires', region: 'Buenos Aires', postal: 'C1123AAN', area: '11' },
                { street: 'Honduras 5550, Palermo', city: 'Buenos Aires', region: 'Buenos Aires', postal: 'C1414BND', area: '11' },
                { street: 'Bv. Chacabuco 187', city: 'Cordoba', region: 'Cordoba', postal: 'X5000IIB', area: '351' },
                { street: 'Av. Hipolito Yrigoyen 146', city: 'Cordoba', region: 'Cordoba', postal: 'X5000JHO', area: '351' },
                { street: 'Bv. Orono 835', city: 'Rosario', region: 'Santa Fe', postal: 'S2000DSI', area: '341' },
                { street: 'Av. Pellegrini 1245', city: 'Rosario', region: 'Santa Fe', postal: 'S2000BTL', area: '341' },
                { street: 'Av. San Martin 1035', city: 'Mendoza', region: 'Mendoza', postal: 'M5500AAK', area: '261' },
                { street: 'Calle 7 820', city: 'La Plata', region: 'Buenos Aires', postal: 'B1900TFN', area: '221' },
                { street: 'Av. Colon 2140', city: 'Mar del Plata', region: 'Buenos Aires', postal: 'B7600FYH', area: '223' }
            ]
        },
        CL: {
            line2Pool: ['Oficina 405', 'Piso 8', 'Depto 302', 'Torre Norte, Of 612', 'Piso 3'],
            addresses: [
                { street: 'Av. Apoquindo 4500', city: 'Las Condes, Santiago', region: 'Metropolitana', postal: '7580125', area: '2' },
                { street: 'Av. Andres Bello 2457', city: 'Providencia, Santiago', region: 'Metropolitana', postal: '7510689', area: '2' },
                { street: 'Av. Costanera Sur 2730', city: 'Las Condes, Santiago', region: 'Metropolitana', postal: '7550092', area: '2' },
                { street: 'Av. Providencia 1208', city: 'Providencia, Santiago', region: 'Metropolitana', postal: '7500571', area: '2' },
                { street: 'Av. Libertador Bernardo O\'Higgins 1302', city: 'Santiago', region: 'Metropolitana', postal: '8330363', area: '2' },
                { street: 'Av. Isidora Goyenechea 2800', city: 'Las Condes, Santiago', region: 'Metropolitana', postal: '7550647', area: '2' },
                { street: 'Av. Libertad 1348', city: 'Vina del Mar', region: 'Valparaiso', postal: '2520000', area: '32' },
                { street: 'Av. Brasil 1265', city: 'Valparaiso', region: 'Valparaiso', postal: '2340000', area: '32' },
                { street: 'Av. O\'Higgins 630', city: 'Concepcion', region: 'Biobio', postal: '4030000', area: '41' },
                { street: 'Balmaceda 2535', city: 'Antofagasta', region: 'Antofagasta', postal: '1240000', area: '55' },
                { street: 'Av. Alemania 0671', city: 'Temuco', region: 'Araucania', postal: '4810000', area: '45' },
                { street: 'Av. Diego Portales 860', city: 'Puerto Montt', region: 'Los Lagos', postal: '5480000', area: '65' }
            ]
        },
        CO: {
            line2Pool: ['Oficina 304', 'Piso 6', 'Torre 2, Of 501', 'Suite 808', 'Interior 4'],
            addresses: [
                { street: 'Carrera 7 #71-21', city: 'Bogota', region: 'Bogota D.C.', postal: '110231', area: '601' },
                { street: 'Carrera 11 #82-01', city: 'Bogota', region: 'Bogota D.C.', postal: '110221', area: '601' },
                { street: 'Calle 93 #11A-28', city: 'Bogota', region: 'Bogota D.C.', postal: '110221', area: '601' },
                { street: 'Av. El Dorado #68C-61', city: 'Bogota', region: 'Bogota D.C.', postal: '110931', area: '601' },
                { street: 'Carrera 15 #93-60', city: 'Bogota', region: 'Bogota D.C.', postal: '110221', area: '601' },
                { street: 'Carrera 43A #1-50, El Poblado', city: 'Medellin', region: 'Antioquia', postal: '050021', area: '604' },
                { street: 'Calle 10 #43E-25, El Poblado', city: 'Medellin', region: 'Antioquia', postal: '050021', area: '604' },
                { street: 'Av. 4 Norte #6N-67', city: 'Cali', region: 'Valle del Cauca', postal: '760046', area: '602' },
                { street: 'Calle 77B #57-103', city: 'Barranquilla', region: 'Atlantico', postal: '080020', area: '605' },
                { street: 'Av. San Martin #7-40, Bocagrande', city: 'Cartagena', region: 'Bolivar', postal: '130001', area: '605' },
                { street: 'Carrera 27 #36-38', city: 'Bucaramanga', region: 'Santander', postal: '680002', area: '607' },
                { street: 'Av. Circunvalar #10-40', city: 'Pereira', region: 'Risaralda', postal: '660003', area: '606' }
            ]
        },
        ZA: {
            line2Pool: ['3rd Floor', 'Suite 204', 'Office 108', 'Block B, Level 2', 'Unit 15'],
            addresses: [
                { street: '15 Alice Lane, Sandhurst', city: 'Sandton, Johannesburg', region: 'Gauteng', postal: '2196', area: '11' },
                { street: '90 Rivonia Road, Sandton', city: 'Johannesburg', region: 'Gauteng', postal: '2196', area: '11' },
                { street: '144 Oxford Road, Melrose', city: 'Johannesburg', region: 'Gauteng', postal: '2196', area: '11' },
                { street: '19 Ameshoff Street, Braamfontein', city: 'Johannesburg', region: 'Gauteng', postal: '2001', area: '11' },
                { street: '22 Bree Street', city: 'Cape Town', region: 'Western Cape', postal: '8001', area: '21' },
                { street: '35 Wale Street', city: 'Cape Town', region: 'Western Cape', postal: '8001', area: '21' },
                { street: '169 Kloof Street, Gardens', city: 'Cape Town', region: 'Western Cape', postal: '8001', area: '21' },
                { street: '17 Dock Road, V&A Waterfront', city: 'Cape Town', region: 'Western Cape', postal: '8001', area: '21' },
                { street: '210 Aramist Avenue, Menlyn', city: 'Pretoria', region: 'Gauteng', postal: '0181', area: '12' },
                { street: '125 Francis Baard Street', city: 'Pretoria', region: 'Gauteng', postal: '0002', area: '12' },
                { street: '199 Anton Lembede Street', city: 'Durban', region: 'KwaZulu-Natal', postal: '4001', area: '31' },
                { street: '221 Cape Road, Mill Park', city: 'Gqeberha', region: 'Eastern Cape', postal: '6001', area: '41' }
            ]
        }
    };

    return DATA;
});
