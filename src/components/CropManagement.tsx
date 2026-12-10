import { useState } from 'react';
import { Bookmark, CheckCircle2, Loader2, RotateCcw, Sprout } from 'lucide-react';
import { LocationSelection, SavedRecommendation } from '../types/krishi';
import { getLanguageByCode } from '../data/translations';
import { safeParseJsonResponse } from '../utils/media';

interface CropStage {
  stageTitle: string;
  timing: string;
  guidance: string;
  keyChecklist: string[];
}

interface CropPlanResult {
  overview: string;
  stages: CropStage[];
  sustainabilityTip: string;
}

interface CropManagementProps {
  location: LocationSelection;
  languageCode: string;
  onSaveOffline: (rec: SavedRecommendation) => void;
}

const POPULAR_INDIAN_CROPS = [
  'Paddy (Rice)',
  'Wheat',
  'Maize',
  'Mustard',
  'Chickpea (Chana)',
  'Soybean',
  'Cotton',
  'Sugarcane',
  'Tomato',
  'Potato',
  'Onion',
  'Groundnut',
];

export function CropManagement({ location, languageCode, onSaveOffline }: CropManagementProps) {
  const activeLang = getLanguageByCode(languageCode);
  const [crop, setCrop] = useState('Wheat');
  const [season, setSeason] = useState<'Kharif' | 'Rabi' | 'Zaid' | 'Perennial'>('Rabi');
  const [soilType, setSoilType] = useState('Alluvial Loam');
  const [waterSource, setWaterSource] = useState('Canal + Tube Well');
  const [variety, setVariety] = useState('');
  const [soilNotes, setSoilNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<CropPlanResult | null>(null);
  const [savedOffline, setSavedOffline] = useState(false);
  const [completedStages, setCompletedStages] = useState<number[]>([]);

  const toggleStageDone = (idx: number) => {
    setCompletedStages((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const generatePlan = async () => {
    if (!crop.trim()) return;
    setLoading(true);
    setError(null);
    setSavedOffline(false);

    try {
      const res = await fetch('/api/crop-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop: crop.trim(),
          state: location.state,
          district: location.district,
          season,
          soilType,
          waterSource,
          variety: variety.trim(),
          soilNotes: soilNotes.trim(),
          language: activeLang.name,
        }),
      });
      const data = await safeParseJsonResponse<CropPlanResult & { error?: string }>(
        res,
        'Could not generate crop management plan.'
      );
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate crop management plan.');
      }
      setPlan(data);
      setCompletedStages([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load crop plan.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!plan) return;
    onSaveOffline({
      id: `cp-${Date.now()}`,
      date: new Date().toISOString(),
      source: 'Crop Guide',
      title: `${crop} (${season}) — ${location.district}, ${location.state}`,
      content: [
        plan.overview,
        ...plan.stages.map(
          (s, i) => `${i + 1}. ${s.stageTitle} (${s.timing}): ${s.guidance}\n- ${s.keyChecklist.join('\n- ')}`
        ),
        `Sustainability Tip: ${plan.sustainabilityTip}`,
      ].join('\n\n'),
    });
    setSavedOffline(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="pb-6 border-b border-[#14532D]/12 mb-8">
        <p className="text-xs font-semibold text-[#65A30D] mb-1">
          End-to-End 11-Stage Agronomic Calendar
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14532D] tracking-tight">
          Crop Management & Farming Guidance
        </h1>
        <p className="text-sm text-[#1F2937]/75 mt-1">
          Tailored for {location.district}, {location.state} in {activeLang.nativeName} ({activeLang.name}).
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#14532D]/12 p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#14532D]">
            Configure Your Crop Cycle
          </h2>

          <div>
            <label htmlFor="cm-crop" className="block text-xs font-semibold text-[#14532D] mb-1">
              Select or Type Crop
            </label>
            <input
              id="cm-crop"
              list="indian-crop-list"
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2.5 text-sm"
            />
            <datalist id="indian-crop-list">
              {POPULAR_INDIAN_CROPS.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="cm-season" className="block text-xs font-semibold text-[#14532D] mb-1">
                Season
              </label>
              <select
                id="cm-season"
                value={season}
                onChange={(e) => setSeason(e.target.value as typeof season)}
                className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2.5 text-sm"
              >
                <option value="Kharif">Kharif (Monsoon)</option>
                <option value="Rabi">Rabi (Winter)</option>
                <option value="Zaid">Zaid (Summer)</option>
                <option value="Perennial">Perennial</option>
              </select>
            </div>
            <div>
              <label htmlFor="cm-soil" className="block text-xs font-semibold text-[#14532D] mb-1">
                Soil Type
              </label>
              <select
                id="cm-soil"
                value={soilType}
                onChange={(e) => setSoilType(e.target.value)}
                className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2.5 text-sm"
              >
                <option value="Alluvial Loam">Alluvial Loam</option>
                <option value="Black Cotton (Regur)">Black Cotton (Regur)</option>
                <option value="Red & Yellow Loam">Red & Yellow Loam</option>
                <option value="Sandy Loam">Sandy Loam</option>
                <option value="Laterite Clay">Laterite Clay</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="cm-water" className="block text-xs font-semibold text-[#14532D] mb-1">
              Irrigation / Water Resource
            </label>
            <select
              id="cm-water"
              value={waterSource}
              onChange={(e) => setWaterSource(e.target.value)}
              className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2.5 text-sm"
            >
              <option value="Canal + Tube Well">Canal + Tube Well</option>
              <option value="Drip / Sprinkler Micro-Irrigation">Drip / Sprinkler Micro-Irrigation</option>
              <option value="Rainfed (Monsoon Dependent)">Rainfed (Monsoon Dependent)</option>
              <option value="Farm Pond / Borewell">Farm Pond / Borewell</option>
            </select>
          </div>

          <div>
            <label htmlFor="cm-var" className="block text-xs font-semibold text-[#14532D] mb-1">
              Crop Variety (Optional)
            </label>
            <input
              id="cm-var"
              type="text"
              value={variety}
              onChange={(e) => setVariety(e.target.value)}
              placeholder="e.g., Swarna, HD-2967, Pusa Basmati"
              className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="cm-notes" className="block text-xs font-semibold text-[#14532D] mb-1">
              Soil-Test Notes or Local Constraints (Optional)
            </label>
            <textarea
              id="cm-notes"
              rows={2}
              value={soilNotes}
              onChange={(e) => setSoilNotes(e.target.value)}
              placeholder="e.g., Low zinc on Soil Health Card, limited labour during weeding"
              className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2.5 text-sm"
            />
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={generatePlan}
            className="w-full py-3.5 bg-[#14532D] text-[#FAFAF0] font-bold text-sm rounded-xl hover:bg-[#166534] inline-flex items-center justify-center gap-2 cursor-pointer min-h-[48px]"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sprout className="w-4 h-4" />}
            <span>{loading ? 'Building 11-Stage Guide...' : 'Generate Crop Management Plan'}</span>
          </button>
        </div>

        <div className="lg:col-span-8">
          {error && (
            <div role="alert" className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-sm mb-6 flex flex-wrap items-center justify-between gap-3">
              <span>{error}</span>
              <button
                type="button"
                disabled={loading}
                onClick={generatePlan}
                className="px-3.5 py-2 bg-[#14532D] text-[#FAFAF0] text-xs font-semibold rounded-lg hover:bg-[#166534] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retry Plan</span>
              </button>
            </div>
          )}

          {!plan ? (
            <div className="bg-white rounded-2xl border border-[#14532D]/12 p-8 space-y-5">
              <h2 className="font-display text-2xl font-bold text-[#14532D]">
                11 Stages Covered in Every Personalized Plan
              </h2>
              <div className="grid sm:grid-cols-2 gap-3 text-sm text-[#1F2937]/85">
                {[
                  '01. Crop Selection & Suitability',
                  '02. Certified Seed Selection & Treatment',
                  '03. Land Preparation & Tilth',
                  '04. Optimal Sowing Schedule & Spacing',
                  '05. Critical-Stage Irrigation Management',
                  '06. Balanced Nutrient Management',
                  '07. Timely Weed Management',
                  '08. Integrated Pest Management (IPM)',
                  '09. Disease Prevention & Monitoring',
                  '10. Maturity Signs & Harvesting Guidance',
                  '11. Drying, Grading & Safe Post-Harvest Storage',
                ].map((item) => (
                  <div key={item} className="p-3 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10 font-medium text-[#14532D]">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-[#14532D]/12 p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="max-w-2xl">
                    <h2 className="font-display text-2xl font-bold text-[#14532D]">
                      {crop} — {season} Action Calendar
                    </h2>
                    <p className="text-sm text-[#1F2937]/80 mt-2 leading-relaxed">{plan.overview}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="px-4 py-2.5 bg-[#EAB308] text-[#14532D] font-bold text-xs sm:text-sm rounded-xl hover:bg-[#FACC15] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Bookmark className="w-4 h-4" />
                    <span>{savedOffline ? 'Saved Offline' : 'Save Plan Offline'}</span>
                  </button>
                </div>

                <div className="pt-3 border-t border-[#14532D]/10 space-y-1.5 tabular-nums">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#14532D]">
                    <span>Season Progress</span>
                    <span className="font-mono">
                      {completedStages.length} / {plan.stages.length} Stages Done
                    </span>
                  </div>
                  <progress
                    value={completedStages.length}
                    max={plan.stages.length || 1}
                    aria-label="Crop stages completed"
                    className="w-full h-2 rounded-full overflow-hidden accent-[#65A30D]"
                  />
                </div>
              </div>

              <div className="space-y-4">
                {plan.stages.map((st, idx) => {
                  const isDone = completedStages.includes(idx);
                  return (
                    <article
                      key={idx}
                      className={`rounded-2xl border p-5 sm:p-6 transition-colors ${
                        isDone
                          ? 'bg-[#F4F6EA] border-[#65A30D]/40'
                          : 'bg-white border-[#14532D]/12'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <h3 className="font-display text-lg font-bold text-[#14532D]">
                          {String(idx + 1).padStart(2, '0')}. {st.stageTitle}
                        </h3>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-mono text-[#65A30D] font-semibold">
                            {st.timing}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleStageDone(idx)}
                            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                              isDone
                                ? 'bg-[#14532D] text-[#FAFAF0]'
                                : 'bg-[#FAFAF0] border border-[#14532D]/20 text-[#14532D] hover:border-[#14532D]'
                            }`}
                          >
                            {isDone ? 'Completed' : 'Mark Done'}
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-[#1F2937]/85 leading-relaxed mb-3">{st.guidance}</p>
                      <ul className="space-y-1.5 text-xs sm:text-sm text-[#1F2937]/80">
                        {st.keyChecklist.map((c, j) => (
                          <li key={j} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#65A30D] shrink-0 mt-0.5" />
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  );
                })}
              </div>

              <div className="bg-[#14532D] text-[#FAFAF0] rounded-2xl p-6 text-sm">
                <strong className="text-[#EAB308] block mb-1">Sustainability Practice</strong>
                <p>{plan.sustainabilityTip}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
