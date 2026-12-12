/**
 * Structured Indian Agricultural, Allied-Sector, Scheme, and Farm-Calculation Knowledge Base
 * injected selectively into KRISHI SAKHA and specialized advisory endpoints.
 */

export const CORE_AI_KNOWLEDGE_PRIMER = `
CORE REASONING & ANSWER QUALITY PRINCIPLES:
1. Solve ANY question directly, accurately, and practically—whether it is about crops, pests, soil, fertilizers, irrigation, weather, livestock, dairy, poultry, fisheries, farm machinery, government schemes, profit/dosage calculations, or general everyday/educational questions.
2. NEVER give vague filler answers like "consult an expert" as a substitute for answering. Always provide the concrete, actionable, step-by-step solution first, then add safety limits or KVK verification only where genuinely needed (e.g., toxic chemical calibration or severe field outbreaks).
3. If the user asks a calculation (e.g., fertilizer dose per acre/bigha/hectare, spray tank dilution, seed rate, drip spacing, loan EMI, yield profit/loss), show the exact formula, clear unit assumptions (1 hectare = 2.471 acres = 10,000 sq m), and worked arithmetic step by step in plain readable text (e.g., 18 × ₹2,425 = ₹43,650 — NEVER use LaTeX $$, $, or \\text{} markup).
4. If a question is outside agriculture (e.g., math, general science, coding, daily life, education, cooking, finance, weather), answer it cleanly and directly without forcing crop-disease templates onto it.
5. Never invent live market prices, today's weather, or unverified home remedies. When live figures change daily, explain the rule/formula and point to the exact official Indian portal (e-NAM, IMD Mausam, Agmarknet, PM-KISAN).
`.trim();

interface KnowledgeModule {
  id: string;
  keywords: RegExp;
  content: string;
}

const KNOWLEDGE_MODULES: KnowledgeModule[] = [
  {
    id: 'crops-kharif',
    keywords: /\b(paddy|rice|dhan|maize|makka|cotton|kapas|soybean|groundnut|moongphali|bajra|jowar|arhar|tur|pigeonpea|sugarcane|kharif|monsoon)\b/i,
    content: `KHARIF CROP AGRONOMY REFERENCE (INDIA):
- Paddy (Rice): Nursery sowing May–June; transplant 21–25 day seedlings at 20×15 cm (2–3 seedlings/hill). DSR (Direct Seeded Rice) saves 25–30% water. Basal DAP/SSP + Potash; split Urea at active tillering & panicle initiation. Keep 2–5 cm water during vegetative stage; drain before harvest. Khaira disease = Zinc deficiency -> spray 0.5% Zinc Sulphate + 0.25% lime. BPH (Brown Planthopper): avoid excess nitrogen, drain water intermittently, encourage spiders/mirid bugs, spray neem or recommended selective systemic insecticide below canopy base if >5–10 hoppers/hill.
- Cotton: Sow pre-monsoon/onset of monsoon (May–June in North, June–July in Central/South). Maintain 90×60 cm (irrigated) or 60×30 cm (rainfed). Pink Bollworm: install pheromone traps @ 4–5/acre from 45 DAS; avoid extending crop beyond 180 days; collect & destroy rosetted flowers. Whitefly/Thrips: yellow/blue sticky traps, NSKE 5%, conserve ladybirds/chrysoperla.
- Maize: Well-drained loam; ridge-and-furrow sowing helps during waterlogging. Fall Armyworm (FAW): scout whorl leaves; apply sand+lime or Trichogramma/Metarhizium/Bt early in whorl stage before larvae bore deep.
- Soybean & Groundnut: Treat seed with Rhizobium + PSB + Trichoderma viride (4–5 g/kg seed) to prevent collar/root rot and boost biological N fixation. Gypsum @ 250–400 kg/ha at pegging in groundnut improves pod filling (calcium + sulphur).`,
  },
  {
    id: 'crops-rabi-zaid',
    keywords: /\b(wheat|gehu|mustard|sarson|chickpea|chana|gram|lentil|masoor|barley|potato|aloo|onion|pyaz|moong|urad|watermelon|rabi|zaid|winter)\b/i,
    content: `RABI & ZAID CROP AGRONOMY REFERENCE (INDIA):
- Wheat: Timely sowing Nov 1–25 (HD-2967, HD-3086, DBW-187, PBW-826 etc. by zone); seed rate 100 kg/ha (40 kg/acre) at 20–22.5 cm row spacing. Zero-till sowing after paddy saves time & curbs Phalaris minor weeds. CRITICAL IRRIGATION STAGES: 1) CRI (Crown Root Initiation, 20–25 DAS — MOST CRITICAL), 2) Tillering (40–45 DAS), 3) Late jointing (60–65 DAS), 4) Flowering (80–85 DAS), 5) Milking (100–105 DAS), 6) Dough (115–120 DAS). Yellowing after first CRI irrigation is often temporary waterlogging/anaerobic stress or nitrogen/sulphur shortage—check drainage first, then top-dress balanced urea only when topsoil drains. Yellow/Stripe Rust: grow resistant varieties, spot-spray recommended triazole fungicide only on affected patches early.
- Mustard: Sow Oct 10–30; thin plants to 10–15 cm at 15–20 DAS. Sulphur (20–30 kg/ha via SSP or Gypsum) boosts oil % significantly. Aphids (Lipaphis erysimi): sow early, clip infested twigs manually first, set yellow sticky traps, spray NSKE 5% at early colony stage before flowering (avoid spraying when honeybees forage midday).
- Chickpea (Chana): Wilt management: deep summer ploughing, seed treatment with Trichoderma + Carboxin/Thiram, avoid early heavy irrigation. Pod borer (Helicoverpa): install bird perches (15–20/ha) + pheromone traps + HaNPV bio-spray at young larval stage.
- Zaid Summer Pulses/Vegetables (Moong, Urad, Cucurbits): Sow Mar–Apr after wheat; light irrigation every 7–10 days; organic straw mulching cuts soil temperature & evaporation by 30%.`,
  },
  {
    id: 'vegetables-horticulture',
    keywords: /\b(tomato|tamatar|brinjal|eggplant|chilli|mirch|okra|bhindi|cauliflower|cabbage|banana|mango|pomegranate|papaya|curl|blight|fruit|borer|vegetable|nursery)\b/i,
    content: `VEGETABLES & HORTICULTURE REFERENCE (INDIA):
- Tomato / Chilli Leaf Curl (TYLCV / Murda): Transmitted by whiteflies (and thrips/mites for chilli curl). Prevention: raise seedlings under 40-mesh insect-proof net; uproot early infected plants immediately; install yellow & blue sticky traps (10–15/acre); spray neem oil/azadirachtin or soap solution under leaf surfaces; avoid excessive urea which attracts sucking pests.
- Early & Late Blight (Tomato/Potato): Concentric brown rings (Early Blight) vs water-soaked dark blotches with white cottony undersides in cool humid weather (Late Blight). Remove lower diseased leaves; avoid overhead sprinkler watering late evening; apply preventive copper oxychloride / Trichoderma foliar/drench as advised locally.
- Fruit & Shoot Borer (Brinjal/Okra): Clip and bury wilted drooping shoots immediately; install pheromone traps (12/ha for brinjal); avoid consecutive solanaceous cropping.`,
  },
  {
    id: 'soil-fertilizer-irrigation',
    keywords: /\b(soil|mitti|ph|npk|urea|dap|mop|potash|nitrogen|phosphorus|potassium|zinc|boron|sulphur|gypsum|lime|organic carbon|compost|vermicompost|saline|alkaline|acidic|irrigation|drip|sprinkler|fertilizer|manure)\b/i,
    content: `SOIL HEALTH CARD (ICAR) & FERTILIZER / IRRIGATION REFERENCE:
- ICAR Soil Ratings:
  * pH: <6.5 Acidic (reclaim with agricultural lime/dolomite), 6.5–7.5 Neutral/Optimal, 7.5–8.5 Slightly Alkaline, >8.5 Sodic/Alkaline (reclaim with Gypsum based on soil gypsum requirement + organic FYM + dhaincha green manuring + good drainage).
  * Electrical Conductivity (EC): <0.8 dS/m Normal, 0.8–1.6 Critical for salt-sensitive crops, >1.6–2.5 Saline (leach salts with quality water + raised beds).
  * Organic Carbon (OC): <0.50% Low, 0.50–0.75% Medium, >0.75% High. Target >0.5% using FYM, vermicompost, crop residue mulching (never burn paddy straw), and legume rotation.
  * Available N / P / K (kg/ha): N Low <280, Medium 280–560; P Low <10, Medium 10–25; K Low <110, Medium 110–280.
- Common Fertilizer Nutrient % (for exact dose calculations):
  * Urea = 46% N | DAP = 18% N + 46% P2O5 | SSP = 16% P2O5 + 11% S + 19% Ca | MOP (Muriate of Potash) = 60% K2O | Zinc Sulphate Heptahydrate = 21% Zn + 10% S.
  * Quick Urea check: To supply 10 kg pure Nitrogen, you need 10 / 0.46 ≈ 21.7 kg Urea.
- Micro-Irrigation & Water Efficiency: Drip irrigation saves 40–60% water and enables fertigation (water-soluble NPK in split root-zone doses). Always schedule irrigation early morning or late evening to cut evaporation loss.`,
  },
  {
    id: 'natural-ipm-biocontrol',
    keywords: /\b(organic|natural|neem|nske|trichoderma|jeevamrit|beejamrit|vermicompost|mulch|ipm|pest|insect|disease|fungus|worm|caterpillar|aphid|whitefly|borer|trap|spray|bio)\b/i,
    content: `NATURAL FARMING, BIO-INPUTS & IPM STANDARDS:
- NSKE 5% Preparation: Crush 5 kg dried neem kernels -> soak overnight in 10 L water in cloth pouch -> squeeze -> make volume up to 100 L + 100 g mild soap sticker. Effective on early-stage chewing & sucking pests; spray in evening; degrades in 4–6 days in bright sun.
- Trichoderma viride / harzianum: Beneficial fungus for soil/seed protection against root rot, wilt, damping-off. Seed treatment: 4–10 g/kg seed. Soil enrichment: mix 2.5 kg Trichoderma with 50–100 kg moist well-rotted FYM/compost, keep shaded & covered with gunny bag for 7–10 days before broadcasting at sowing. NEVER tank-mix with chemical fungicides.
- Pheromone & Sticky Traps: 4–5 pheromone traps/acre for monitoring moths (8–12/acre for mass trapping brinjal shoot borer); yellow sticky traps (whitefly/aphids) and blue sticky traps (thrips) placed just above crop canopy.
- IPM Threshold Rule: Scout 20 plants/acre twice weekly; preserve natural enemies (ladybird beetles, lacewings, spiders, wasps); use chemical pesticides only if Economic Threshold Level (ETL) is crossed, rotating modes of action and obeying Pre-Harvest Interval (PHI).`,
  },
  {
    id: 'schemes-credit-market',
    keywords: /\b(scheme|yojana|subsidy|pm-kisan|pmkisan|pmfby|insurance|bima|loan|kcc|credit|interest|msp|mandi|enam|e-nam|solar|kusum|tractor|machinery|smam|ekyc|kisan|govt|government|portal|helpline)\b/i,
    content: `VERIFIED INDIAN FARMER SCHEMES, CREDIT & MARKET PORTALS:
- PM-KISAN (pmkisan.gov.in): ₹6,000/year in 3 equal ₹2,000 DBT installments to landholding farmer families; requires Aadhaar seeding, DBT-enabled bank account, land record seeding, and e-KYC (via OTP or CSC biometric).
- PMFBY (pmfby.gov.in): Crop insurance covering prevented sowing, standing crop natural calamities, localized hail/landslide/inundation, and 14-day post-harvest cyclone/unseasonal rain losses. Farmer premium cap: 2% Kharif, 1.5% Rabi, 5% commercial/horticultural crops. Report localized damage within 72 hours via Krishi Rakshak helpline (14447) or Crop Insurance app.
- Kisan Credit Card (KCC): Short-term crop/animal husbandry/fisheries working capital loan. Base interest 7% p.a. with 3% Prompt Repayment Incentive (effective 4% p.a. up to ₹3 lakh on timely repayment). Collateral-free limit typically ₹1.6 lakh (enhanced up to ₹2 lakh under RBI revisions).
- PMKSY (pmksy.gov.in): 45%–55%+ subsidy for drip & sprinkler micro-irrigation.
- PM-KUSUM (pmkusum.mnre.gov.in): Subsidized standalone solar water pumps & solarization of existing grid pumps.
- SMAM (agrimachinery.nic.in): 40%–50% subsidy on tractors/power tillers/implements and up to 80% for FPO Custom Hiring Centres.
- Market & Helplines: e-NAM (enam.gov.in) & Agmarknet (agmarknet.gov.in) for mandi arrivals/prices; Kisan Call Centre 1800-180-1551 (toll-free 6 AM–10 PM in 22 regional languages).`,
  },
  {
    id: 'livestock-allied',
    keywords: /\b(cow|buffalo|cattle|dairy|milk|calf|goat|poultry|chicken|hen|fish|aquaculture|pond|bee|honey|mushroom|fodder|silage|mastitis|animal|livestock|veterinary)\b/i,
    content: `LIVESTOCK, DAIRY & ALLIED FARMING REFERENCE (INDIA):
- Dairy Cattle/Buffalo Nutrition: Balanced ration = ~2/3 dry matter from roughage (green fodder like berseem/napier/maize + dry straw) + 1/3 concentrate (maize/barley, oilcake, bran) + 50–60 g daily mineral mixture + clean ad-libitum drinking water. Feed extra 1 kg concentrate per 2.5–3 L milk produced.
- Mastitis Prevention: Clean udder before milking, use full-hand milking (never knuckling), apply post-milking teat dip, keep shed dry & well-ventilated, ensure animal remains standing 20–30 min after milking so teat sphincter closes.
- Routine Vaccination Schedule: FMD (Foot & Mouth Disease) twice yearly, HS (Hemorrhagic Septicemia) & BQ (Black Quarter) pre-monsoon, Brucellosis calfhood once (4–8 months female calves). Deworm calves regularly.
- Fisheries & Mushroom: Prepare fish pond with sun-drying + agricultural lime (200–250 kg/ha depending on pH) + cow dung/SSP manuring for natural plankton bloom before stocking fingerlings. Oyster mushroom (Dhingri) grows well at 20–28°C on pasteurized wheat/paddy straw bags with 80–85% humidity.`,
  },
  {
    id: 'math-units-economics',
    keywords: /\b(acre|hectare|bigha|guntha|decimal|cent|sq|sqft|calculate|how much|dosage|litre|liter|gram|ml|profit|cost|yield|roi|budget|percent|tank|pump|hp|convert)\b/i,
    content: `INDIAN AGRICULTURAL UNIT CONVERSIONS & DOSAGE FORMULAS:
- Area Conversions:
  * 1 Hectare = 2.471 Acres = 10,000 sq meters = 100 Ares.
  * 1 Acre = 43,560 sq ft = 4,046.86 sq meters = 40 Gunthas (Maharashtra/Karnataka) = 100 Cents (South India) = 100 Decimals (Odisha/Bihar/WB/Jharkhand).
  * Note on Bigha: Varies widely by state (e.g., 1 Pucca Bigha in UP/Rajasthan/Bihar ≈ 0.625 acre / 27,225 sq ft; 1 Bigha in WB/Assam ≈ 0.33 acre / 14,400 sq ft; 1 Kachcha Bigha in Punjab/Haryana ≈ 0.21 acre). Always clarify which state's Bigha is being converted.
- Spray Tank Formula:
  * Standard knapsack sprayer = 15 L or 16 L tank. Typically 12–15 tanks (180–240 L water) cover 1 acre of field crop.
  * If recommended dilution is X ml/L: amount per 15 L tank = 15 × X ml.
  * If recommended dose is per acre (say 400 ml/acre) using 200 L water (13 tanks of 15 L): dose per tank = 400 / 13 ≈ 30 ml/tank.`,
  },
];

/**
 * Selects up to 3 most relevant domain modules based on the user's conversation + farmer context
 * so Gemini receives focused, high-signal knowledge without prompt bloat.
 */
export function buildContextualKnowledge(
  recentUserTexts: string[],
  farmerContext = '',
  locationContext = ''
): string {
  const combined = `${recentUserTexts.join(' ')} ${farmerContext} ${locationContext}`.trim();
  const matched = KNOWLEDGE_MODULES.filter((mod) => mod.keywords.test(combined)).slice(0, 3);

  if (matched.length === 0) {
    // General fallback: attach concise soil + schemes + unit conversion tips if no specific module hit
    return `${CORE_AI_KNOWLEDGE_PRIMER}\n\nQUICK INDIAN FARM & UTILITY REFERENCE:\n- Kisan Call Centre: 1800-180-1551 | PM-KISAN: pmkisan.gov.in | PMFBY Insurance: pmfby.gov.in | Soil Health Card: soilhealth.dac.gov.in\n- 1 Hectare = 2.471 Acres = 10,000 m²; 1 Acre = 43,560 sq ft = 100 Cents/Decimals.`;
  }

  return `${CORE_AI_KNOWLEDGE_PRIMER}\n\nRELEVANT VERIFIED REFERENCE KNOWLEDGE FOR THIS QUERY:\n${matched
    .map((m) => m.content)
    .join('\n\n')}`;
}
