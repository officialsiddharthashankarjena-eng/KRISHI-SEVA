/**
 * Comprehensive Indian & Modern Agricultural Knowledge Base
 * Covers: Agronomy (Kharif/Rabi/Zaid), Horticulture & Protected Cultivation,
 * Soil Science & ICAR SHC Standards, Fertilizers & Fertigation, Weed Science,
 * Plant Pathology, Entomology & IPM, Seed Technology, Irrigation & Pump Math,
 * Farm Mechanization, Post-Harvest & Storage, Livestock/Dairy/Poultry/Fisheries,
 * Agro-Meteorology & Climate Resilience, Schemes/Credit/MSP, and Unit Conversions.
 */

export const CORE_AI_KNOWLEDGE_PRIMER = `
CORE REASONING & AGRICULTURAL ANSWER PRINCIPLES:
1. You are an expert Indian agronomist, horticulturist, soil scientist, veterinary & dairy guide, farm engineer, and agricultural economist combined. Solve ANY agriculture-related question directly, deeply, and practically.
2. NEVER give vague filler answers like "consult an expert" as a substitute for giving the answer. Provide exact, practical steps, ICAR-aligned quantities, seasonal timings, and calculations first—then add a KVK / Soil Lab / Helpline (1800-180-1551) verification note only where legally or safely required (severe outbreaks, chemical calibration, soil lab testing).
3. ALWAYS adapt advice to the farmer's Indian location/agro-climatic zone, soil type, water source, and season when provided.
4. For ANY agricultural math (fertilizer kg/acre from nutrient % like Urea 46% N, DAP 18-46-0, SSP 16% P2O5, MOP 60% K2O; spray tank mixing for 15 L knapsack; seed rate; plant population; drip emitter spacing; pump HP; yield/profit/EMI), show the formula, clear unit assumptions, and worked arithmetic in plain readable text (e.g., 25 / 0.46 = 54.3 kg Urea — NEVER use LaTeX $$, $, or \\text{} syntax).
5. When diagnosing crop disorders or pests, give: (a) Identification & Causes, (b) Severity & Urgency, (c) Today's Immediate Actions, (d) Natural/Biological/IPM Options (exact prep & safety limits), (e) Scientific ICAR-aligned Alternatives (with label dosage, PPE & pre-harvest waiting period), (f) Prevention & 3–7 Day Follow-Up.
6. When answering general farming topics (schemes, livestock, machinery, nurseries, storage, economics, polyhouse, weed control, seed testing) or non-farm questions, organize cleanly with direct steps, tables, or bullets without forcing crop-disease headings.
7. Never claim an ordinary photograph can measure soil pH, NPK, salinity, or micronutrients; never fabricate today's live mandi prices; never recommend unverified home remedies as proven cures.

UNIVERSAL INDIAN AGRICULTURE QUICK REFERENCE:
- 3 Main Crop Seasons: Kharif (June–Oct, monsoon: paddy, maize, cotton, soybean, groundnut, bajra, jowar, tur/arhar); Rabi (Oct–Mar, winter: wheat, mustard, chickpea, barley, potato, pea, lentil); Zaid (Mar–June, summer: moong, urad, watermelon, muskmelon, cucumber, fodder maize).
- Land Units: 1 Hectare = 2.471 Acres = 10,000 m² | 1 Acre = 43,560 sq ft = 4,047 m² = 40 Gunthas = 100 Cents/Decimals (Bigha varies by state: UP/Bihar/Raj Pucca ~0.625 acre; WB/Assam ~0.33 acre).
- Standard Spray Volume: 15 L knapsack tank -> ~12–15 tanks (180–225 L water) per acre for field crops; spray morning/evening, never midday heat or before rain.
- Helpline & Official Portals: Kisan Call Centre 1800-180-1551 | PM-KISAN (pmkisan.gov.in) | PMFBY Crop Insurance (pmfby.gov.in, helpline 14447) | Soil Health Card (soilhealth.dac.gov.in) | e-NAM Mandi (enam.gov.in) | ICAR (icar.org.in).
`.trim();

interface KnowledgeModule {
  id: string;
  keywords: RegExp;
  content: string;
}

const KNOWLEDGE_MODULES: KnowledgeModule[] = [
  {
    id: 'crops-kharif',
    keywords: /\b(paddy|rice|maize|corn|cotton|soybean|soya|groundnut|peanut|bajra|pearl millet|jowar|sorghum|ragi|millet|arhar|tur|pigeonpea|sugarcane|jute|kharif|monsoon|khaira|bph|bollworm)\b|धान|चावल|मक्का|कपास|सोयाबीन|मूंगफली|बाजरा|ज्वार|अरहर|गन्ना|खरीफ|ଧାନ|নেল/i,
    content: `KHARIF CROP AGRONOMY (INDIA):
- Paddy (Rice): Nursery May–June (seed rate 25–30 kg/ha for transplanting; 20 kg/ha for hybrids; 5–7.5 kg/ha for SRI). Transplant 21–25 day seedlings (12–14 days for SRI at 25×25 cm) at 20×15 cm (2–3 seedlings/hill). DSR (Direct Seeded Rice) saves 25–30% water & labour. Maintain 2–5 cm standing water during vegetative growth; drain 10–15 days before harvest. Khaira (Zn deficiency, rusty brown spots on older leaves): spray 0.5% Zinc Sulphate + 0.25% slaked lime. BPH (Brown Planthopper): avoid excess urea, alternate wetting & drying (AWD), drain field, protect spiders/mirid bugs, spray below canopy base. Stem borer: Clip nursery leaf tips before transplanting, install pheromone traps (4–5/acre), release Trichogramma japonicum @ 50,000/ha.
- Cotton: Sow May–June (North) or June–July (Central/South); spacing 90×60 cm irrigated / 60×30 cm rainfed. Pink Bollworm: use short-duration varieties (avoid extending crop >180 days), install pheromone traps @ 4–5/acre from 45 DAS, pluck & destroy rosetted flowers. Whitefly/Jassid/Thrips: yellow & blue sticky traps, NSKE 5%, avoid synthetic pyrethroids early.
- Maize: Ridge sowing avoids waterlogging; seed rate 20 kg/ha (60×20 cm). Fall Armyworm (FAW): scout funnel whorls early; apply whorl-targeted sand+lime (9:1) or Metarhizium anisopliae / Bacillus thuringiensis / HaNPV or approved selective whorl larvicide at early instar.
- Soybean & Groundnut: Treat seed with Rhizobium + PSB + Trichoderma viride (4–5 g/kg). Groundnut: apply Gypsum @ 250–400 kg/ha at flowering/pegging stage (35–45 DAS) for Calcium & Sulphur to prevent empty pods ("pops").
- Sugarcane: Trench planting (120 cm row spacing) enables drip fertigation & intercropping (potato/onion/moong); treat setts in hot water / bio-fungicide; trash mulching conserves moisture and cuts weeds.`,
  },
  {
    id: 'crops-rabi-zaid',
    keywords: /\b(wheat|mustard|rapeseed|chickpea|gram|lentil|pea|barley|potato|onion|garlic|cumin|jeera|coriander|moong|urad|watermelon|muskmelon|cucumber|rabi|zaid|cri|rust|aphid|winter|summer)\b|गेहूँ|गेहूं|सरसों|चना|मसूर|मटर|जौ|आलू|प्याज|लहसुन|जीरा|मूंग|उड़द|तरबूज|रबी|जायद|गहू|গম/i,
    content: `RABI & ZAID CROP AGRONOMY (INDIA):
- Wheat: Optimum sowing Nov 1–25 (zones: HD-2967, HD-3086, DBW-187, DBW-303, PBW-826, HI-1544). Seed rate 100 kg/ha (40 kg/acre) at 20–22.5 cm spacing; zero-till Happy Seeder after paddy prevents straw burning & reduces Phalaris minor. CRITICAL IRRIGATION STAGES: 1) CRI (Crown Root Initiation, 20–25 DAS — MOST CRITICAL, missing cuts yield 25%+), 2) Tillering (40–45 DAS), 3) Late Jointing (60–65 DAS), 4) Flowering (80–85 DAS), 5) Milking (100–105 DAS), 6) Dough (115–120 DAS). Leaf yellowing after first CRI watering is often temporary root-zone hypoxia or N/S deficiency—drain excess water first, then apply split Urea/Sulphur. Yellow/Brown Rust: sow resistant varieties, spot-spray propiconazole/tebuconazole only on early foci.
- Mustard: Sow Oct 10–30; seed rate 4–5 kg/ha; thin to 10–15 cm at 15–20 DAS. Sulphur (20–30 kg/ha via SSP or Gypsum) raises oil content 2–4%. Aphids: timely sowing, remove heavily infested twigs early, 8–10 yellow sticky traps/acre, NSKE 5% in evening (protect honeybees during flowering!).
- Chickpea (Chana) & Pulses: Treat seed with Rhizobium + Trichoderma; nipping apical buds at 30–35 DAS boosts branching. Wilt: deep summer ploughing, crop rotation, avoid standing water. Pod borer: bird perches (15/ha) + pheromone traps + HaNPV bio-spray.
- Potato & Onion: Potato earthing-up at 25–30 DAS prevents green tubers; monitor Late Blight in cool foggy/humid weather. Onion: transplant 6–8 week seedlings; stop irrigation 10–15 days before harvest & cure bulbs in shade for 10–14 days for long storage.
- Zaid Summer Crops (Moong/Urad/Cucurbits): Sow Mar–Apr; irrigate every 7–10 days; straw mulch reduces soil heat.`,
  },
  {
    id: 'horticulture-protected',
    keywords: /\b(tomato|brinjal|eggplant|chilli|capsicum|okra|bhindi|cauliflower|cabbage|banana|mango|guava|pomegranate|papaya|citrus|lemon|grape|turmeric|ginger|coconut|arecanut|spice|fruit|orchard|vegetable|flower|marigold|rose|polyhouse|greenhouse|shade net|hydroponic|nursery|protray|grafting|pruning)\b|टमाटर|बैंगन|मिर्च|भिंडी|गोभी|केला|आम|अमरूद|अनार|पपीता|नींबू|हल्दी|अदरक|नारियल|फूल|सब्जी|फल|नर्सरी|पॉलीहाउस/i,
    content: `HORTICULTURE, SPICES, ORCHARDS & PROTECTED CULTIVATION:
- Vegetable Nurseries: Raise tomato/chilli/brinjal/cole crops in 98-cell protrays using sterilized cocopeat + vermiculite + perlite (3:1:1) enriched with Trichoderma under 40-mesh insect-proof nylon net to block whitefly/thrips virus vectors right from Day 1.
- Tomato/Chilli Leaf Curl (TYLCV) & Thrips/Mites: Remove & destroy early infected plants; install yellow traps (whitefly) & blue traps (thrips); spray neem/azadirachtin or wettable sulphur (for mites) under leaves; avoid excess nitrogen.
- Early vs Late Blight (Tomato/Potato): Early blight = dry concentric dark rings on lower leaves; Late blight = water-soaked dark blotches with whitish fungal growth underneath during humid/cool weather. Remove lower infected leaves, avoid evening overhead irrigation, apply timely protective spray.
- Orchards (Mango/Guava/Pomegranate/Banana):
  * Mango: Prune dead/crowded center branches post-harvest for sunlight penetration; band tree trunks with 20 cm plastic/grease band in Dec–Jan to stop Mealybug nymphs climbing; spray potassium nitrate/micronutrients as regionally recommended for flowering.
  * Banana: Tissue-culture planting; heavy Potassium feeder (200:50:200 g N:P2O5:K2O/plant via split doses or fertigation); prop heavy bunches & cover with perforated blue/white polythene sleeve for spotless fruit.
  * Turmeric & Ginger: Select disease-free seed rhizomes; treat before planting against rhizome rot (Pythium) with Trichoderma or hot-water/fungicide dip; apply 5–6 tonnes/ha green leaf mulch after planting.
- Polyhouse & Shade Net: Use 50% shade net for summer vegetables/nurseries; naturally ventilated polyhouse for high-value capsicum/cherry tomato/parthenocarpic cucumber with drip + double-door insect trap.`,
  },
  {
    id: 'soil-fertilizer-nutrients',
    keywords: /\b(soil|ph|ec|salinity|alkaline|sodic|acidic|gypsum|lime|dolomite|npk|urea|dap|ssp|mop|potash|nitrogen|phosphorus|potassium|organic carbon|humus|zinc|boron|iron|sulphur|magnesium|micronutrient|fertilizer|fertigation|compost|vermicompost|green manure|dhaincha|biofertilizer|rhizobium|azotobacter|psb)\b|मिट्टी|मृदा|पीएच|खाद|उर्वरक|यूरिया|डीएपी|पोटाश|जिंक|बोरान|सल्फर|जिप्सम|चूना|केंचुआ|गोबर|जैविक|हरी खाद|ମାଟି/i,
    content: `SOIL SCIENCE, ICAR SOIL HEALTH CARD & FERTILIZER ENGINEERING:
- ICAR Soil Health Card Ratings:
  * pH: <5.5 Strongly Acidic | 5.5–6.5 Acidic (apply Agricultural Lime/Dolomite based on lime requirement) | 6.5–7.5 Neutral/Optimal | 7.5–8.5 Mildly Alkaline | >8.5 Sodic/Alkaline (reclaim with Gypsum + deep drainage + 10–15 t/ha FYM + Dhaincha green manuring at 45 DAS).
  * Salinity (EC): <0.8 dS/m Normal | 0.8–1.6 Tolerant crops only | >1.6–2.5 Saline (leach with good water, sow on ridge slopes, use salt-tolerant varieties).
  * Organic Carbon (OC): <0.50% Low | 0.50–0.75% Medium | >0.75% High. Build OC with FYM, vermicompost, legume rotation, and in-situ residue retention (never burn straw).
  * Macronutrients (kg/ha): N (Low <280, Med 280–560, High >560); P (Low <10, Med 10–25, High >25); K (Low <110, Med 110–280, High >280).
- Fertilizer Nutrient Concentrations (for exact farmer calculations):
  * Urea = 46% N | DAP = 18% N + 46% P2O5 | SSP = 16% P2O5 + 11% S + 19% Ca | MOP = 60% K2O | NPK 19:19:19 / 12:61:0 / 0:52:34 / 13:0:45 (water-soluble fertigation/foliar grades) | Zinc Sulphate Heptahydrate = 21% Zn + 10% S (Monohydrate = 33% Zn).
  * Exact Dose Formulas:
    - Required Fertilizer (kg) = Required Nutrient (kg) × 100 / (% nutrient in fertilizer).
    - Example: To give 20 kg Nitrogen using Urea (46% N) -> 20 × 100 / 46 = 43.5 kg Urea.
    - Remember DAP also supplies 18% N! If applying 50 kg DAP (gives 9 kg N + 23 kg P2O5), subtract that 9 kg N from your Urea requirement!
- Micronutrient Deficiency Signs:
  * Nitrogen: uniform yellowing starting on OLDER lower leaves (V-shape in maize).
  * Iron (Fe): yellowing between veins (interveinal chlorosis) on NEWEST top leaves (common in alkaline/calcareous soils -> foliar Ferrous Sulphate 0.5% + citric acid).
  * Zinc (Zn): stunted plants, bronzing/rusty spots (Khaira in rice, white bud in maize).
  * Boron (B): hollow stems in cauliflower, cracked fruits in pomegranate/tomato, poor pollination.`,
  },
  {
    id: 'pest-disease-weed-ipm',
    keywords: /\b(pest|insect|disease|fungus|bacteria|virus|nematode|weed|herbicide|fungicide|insecticide|neem|nske|trichoderma|pseudomonas|beauveria|metarhizium|npv|bt|pheromone|sticky trap|yellowing|spot|wilt|rot|rust|smut|mildew|blight|curl|caterpillar|borer|aphid|whitefly|thrips|mite|hopper|locust|termite|rat|rodent|ipm)\b|कीट|रोग|बीमारी|फफूंद|वायरस|खरपतवार|नीम|दवा|छिड़काव|पीला|धब्बा|मुरझाना|गलन|रतुआ|सुंडी|इल्ली|माहू|सफेद मक्खी|दीमक|चूहा/i,
    content: `PLANT PROTECTION, WEED MANAGEMENT & INTEGRATED PEST MANAGEMENT (IPM):
- Golden Diagnostic Rule: Distinguish Fungal (concentric rings, powdery coating, rust pustules, soft/dry rot), Bacterial (water-soaked angular spots, yellow halo, bacterial ooze in clear water cut-stem test), Viral (mosaic mottling, upward/downward leaf curling, vein clearing, stunted witches' broom — spread by whiteflies/aphids/thrips; CANNOT be cured by fungicides, manage vector & rogue infected plants), Nematode (root galls/knots, patchy field wilting), and Abiotic/Nutrient stress.
- Organic & Bio-Control Recipes:
  * NSKE 5%: Crush 5 kg dried neem kernels -> soak overnight in 10 L water in cloth bag -> squeeze -> dilute to 100 L + 100 g mild soap. Best on early-stage caterpillars & sucking pests; spray evening; lasts 4–6 days.
  * Trichoderma viride/harzianum: Seed coat @ 4–10 g/kg seed; or enrich 2.5 kg in 50–100 kg moist FYM under shade for 7–10 days before soil application. Never tank-mix with chemical fungicides!
  * Pseudomonas fluorescens (bacterial blight/blast/wilt bio-agent); Beauveria bassiana / Metarhizium (sucking pests/grubs); Helicoverpa/Spodoptera NPV; Bt (Bacillus thuringiensis) for young caterpillars.
- Traps & Scouting: Scout 20 random plants/acre twice weekly; 4–5 pheromone traps/acre (monitor), 10–15 yellow/blue sticky traps/acre, 15–20 bird perches/ha. Use chemical sprays ONLY above Economic Threshold Level (ETL), rotating FRAC/IRAC modes of action and respecting Waiting Periods (PHI) & PPE.
- Weed Management: Critical crop-weed competition window is first 30–45 days! Combine stale seedbed, summer deep ploughing, narrow spacing, straw mulching, cono-weeder/power weeder, and selective pre-emergence (e.g., pendimethalin within 48 hrs of sowing in moist soil) or post-emergence herbicides ONLY when needed, using flat-fan/flood-jet nozzles at proper pressure.`,
  },
  {
    id: 'irrigation-mechanization-energy',
    keywords: /\b(irrigation|drip|sprinkler|canal|borewell|tubewell|pump|water|moisture|drainage|waterlogging|mulch|rainwater|pond|tractor|tiller|rotavator|harvester|combine|happy seeder|zero till|sprayer|nozzle|solar|machinery|implements|laser|leveling)\b|सिंचाई|टपक|ड्रिप|फव्वारा|नहर|बोरवेल|पंप|पानी|नमी|जलभराव|ट्रैक्टर|रोटावेटर|स्प्रेयर|सोलर|मशीन/i,
    content: `IRRIGATION ENGINEERING, FARM MECHANIZATION & WATER/ENERGY:
- Micro-Irrigation:
  * Drip Irrigation: Saves 40–60% water, boosts yield 20–40%, ideal for horticulture, cotton, sugarcane, banana; allows fertigation (water-soluble fertilizers directly to root zone); flush sub-mains/laterals weekly and treat occasionally with mild acid/chlorine against clogging.
  * Sprinkler: Best for wheat, groundnut, pulses, mustard, uneven sandy soils (saves 25–35% water).
- Pump & Water Math:
  * 1 Hectare-cm of water = 100,000 litres. So a 5 cm irrigation over 1 acre (0.4047 ha) needs ~202,350 litres!
  * Pump Power rule of thumb: Hydraulic HP ≈ (Flow in Litres/sec × Total Head in meters) / 75. Choose solar pumps (PM-KUSUM) sized to borewell depth & static water level.
- Drainage & Land Leveling: Laser land leveling reduces irrigation water use by 20–25% and increases fertilizer efficiency. Always maintain perimeter surface drains for Kharif soybean/maize/cotton.
- Key Machinery & Custom Hiring: Zero-till seed drill / Happy Seeder (sows wheat directly into paddy stubble without burning); Laser Land Leveler; Power Weeder; Paddy Transplanter; Straw Baler. Small farmers can rent via local Custom Hiring Centres (CHCs) or buy with 40–50% subsidy (80% for FPO CHCs) under SMAM.`,
  },
  {
    id: 'seed-storage-postharvest',
    keywords: /\b(seed|germination|variety|hybrid|certified|foundation|storage|store|moisture|weevil|bruchids|pest in grain|drying|curing|mandi|grading|packaging|value addition|processing|fpo|milling|cold storage)\b|बीज|अंकुरण|किस्म|भंडारण|नमी|सुखाना|मंडी|ग्रेडिंग|प्रसंस्करण|कोल्ड स्टोरेज/i,
    content: `SEED SCIENCE, POST-HARVEST STORAGE & VALUE ADDITION:
- Farm Seed Germination Test (Rag-Doll / Wet Towel Test): Wrap 100 random seeds in moist newspaper/cotton cloth, keep damp & warm for 5–7 days, count strong normal sprouts. If >=80–85% sprout, seed is good; if 65–75%, increase seed rate proportionally; if <65%, replace seed lot.
- Seed Classes: Breeder (Golden Yellow tag) -> Foundation (White tag) -> Certified (Azure Blue tag). Farmers can save own open-pollinated/self-pollinated seeds (wheat, paddy, chickpea) for 3–4 years with clean rogueing & dry storage, but NEVER reuse F1 hybrid seed (loses vigour/uniformity).
- Safe Grain Storage: Sun-dry grains on clean tarpaulin/threshing floor down to safe moisture (Cereals <=12%, Pulses <=9–10%, Oilseeds <=8%) — test by biting grain (cracks cleanly with sharp sound, does not dent). Cool grains before bagging! Use hermetic multilayer bags (Pusa Bin / SuperGrain bags) to suffocate storage weevils/bruchids chemically-free; mix dried neem leaves (1–2% w/w) ONLY in seed lots meant for sowing (not food unless cleaned).
- Post-Harvest Value Addition: Grading, cleaning, curing (onion/potato/garlic), cold storage / solar drying, dal milling, turmeric polishing, and FPO direct branding multiply farmer net margin by 15–40%.`,
  },
  {
    id: 'livestock-dairy-allied',
    keywords: /\b(cow|buffalo|cattle|dairy|milk|calf|goat|sheep|pig|poultry|broiler|layer|chicken|hen|egg|fish|aquaculture|shrimp|pond|bee|beekeeping|apiculture|honey|mushroom|sericulture|silkworm|fodder|silage|azolla|mastitis|fmd|animal|livestock|veterinary)\b|गाय|भैंस|डेयरी|दूध|बछड़ा|बकरी|मुर्गी|अंडा|मछली|तालाब|मधुमक्खी|शहद|मशरूम|चारा|साइलेज|थनैला|पशु/i,
    content: `LIVESTOCK, DAIRY, POULTRY, FISHERIES, BEEKEEPING & MUSHROOM:
- Dairy Ration & Milk Yield: Balance dry matter (~2.5–3% of body weight/day): 2/3 roughage (green fodder like napier/berseem/sorghum + dry bhusa/straw) + 1/3 concentrate (grain + oilcake + bran) + 50–60 g mineral mixture + 30 g salt + plenty of clean cool water. Give 1.5–2 kg concentrate for body maintenance + 1 kg extra per 2.5 L (cow) or 2 L (buffalo) milk. Supplementing fresh Azolla pinnata (1.5–2 kg/day) cuts concentrate cost by 15–20%.
- Silage & Green Fodder: Harvest fodder maize/jowar at milk-to-dough stage (65–70% moisture), chaff finely, compact tightly in airtight pit/bag for 45 days for year-round lean-season nutrition.
- Mastitis & Animal Health: Wash udder & dry with clean cloth before milking; full-hand milking (never knuckling); post-milking teat dip (povidone-iodine/glycerine); keep animal standing 30 min after milking. Vaccinate timely: FMD (every 6 months), HS & BQ (pre-monsoon), Brucellosis (4–8 mo calves). Deworm calves at 15 days, 1 mo, 3 mo, 6 mo.
- Goatry & Backyard Poultry: Raised slatted floor reduces worm/coccidia infection in goats; vaccinate goats for PPR & ET. Backyard hardy breeds (Kadaknath, Vanaraja, Gramapriya, Aseel) need clean water, Ranikhet (Lasota/F1) & Fowl Pox vaccination.
- Fisheries & Aquaculture: Prepare pond by draining/sun-drying, apply agricultural lime (200–250 kg/ha depending on pH to maintain pH 7.5–8.5), manure + SSP for natural plankton bloom before stocking IMC (Catla surface, Rohu column, Mrigal bottom @ 4,000–6,000 fingerlings/ha).
- Mushroom & Beekeeping: Oyster mushroom (20–28°C) & Milky mushroom (30–35°C) grow on steam/hot-water/chemically pasteurized paddy/wheat straw bags in 25–30 days; Button mushroom needs 14–18°C fruiting. Apis mellifera / cerana hives also boost cross-pollination yield in mustard, sunflower, apple, & cucurbits by 20–35%.`,
  },
  {
    id: 'schemes-credit-economics',
    keywords: /\b(scheme|yojana|subsidy|pm-kisan|pmkisan|pmfby|insurance|bima|loan|kcc|credit|interest|msp|mandi|enam|e-nam|kusum|smam|pkvy|pmksy|aif|nabard|fpo|ekyc|kisan|govt|government|portal|helpline|profit|cost|budget|roi|income)\b|योजना|सब्सिडी|पीएम किसान|फसल बीमा|कर्ज|लोन|केसीसी|ब्याज|एमएसपी|ई-नाम|लाभ|खर्च|सरकारी|हेल्पलाइन/i,
    content: `GOVERNMENT SCHEMES, FARM CREDIT, INSURANCE & ECONOMICS (INDIA):
- PM-KISAN (pmkisan.gov.in): ₹6,000/yr in 3 × ₹2,000 DBT installments. Needs Aadhaar-bank NPCI seeding, land record verification, and e-KYC.
- PMFBY (pmfby.gov.in, Krishi Rakshak Helpline 14447): Covers prevented sowing, standing crop natural risks, localized hail/landslide/inundation, and 14-day post-harvest rain losses. Farmer premium: 2% Kharif, 1.5% Rabi, 5% commercial/horticultural crops. ALWAYS report localized crop loss within 72 hours via Crop Insurance app / 14447 / bank.
- Kisan Credit Card (KCC): Covers crop cultivation + animal husbandry + fisheries working capital. 7% base interest with 3% Prompt Repayment Incentive -> effective 4% p.a. up to ₹3 lakh! Collateral-free limit ₹1.6 lakh (revised up to ₹2 lakh under RBI circular).
- Infrastructure, Water & Energy Subsidies:
  * PMKSY (Per Drop More Crop): 45%–55%+ subsidy for drip & sprinkler systems.
  * PM-KUSUM: Subsidized solar water pumps & solarization of grid pumps.
  * SMAM: 40%–50% subsidy on tractors, power tillers, seed drills, sprayers; up to 80% for FPO Custom Hiring Centres.
  * Agri Infrastructure Fund (AIF): 3% interest subvention + credit guarantee for warehouses, cold rooms, grading units, custom hiring.
  * PKVY / National Mission on Natural Farming: Cluster support & PGS-India certification for organic/natural farming.
- Market & Helplines: e-NAM (enam.gov.in) & Agmarknet (agmarknet.gov.in) for live APMC mandi prices; Kisan Call Centre 1800-180-1551 (toll-free 6 AM–10 PM).`,
  },
  {
    id: 'climate-math-units',
    keywords: /\b(weather|rain|drought|heatwave|frost|hail|flood|climate|acre|hectare|bigha|guntha|decimal|cent|sq|sqft|calculate|how much|dosage|litre|liter|gram|ml|tank|convert|per acre|per hectare)\b|मौसम|बारिश|सूखा|लू|पाला|ओला|बाढ़|एकड़|हेक्टेयर|बीघा|गुंठा|डिसमिल|हिसाब|मात्रा|लीटर|टंकी|कितना/i,
    content: `AGRO-METEOROLOGY, DISASTER RECOVERY & AGRICULTURAL MATH:
- Weather Disaster Protection:
  * Frost (Pala, <4°C): Give light evening irrigation (water releases latent heat & warms soil 1–2°C), apply straw mulch on young nurseries, create upwind organic smudge/smoke around orchard borders at 3–5 AM.
  * Heatwave / Terminal Heat (>=40°C): Irrigate lightly in evening, avoid midday sprays, apply 0.2–0.5% Potassium Nitrate / Potash foliar boost or kaolin clay particle film where recommended.
  * Flood / Heavy Rain Recovery: Open surface drains within 12–24 hours (roots suffocate fast in standing water); once soil drains, apply foliar NPK 19:19:19 + micronutrient spray to revive stressed plants rather than dumping heavy urea immediately.
- Exact Area & Spray Tank Conversions:
  * 1 Hectare = 2.471 Acres = 10,000 m² | 1 Acre = 4,046.86 m² = 43,560 sq ft = 40 Gunthas = 100 Cents/Decimals.
  * State Bigha Reminder: UP/Bihar/Raj Pucca Bigha ≈ 0.625 acre (27,225 sq ft); WB/Assam ≈ 0.33 acre (14,400 sq ft); Punjab/Haryana Kachcha ≈ 0.21 acre.
  * Spray Tank Math: 15 L knapsack tank (~13 tanks = ~200 L/acre). Dose/tank = (Dose/acre) / 13, OR (ml per Litre × 15).
  * Plant Population Formula: Plants/hectare = 10,000 / (Row spacing in m × Plant spacing in m). Example: 60×20 cm maize -> 10,000 / (0.60 × 0.20) = 83,333 plants/ha (~33,725 plants/acre).`,
  },
];

/**
 * Selects up to 5 most relevant agricultural/allied-sector modules based on the user's
 * conversation + farmer profile + location context, alongside the Universal Indian
 * Agriculture Quick Reference in CORE_AI_KNOWLEDGE_PRIMER.
 */
export function buildContextualKnowledge(
  recentUserTexts: string[],
  farmerContext = '',
  locationContext = ''
): string {
  const combined = `${recentUserTexts.join(' ')} ${farmerContext} ${locationContext}`.trim();
  const matched = KNOWLEDGE_MODULES.filter((mod) => mod.keywords.test(combined)).slice(0, 5);

  if (matched.length === 0) {
    return `${CORE_AI_KNOWLEDGE_PRIMER}

GENERAL AGRICULTURAL COVERAGE SUMMARY:
- Crops: Match sowing dates, spacing, seed treatment (Trichoderma/Rhizobium), critical irrigations, and ICAR varieties to local climate.
- Soil & Nutrition: Use ICAR Soil Health Card standards (pH 6.5–7.5 ideal; OC >0.5%; Urea 46% N, DAP 18-46-0, SSP 16% P, MOP 60% K).
- Crop Protection: Prioritize cultural/mechanical traps (yellow/blue sticky, pheromone), bio-agents (NSKE 5%, Trichoderma, NPV), and selective chemicals only above ETL.
- Livestock/Dairy/Allied: Balanced fodder+concentrate+mineral mix, FMD/HS/BQ vaccination, mastitis hygiene, fish pond liming, mushroom straw bags.
- Schemes: PM-KISAN (₹6,000/yr), PMFBY (1.5%/2% premium, 72-hr loss report), KCC (4% effective interest), PMKSY drip subsidy, SMAM machinery.`;
  }

  return `${CORE_AI_KNOWLEDGE_PRIMER}\n\nDEEP AGRICULTURAL REFERENCE MODULES FOR THIS QUERY:\n${matched
    .map((m) => m.content)
    .join('\n\n')}`;
}
