import SectorModel from '../Model/SectorModel.js';

export const OFFICIAL_20_SECTORS = [
    {
        name: 'Office of the Mayor (Kentiba Office)',
        code: 'BATI-EXEC',
        headName: 'H.E. Kentiba (Mayor of Bati)',
        email: 'kentiba@bati.gov.et',
        phone: '+251 33 666 0101',
        location: 'Executive City Hall, Main Building, Floor 3',
        description: 'Supreme executive leadership, strategic urban vision, sector oversight, inter-governmental liaison, and municipal policymaking.',
        category: 'Executive Leadership'
    },
    {
        name: 'Health & Sanitation Bureau',
        code: 'BATI-HLTH',
        headName: 'Dr. Selamawit Hailu (Director)',
        email: 'health@bati.gov.et',
        phone: '+251 33 666 0102',
        location: 'Bati Municipal Hospital & Public Health Center',
        description: 'Primary healthcare delivery, epidemic prevention, maternal-child health services, pharmacy regulations, and city-wide hygiene.',
        category: 'Public Health'
    },
    {
        name: 'Education & Capacity Building Bureau',
        code: 'BATI-EDUC',
        headName: 'Ato Mohammed Nur (Head of Education)',
        email: 'education@bati.gov.et',
        phone: '+251 33 666 0103',
        location: 'Civic Educational Complex, Bati High School Rd',
        description: 'Administration of public primary and secondary schools, teacher development, vocational training accreditation, and literacy programs.',
        category: 'Social Development'
    },
    {
        name: 'Trade, Industry & Market Development',
        code: 'BATI-TRAD',
        headName: 'W/ro Fatima Ibrahim (Bureau Head)',
        email: 'trade@bati.gov.et',
        phone: '+251 33 666 0104',
        location: 'Historic Bati Market Plaza & Commercial Hub',
        description: 'Trade licensing, business inspections, price regulation, consumer protection, and management of the world-renowned Monday Bati Market.',
        category: 'Economic Development'
    },
    {
        name: 'Agriculture & Rural Development Sector',
        code: 'BATI-AGRI',
        headName: 'Ato Ahmedin Seid (Head Agronomist)',
        email: 'agriculture@bati.gov.et',
        phone: '+251 33 666 0105',
        location: 'Agricultural Extension Station, South Bati',
        description: 'Livestock health clinics, veterinary services, crop yield advisory, pastoralist support, irrigation management, and fertilizer distribution.',
        category: 'Agriculture & Livestock'
    },
    {
        name: 'Revenues & Customs Authority',
        code: 'BATI-REVN',
        headName: 'Ato Getachew Tadesse (Chief Tax Commissioner)',
        email: 'revenue@bati.gov.et',
        phone: '+251 33 666 0106',
        location: 'Revenue Tower, Commercial Ave',
        description: 'Municipal tax collection, business tariff evaluations, customs compliance, electronic receipt enforcement, and city treasury revenue growth.',
        category: 'Finance & Taxation'
    },
    {
        name: 'Infrastructure & Urban Planning Bureau',
        code: 'BATI-INFR',
        headName: 'Eng. Dawit Tesfaye (Chief Engineer)',
        email: 'infrastructure@bati.gov.et',
        phone: '+251 33 666 0107',
        location: 'Municipal Public Works Center',
        description: 'Urban master planning, building permits, public facility construction, stormwater drainage maintenance, and street lighting engineering.',
        category: 'Urban Development'
    },
    {
        name: 'Water Supply & Sewerage Enterprise',
        code: 'BATI-WATR',
        headName: 'Eng. Zinash Assefa (General Manager)',
        email: 'water@bati.gov.et',
        phone: '+251 33 666 0108',
        location: 'Bati Municipal Water Reservoir & Treatment Works',
        description: 'Potable water purification, distribution pipeline expansion, tanker supply logistics, wastewater management, and tariff collection.',
        category: 'Utilities & Public Works'
    },
    {
        name: 'Electric & Clean Energy Sector',
        code: 'BATI-ELEC',
        headName: 'Ato Kemal Hassen (Energy Director)',
        email: 'energy@bati.gov.et',
        phone: '+251 33 666 0109',
        location: 'Utility Administration Block, Power Substation Rd',
        description: 'Grid reliability monitoring, solar street illumination initiatives, emergency power restoration, and renewable energy adoption.',
        category: 'Utilities & Energy'
    },
    {
        name: 'Transport, Roads & Traffic Management',
        code: 'BATI-TRAN',
        headName: 'Commander Negash Belay (Transport Chief)',
        email: 'transport@bati.gov.et',
        phone: '+251 33 666 0110',
        location: 'Bati Central Bus Terminal & Traffic Depot',
        description: 'Commercial vehicle inspections, cross-country bus terminal oversight, Bajaj and taxi tariff regulations, and road safety enforcement.',
        category: 'Transportation'
    },
    {
        name: 'Peace, Security & Emergency Preparedness',
        code: 'BATI-SECR',
        headName: 'Major Abate Worku (Head of Security)',
        email: 'security@bati.gov.et',
        phone: '+251 33 666 0111',
        location: 'Central Municipal Police & Civil Defense HQs',
        description: 'Community policing coordination, disaster response, fire safety services, civic order maintenance, and municipal security command.',
        category: 'Public Safety & Security'
    },
    {
        name: 'Land Administration & Municipal Cadastre',
        code: 'BATI-LAND',
        headName: 'Ato Yasin Ali (Cadastre Director)',
        email: 'land@bati.gov.et',
        phone: '+251 33 666 0112',
        location: 'Municipal Land Registry & Digital Cadastre Office',
        description: 'Land title certifications, GIS boundary demarcation, residential plot leases, commercial zoning, and property dispute arbitration.',
        category: 'Land & Real Estate'
    },
    {
        name: 'Environment, Forestry & Greenery Bureau',
        code: 'BATI-ENVT',
        headName: 'W/ro Meron Demissie (Environmental Officer)',
        email: 'environment@bati.gov.et',
        phone: '+251 33 666 0113',
        location: 'Green Legacy Nursery & Environmental Station',
        description: 'Green Legacy tree seedling propagation, urban parks development, soil conservation, climate resilience, and industrial waste audits.',
        category: 'Environmental Protection'
    },
    {
        name: 'Labor, Skills & Job Creation Sector',
        code: 'BATI-LABR',
        headName: 'Ato Fikru Mekonnen (Agency Head)',
        email: 'labor@bati.gov.et',
        phone: '+251 33 666 0114',
        location: 'Bati Youth Job Center & Enterprise Accelerator',
        description: 'Micro and small enterprise incubator grants, vocational apprentice placements, overseas labor certifications, and job market fairs.',
        category: 'Employment & Labor'
    },
    {
        name: 'Women, Children & Social Affairs Bureau',
        code: 'BATI-SOCA',
        headName: 'W/ro Aster Gebre (Bureau Head)',
        email: 'socialaffairs@bati.gov.et',
        phone: '+251 33 666 0115',
        location: 'Social Services Center, Community Hall',
        description: 'Safety net assistance for vulnerable households, child protection, women economic empowerment programs, and elderly support.',
        category: 'Social Welfare'
    },
    {
        name: 'Culture, Heritage & Tourism Bureau',
        code: 'BATI-CULT',
        headName: 'Ato Bilal Omar (Tourism Director)',
        email: 'tourism@bati.gov.et',
        phone: '+251 33 666 0116',
        location: 'Bati Cultural Museum & Visitor Center',
        description: 'Preservation of historical Bati crossroads heritage, cultural festival promotions, hotel standards auditing, and eco-tourism promotion.',
        category: 'Culture & Tourism'
    },
    {
        name: 'Youth & Sports Affairs Sector',
        code: 'BATI-SPRT',
        headName: 'Ato Solomon Tilahun (Sports Commissioner)',
        email: 'sports@bati.gov.et',
        phone: '+251 33 666 0117',
        location: 'Bati Municipal Stadium & Youth Center',
        description: 'Inter-woreda athletic tournaments, youth leadership forums, community recreation grounds maintenance, and talent scouting.',
        category: 'Youth & Athletics'
    },
    {
        name: 'Civil Registration & Vital Events Agency',
        code: 'BATI-VITA',
        headName: 'W/ro Rahel Solomon (Chief Registrar)',
        email: 'vital@bati.gov.et',
        phone: '+251 33 666 0118',
        location: 'Civil Registry & Digital ID Terminal, City Hall',
        description: 'Issuance of birth certificates, national Fayda digital ID enrollment, marriage licenses, death registrations, and resident ID cards.',
        category: 'Civil Registry'
    },
    {
        name: 'Finance & Economic Development Bureau',
        code: 'BATI-FINC',
        headName: 'Ato Eyob Teshome (Finance Director)',
        email: 'finance@bati.gov.et',
        phone: '+251 33 666 0119',
        location: 'Municipal Financial Bureau, Executive Wing',
        description: 'City budget preparation, audit oversight, capital project expenditure tracking, procurement compliance, and economic forecasts.',
        category: 'Finance & Budgeting'
    },
    {
        name: 'Public Relations, Communications & Citizen Affairs',
        code: 'BATI-PRCO',
        headName: 'Ato Tadesse Wolde (Chief Press Secretary)',
        email: 'press@bati.gov.et',
        phone: '+251 33 666 0120',
        location: 'Government Press & Media Center, City Hall',
        description: 'Official press releases, citizen grievance portal management, live broadcasting, digital civic engagement, and portal bulletins.',
        category: 'Communications & Media'
    }
];

export const seedSectorsIfEmpty = async () => {
    try {
        const count = await SectorModel.countDocuments();
        if (count >= 20) {
            return;
        }

        console.log(`Checking official 20 sectors (current count: ${count}). Seeding missing sectors...`);
        for (const sec of OFFICIAL_20_SECTORS) {
            await SectorModel.updateOne(
                { code: sec.code },
                { $set: sec },
                { upsert: true }
            );
        }
        console.log('✅ All 20 Bati City Administration sectors verified & seeded.');
    } catch (err) {
        console.error('Error auto-seeding 20 sectors:', err.message);
    }
};
