export interface StateDistrictEntry {
  state: string;
  lat: number;
  lng: number;
  agroZone: string;
  districts: Array<{
    name: string;
    lat: number;
    lng: number;
    sampleBlocks: string[];
  }>;
}

export const INDIAN_STATES_DATA: StateDistrictEntry[] = [
  {
    state: 'Punjab',
    lat: 30.901,
    lng: 75.8573,
    agroZone: 'Trans-Gangetic Plains',
    districts: [
      { name: 'Ludhiana', lat: 30.901, lng: 75.8573, sampleBlocks: ['Jagraon', 'Khanna', 'Samrala', 'Doraha'] },
      { name: 'Amritsar', lat: 31.634, lng: 74.8723, sampleBlocks: ['Ajnala', 'Baba Bakala', 'Majitha', 'Tarsikka'] },
      { name: 'Patiala', lat: 30.3398, lng: 76.3869, sampleBlocks: ['Nabha', 'Rajpura', 'Samana', 'Patran'] },
    ],
  },
  {
    state: 'Haryana',
    lat: 29.6857,
    lng: 76.9905,
    agroZone: 'Trans-Gangetic Plains',
    districts: [
      { name: 'Karnal', lat: 29.6857, lng: 76.9905, sampleBlocks: ['Assandh', 'Gharaunda', 'Indri', 'Nilokheri'] },
      { name: 'Hisar', lat: 29.1492, lng: 75.7217, sampleBlocks: ['Adampur', 'Barwala', 'Hansi', 'Narnaund'] },
    ],
  },
  {
    state: 'Uttar Pradesh',
    lat: 26.8467,
    lng: 80.9462,
    agroZone: 'Upper & Middle Gangetic Plains',
    districts: [
      { name: 'Lucknow', lat: 26.8467, lng: 80.9462, sampleBlocks: ['Bakshi Ka Talab', 'Malihabad', 'Mohanlalganj'] },
      { name: 'Varanasi', lat: 25.3176, lng: 82.9739, sampleBlocks: ['Arajiline', 'Chiraigaon', 'Pindra', 'Sevapuri'] },
      { name: 'Meerut', lat: 28.9845, lng: 77.7064, sampleBlocks: ['Daurala', 'Mawana', 'Sardhana', 'Hastinapur'] },
    ],
  },
  {
    state: 'Maharashtra',
    lat: 19.9975,
    lng: 73.7898,
    agroZone: 'Western Plateau & Hills',
    districts: [
      { name: 'Nashik', lat: 19.9975, lng: 73.7898, sampleBlocks: ['Niphad', 'Sinnar', 'Dindori', 'Igatpuri'] },
      { name: 'Pune', lat: 18.5204, lng: 73.8567, sampleBlocks: ['Baramati', 'Junnar', 'Indapur', 'Shirur'] },
      { name: 'Nagpur', lat: 21.1458, lng: 79.0882, sampleBlocks: ['Hingna', 'Kalmeshwar', 'Kamptee', 'Ramtek'] },
    ],
  },
  {
    state: 'Madhya Pradesh',
    lat: 23.2599,
    lng: 77.4126,
    agroZone: 'Central Plateau & Hills',
    districts: [
      { name: 'Sehore', lat: 23.2032, lng: 77.0844, sampleBlocks: ['Ashta', 'Budhni', 'Ichhawar', 'Nasrullaganj'] },
      { name: 'Indore', lat: 22.7196, lng: 75.8577, sampleBlocks: ['Depalpur', 'Mhow', 'Sanwer'] },
    ],
  },
  {
    state: 'Odisha',
    lat: 20.2961,
    lng: 85.8245,
    agroZone: 'East Coast Plains & Hills',
    districts: [
      { name: 'Cuttack', lat: 20.4625, lng: 85.883, sampleBlocks: ['Athagarh', 'Banki', 'Niali', 'Salipur'] },
      { name: 'Bargarh', lat: 21.3346, lng: 83.6194, sampleBlocks: ['Attabira', 'Bhatli', 'Padampur', 'Sohela'] },
      { name: 'Puri', lat: 19.8135, lng: 85.8312, sampleBlocks: ['Delang', 'Nimapada', 'Pipili', 'Satyabadi'] },
    ],
  },
  {
    state: 'West Bengal',
    lat: 23.2324,
    lng: 87.8615,
    agroZone: 'Lower Gangetic Plains',
    districts: [
      { name: 'Purba Bardhaman', lat: 23.2324, lng: 87.8615, sampleBlocks: ['Kalna', 'Katwa', 'Memari', 'Galsi'] },
      { name: 'Nadia', lat: 23.471, lng: 88.5565, sampleBlocks: ['Chakdaha', 'Krishnagar', 'Ranaghat', 'Santipur'] },
    ],
  },
  {
    state: 'Bihar',
    lat: 25.5941,
    lng: 85.1376,
    agroZone: 'Middle Gangetic Plains',
    districts: [
      { name: 'Patna', lat: 25.5941, lng: 85.1376, sampleBlocks: ['Bihta', 'Danapur', 'Masaurhi', 'Phulwari'] },
      { name: 'Muzaffarpur', lat: 26.1197, lng: 85.391, sampleBlocks: ['Bochahan', 'Kanti', 'Kurhani', 'Sakra'] },
    ],
  },
  {
    state: 'Gujarat',
    lat: 22.3072,
    lng: 73.1812,
    agroZone: 'Gujarat Plains & Hills',
    districts: [
      { name: 'Anand', lat: 22.5645, lng: 72.9289, sampleBlocks: ['Borsad', 'Petlad', 'Sojitra', 'Umreth'] },
      { name: 'Rajkot', lat: 22.3039, lng: 70.8022, sampleBlocks: ['Gondal', 'Jasdan', 'Jetpur', 'Lodhika'] },
    ],
  },
  {
    state: 'Rajasthan',
    lat: 26.9124,
    lng: 75.7873,
    agroZone: 'Western Dry & Arid Region',
    districts: [
      { name: 'Jaipur', lat: 26.9124, lng: 75.7873, sampleBlocks: ['Amber', 'Bassi', 'Chomu', 'Sanganer'] },
      { name: 'Sri Ganganagar', lat: 29.9038, lng: 73.8772, sampleBlocks: ['Anupgarh', 'Padampur', 'Raisinghnagar', 'Suratgarh'] },
    ],
  },
  {
    state: 'Karnataka',
    lat: 15.3647,
    lng: 75.124,
    agroZone: 'Southern Plateau & Hills',
    districts: [
      { name: 'Dharwad', lat: 15.4589, lng: 75.0078, sampleBlocks: ['Alnavar', 'Kalghatgi', 'Kundgol', 'Navalgund'] },
      { name: 'Mandya', lat: 12.5218, lng: 76.8951, sampleBlocks: ['Maddur', 'Malavalli', 'Pandavapura', 'Srirangapatna'] },
    ],
  },
  {
    state: 'Andhra Pradesh',
    lat: 16.3067,
    lng: 80.4365,
    agroZone: 'East Coast Plains',
    districts: [
      { name: 'Guntur', lat: 16.3067, lng: 80.4365, sampleBlocks: ['Mangalagiri', 'Ponnur', 'Prathipadu', 'Tadikonda'] },
      { name: 'East Godavari', lat: 17.0005, lng: 81.804, sampleBlocks: ['Kovvur', 'Nidadavole', 'Rajahmundry Rural'] },
    ],
  },
  {
    state: 'Telangana',
    lat: 17.9689,
    lng: 79.5941,
    agroZone: 'Southern Plateau',
    districts: [
      { name: 'Warangal', lat: 17.9689, lng: 79.5941, sampleBlocks: ['Geesugonda', 'Narsampet', 'Wardhannapet'] },
      { name: 'Nizamabad', lat: 18.6725, lng: 78.0941, sampleBlocks: ['Armoor', 'Bodhan', 'Kamareddy'] },
    ],
  },
  {
    state: 'Tamil Nadu',
    lat: 10.787,
    lng: 79.1378,
    agroZone: 'East Coast & Cauvery Delta',
    districts: [
      { name: 'Thanjavur', lat: 10.787, lng: 79.1378, sampleBlocks: ['Kumbakonam', 'Orathanadu', 'Pattukkottai', 'Thiruvaiyaru'] },
      { name: 'Coimbatore', lat: 11.0168, lng: 76.9558, sampleBlocks: ['Annur', 'Pollachi', 'Sulur', 'Thondamuthur'] },
    ],
  },
  {
    state: 'Kerala',
    lat: 10.5276,
    lng: 76.2144,
    agroZone: 'West Coast Plains & Ghats',
    districts: [
      { name: 'Palakkad', lat: 10.7867, lng: 76.6548, sampleBlocks: ['Alathur', 'Chittur', 'Ottapalam', 'Pattambi'] },
      { name: 'Wayanad', lat: 11.6854, lng: 76.132, sampleBlocks: ['Kalpetta', 'Mananthavady', 'Sulthan Bathery'] },
    ],
  },
  {
    state: 'Assam',
    lat: 26.1445,
    lng: 91.7362,
    agroZone: 'Eastern Himalayan Region',
    districts: [
      { name: 'Kamrup', lat: 26.1445, lng: 91.7362, sampleBlocks: ['Boko', 'Chhaygaon', 'Hajo', 'Rampur'] },
      { name: 'Jorhat', lat: 26.7509, lng: 94.2037, sampleBlocks: ['Baghchung', 'Kaliapani', 'Titabor'] },
    ],
  },
];

export interface GovtScheme {
  id: string;
  name: string;
  ministry: string;
  benefit: string;
  eligibility: string;
  officialUrl: string;
  category: 'Income Support' | 'Crop Insurance' | 'Soil & Water' | 'Market & Credit' | 'Organic';
}

export const VERIFIED_GOVT_SCHEMES: GovtScheme[] = [
  {
    id: 'pm-kisan',
    name: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    benefit: '₹6,000 per year in three equal ₹2,000 installments transferred directly to Aadhaar-linked bank accounts.',
    eligibility: 'Cultivable landholding farmer families (subject to exclusion criteria). e-KYC required.',
    officialUrl: 'https://pmkisan.gov.in/',
    category: 'Income Support',
  },
  {
    id: 'pmfby',
    name: 'PMFBY (Pradhan Mantri Fasal Bima Yojana)',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    benefit: 'Crop insurance covering yield losses from non-preventable natural calamities, localized risks, and post-harvest losses (2% Kharif, 1.5% Rabi farmer premium).',
    eligibility: 'Loanee and non-loanee farmers cultivating notified crops in notified areas.',
    officialUrl: 'https://pmfby.gov.in/',
    category: 'Crop Insurance',
  },
  {
    id: 'soil-health-card',
    name: 'Soil Health Card (SHC) Scheme',
    ministry: 'Department of Agriculture & Farmers Welfare',
    benefit: 'Free/subsidized laboratory testing of 12 soil parameters (N, P, K, S, pH, EC, OC, Zn, Fe, Cu, Mn, B) with crop-wise fertilizer recommendations.',
    eligibility: 'All farmers across India via local Krishi Vigyan Kendras (KVK) and State Soil Labs.',
    officialUrl: 'https://soilhealth.dac.gov.in/',
    category: 'Soil & Water',
  },
  {
    id: 'pmksy',
    name: 'PMKSY — Per Drop More Crop (Micro Irrigation)',
    ministry: 'Department of Agriculture & Farmers Welfare',
    benefit: 'Financial assistance (45%–55%+ subsidy depending on category/state) for drip and sprinkler irrigation systems.',
    eligibility: 'Farmers adopting micro-irrigation on agricultural land.',
    officialUrl: 'https://pmksy.gov.in/',
    category: 'Soil & Water',
  },
  {
    id: 'pkvy',
    name: 'PKVY (Paramparagat Krishi Vikas Yojana) & Natural Farming',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    benefit: 'Cluster-based financial support for organic inputs, PGS-India certification, and chemical-free farming adoption.',
    eligibility: 'Farmer clusters (20+ farmers / 20 hectares) adopting certified organic or natural farming.',
    officialUrl: 'https://pgsindia-ncof.gov.in/',
    category: 'Organic',
  },
  {
    id: 'enam',
    name: 'e-NAM (National Agriculture Market)',
    ministry: 'Small Farmers Agribusiness Consortium (SFAC)',
    benefit: 'Pan-India electronic trading portal linking APMC mandis for transparent price discovery and direct online payment.',
    eligibility: 'Registered farmers selling produce through e-NAM integrated mandis.',
    officialUrl: 'https://www.enam.gov.in/',
    category: 'Market & Credit',
  },
];

export interface NaturalPractice {
  id: string;
  title: string;
  category: string;
  summary: string;
  whereAppropriate: string;
  preparation: string;
  safeApplication: string;
  limitations: string;
}

export const NATURAL_FARMING_PRACTICES: NaturalPractice[] = [
  {
    id: 'nske',
    title: 'Neem Seed Kernel Extract (NSKE 5%) & Neem Oil',
    category: 'Neem-Based Pest Management',
    summary: 'Botanical antifeedant and insect growth regulator effective against early-stage chewing caterpillars, aphids, jassids, and whiteflies.',
    whereAppropriate: 'Preventive sprays or mild-to-moderate early infestation of sucking pests and young caterpillars in vegetables, cotton, and pulses.',
    preparation: 'Crush 5 kg dried neem seed kernels into powder, soak overnight in 10 litres water inside a muslin cloth bag, squeeze extract, and dilute to 100 litres with 100 g mild soap.',
    safeApplication: 'Spray during cool morning or late afternoon hours so sunlight does not degrade azadirachtin and bees are less active. Wear gloves and eye protection.',
    limitations: 'Does not knock down severe, late-instar borer outbreaks immediately; breaks down in 4–6 days in bright sun and cannot cure established fungal blights or viral diseases.',
  },
  {
    id: 'biocontrol',
    title: 'Biological Pest Control & Beneficial Insects',
    category: 'Biological Control',
    summary: 'Uses natural predators (ladybird beetles, lacewings, spiders), parasitoids (Trichogramma wasps), and microbials (Trichoderma viride, Beauveria bassiana, NPV).',
    whereAppropriate: 'Preventive seed/soil treatment against root rots (Trichoderma) and conserving natural enemies in rice, sugarcane, and cotton.',
    preparation: 'Source quality-tested bio-agents from ICAR / State Agricultural University / KVK labs with valid CFU count and expiry date.',
    safeApplication: 'Never mix Trichoderma or entomopathogenic fungi with chemical fungicides in the same tank. Apply in moist soil or evening shade.',
    limitations: 'Microbials are living organisms: excessive heat, UV radiation, dry soil, or recent chemical sprays kill them. They act slower than synthetic knockdowns during sudden outbreaks.',
  },
  {
    id: 'vermicompost',
    title: 'Composting & Vermicomposting',
    category: 'Organic Matter Management',
    summary: 'Converts crop residues and cattle dung into nutrient-rich humus using earthworms (Eisenia fetida) and aerobic microbes, improving soil structure and water retention.',
    whereAppropriate: 'All soil types—especially degraded, crusted, or sandy soils low in organic carbon (<0.5%).',
    preparation: 'Pre-decompose farm waste and cow dung for 15–20 days to remove heat before introducing earthworms in shaded beds at 40%–50% moisture.',
    safeApplication: 'Allow compost to mature completely (earthy smell, cool temperature) before field incorporation; raw or hot manure can scorch tender roots.',
    limitations: 'Vermicompost alone supplies modest N-P-K concentrations; high-yielding cereals often still need calibrated nutrient supplementation guided by a Soil Health Card.',
  },
  {
    id: 'rotation-intercrop',
    title: 'Crop Rotation, Intercropping & Mulching',
    category: 'Agro-Ecological Design',
    summary: 'Alternating cereals with legumes fixes atmospheric nitrogen and breaks soil-borne pest cycles, while organic mulching conserves soil moisture and suppresses weeds.',
    whereAppropriate: 'Rainfed and irrigated farms alike—for example, Maize + Cowpea intercropping, or Paddy followed by Chickpea/Lentil.',
    preparation: 'Select complementary root depths and maturity windows; spread 5–7 cm clean straw/dry leaves around base leaving stem collar slightly clear.',
    safeApplication: 'Avoid using crop residue from severely diseased previous plants as surface mulch to prevent carrying fungal spores into the next crop.',
    limitations: 'Heavy straw mulch in poorly drained waterlogged fields can harbor slugs or fungal collar rot during continuous monsoon rains.',
  },
  {
    id: 'ipm',
    title: 'Integrated Pest Management (IPM)',
    category: 'Balanced Crop Protection',
    summary: 'Combines resistant varieties, pheromone traps, sticky traps, field scouting, biologicals, and targeted chemical intervention only when Economic Threshold Levels (ETL) are crossed.',
    whereAppropriate: 'Recommended as the national standard across all commercial and smallholder crops to cut chemical costs by 30%–50%.',
    preparation: 'Install 4–5 pheromone traps per acre for monitoring moth flights; scout 20 random plants per acre twice weekly.',
    safeApplication: 'Follow recommended waiting periods before harvest, use personal protective gear when spraying any biopesticide or chemical, and rotate modes of action.',
    limitations: 'Requires consistent weekly field observation; ignoring ETL thresholds during rapid pest buildup can lead to avoidable yield loss.',
  },
];
