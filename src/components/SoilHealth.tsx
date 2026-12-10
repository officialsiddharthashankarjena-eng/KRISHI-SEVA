import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Camera,
  ExternalLink,
  FileSpreadsheet,
  FlaskConical,
  Loader2,
  RotateCcw,
  Sprout,
  Upload,
} from 'lucide-react';
import { SavedRecommendation, SoilRecord } from '../types/krishi';
import { getLanguageByCode } from '../data/translations';
import { compressImageToDataUrl, safeParseJsonResponse } from '../utils/media';

interface SoilPhotoResult {
  soilTextureIndicators: string;
  visibleOrganicMatter: string;
  erosionIndicators: string;
  surfaceCrusting: string;
  waterloggingIndicators: string;
  degradationSigns: string;
  practicalPhysicalSteps: string[];
  labTestingRecommendation: string;
  limitationsNotice: string;
}

interface SoilLabResult {
  soilSummary: string;
  soilPhAssessment: string;
  nitrogenAssessment: string;
  phosphorusAssessment: string;
  potassiumAssessment: string;
  organicCarbonAssessment: string;
  micronutrientNotes: string[];
  recommendedAmendments: string[];
  suitableCrops: string[];
  labVerificationNote: string;
}

interface SoilHealthProps {
  languageCode: string;
  locationLabel: string;
  onLogSoilRecord: (rec: SoilRecord) => void;
  onSaveOffline: (rec: SavedRecommendation) => void;
}

export function SoilHealth({
  languageCode,
  locationLabel,
  onLogSoilRecord,
  onSaveOffline,
}: SoilHealthProps) {
  const activeLang = getLanguageByCode(languageCode);
  const [tab, setTab] = useState<'photo' | 'lab'>('photo');
  const [soilPhoto, setSoilPhoto] = useState<string | null>(null);
  const [labPhoto, setLabPhoto] = useState<string | null>(null);
  const [labInputs, setLabInputs] = useState({
    ph: '',
    nitrogen: '',
    phosphorus: '',
    potassium: '',
    organicCarbon: '',
    ec: '',
    micronutrients: '',
    soilType: 'Loam / Alluvial',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photoResult, setPhotoResult] = useState<SoilPhotoResult | null>(null);
  const [labResult, setLabResult] = useState<SoilLabResult | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [handTexture, setHandTexture] = useState<'sandy' | 'loam' | 'clay' | 'crusted'>('loam');

  const photoUploadRef = useRef<HTMLInputElement | null>(null);
  const photoCameraRef = useRef<HTMLInputElement | null>(null);
  const labUploadRef = useRef<HTMLInputElement | null>(null);

  const pickImage = async (file: File | undefined, target: 'soil' | 'lab') => {
    if (!file) return;
    setError(null);
    try {
      const compressed = await compressImageToDataUrl(file);
      if (target === 'soil') {
        setSoilPhoto(compressed);
        setPhotoResult(null);
      } else {
        setLabPhoto(compressed);
        setLabResult(null);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to read image.');
    }
  };

  const analyzeSoilPhoto = async () => {
    if (!soilPhoto) {
      setError('Please upload or capture a soil photograph first.');
      return;
    }
    setLoading(true);
    setError(null);
    setSavedNotice(false);

    try {
      const res = await fetch('/api/soil-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'photo',
          imageBase64: soilPhoto,
          locationContext: locationLabel,
          language: activeLang.name,
        }),
      });
      const data = await safeParseJsonResponse<{ result?: SoilPhotoResult; error?: string }>(
        res,
        'Could not analyze soil photo.'
      );
      if (!res.ok || !data.result) {
        throw new Error(data.error || 'Could not analyze soil photo.');
      }
      setPhotoResult(data.result);
      onLogSoilRecord({
        id: `soil-${Date.now()}`,
        date: new Date().toISOString(),
        mode: 'photo',
        title: 'Visible Soil Surface Assessment',
        summary: data.result.soilTextureIndicators,
        recommendations: data.result.practicalPhysicalSteps,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Soil photo analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const analyzeLabReport = async () => {
    const hasNumbers = Boolean(
      labInputs.ph || labInputs.nitrogen || labInputs.phosphorus || labInputs.potassium || labInputs.organicCarbon
    );
    if (!hasNumbers && !labPhoto) {
      setError('Enter your laboratory Soil Health Card values or upload a lab report photo.');
      return;
    }

    setLoading(true);
    setError(null);
    setSavedNotice(false);

    try {
      const res = await fetch('/api/soil-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'lab',
          imageBase64: labPhoto || undefined,
          labData: labInputs,
          locationContext: locationLabel,
          language: activeLang.name,
        }),
      });
      const data = await safeParseJsonResponse<{ result?: SoilLabResult; error?: string }>(
        res,
        'Could not interpret soil lab data.'
      );
      if (!res.ok || !data.result) {
        throw new Error(data.error || 'Could not interpret soil lab data.');
      }
      setLabResult(data.result);
      onLogSoilRecord({
        id: `soil-lab-${Date.now()}`,
        date: new Date().toISOString(),
        mode: 'lab',
        title: `Soil Lab Report (${labInputs.soilType})`,
        ph: labInputs.ph ? Number(labInputs.ph) : undefined,
        nitrogen: labInputs.nitrogen ? Number(labInputs.nitrogen) : undefined,
        phosphorus: labInputs.phosphorus ? Number(labInputs.phosphorus) : undefined,
        potassium: labInputs.potassium ? Number(labInputs.potassium) : undefined,
        organicCarbon: labInputs.organicCarbon ? Number(labInputs.organicCarbon) : undefined,
        summary: data.result.soilSummary,
        recommendations: data.result.recommendedAmendments,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lab interpretation failed.');
    } finally {
      setLoading(false);
    }
  };

  const saveLabOffline = () => {
    if (!labResult) return;
    onSaveOffline({
      id: `soil-save-${Date.now()}`,
      date: new Date().toISOString(),
      source: 'Soil Health',
      title: `Soil Health Report (${locationLabel})`,
      content: [
        labResult.soilSummary,
        `pH: ${labResult.soilPhAssessment}`,
        `N: ${labResult.nitrogenAssessment} | P: ${labResult.phosphorusAssessment} | K: ${labResult.potassiumAssessment}`,
        `Amendments:\n- ${labResult.recommendedAmendments.join('\n- ')}`,
        `Suitable Crops: ${labResult.suitableCrops.join(', ')}`,
      ].join('\n\n'),
    });
    setSavedNotice(true);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#14532D]/12 mb-6">
        <div>
          <p className="text-xs font-semibold text-[#65A30D] mb-1">
            Physical Field Observation & Verified Lab Intelligence
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14532D] tracking-tight">
            Know Your Soil, Grow Better
          </h1>
          <p className="text-sm text-[#1F2937]/75 mt-1">
            Inspect surface soil structure from photos or interpret official Soil Health Card lab values.
          </p>
        </div>

        {/* Segmented Filter Tabs */}
        <div className="inline-flex p-1 bg-[#E7EFE3] rounded-xl self-start">
          <button
            type="button"
            onClick={() => {
              setTab('photo');
              setError(null);
            }}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[40px] ${
              tab === 'photo'
                ? 'bg-[#14532D] text-[#FAFAF0]'
                : 'text-[#14532D] hover:bg-white/60'
            }`}
          >
            Soil Photograph Check
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('lab');
              setError(null);
            }}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[40px] ${
              tab === 'lab'
                ? 'bg-[#14532D] text-[#FAFAF0]'
                : 'text-[#14532D] hover:bg-white/60'
            }`}
          >
            Lab Soil-Test Report
          </button>
        </div>
      </div>

      {/* Mandatory Scientific Accuracy Notice */}
      <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs sm:text-sm flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <strong className="font-semibold">Scientific Boundary:</strong> An ordinary soil photograph can only indicate visible surface texture, organic residue, crusting, erosion, or waterlogging.{' '}
          <strong>Photos cannot measure soil pH, NPK, salinity (EC), or micronutrients.</strong> For exact fertilizer dosing, test your soil at a recognized{' '}
          <a
            href="https://soilhealth.dac.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline font-semibold text-[#14532D]"
          >
            Government Soil Health Card Lab / District KVK
          </a>
          .
        </div>
      </div>

      {error && (
        <div role="alert" className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-sm flex flex-wrap items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            disabled={loading}
            onClick={() => (tab === 'photo' ? analyzeSoilPhoto() : analyzeLabReport())}
            className="px-3.5 py-2 bg-[#14532D] text-[#FAFAF0] text-xs font-semibold rounded-lg hover:bg-[#166534] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {tab === 'photo' ? (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#14532D]/12 p-6 space-y-5">
            <input
              ref={photoUploadRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => pickImage(e.target.files?.[0], 'soil')}
            />
            <input
              ref={photoCameraRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => pickImage(e.target.files?.[0], 'soil')}
            />

            <div className="border-2 border-dashed border-[#14532D]/25 rounded-xl bg-[#FAFAF0] p-4 text-center">
              {soilPhoto ? (
                <img
                  src={soilPhoto}
                  alt="Soil specimen for visual evaluation"
                  className="w-full max-h-64 object-contain rounded-lg mx-auto"
                />
              ) : (
                <div className="py-10">
                  <Sprout className="w-8 h-8 text-[#78350F] mx-auto mb-3" />
                  <p className="text-sm font-semibold text-[#14532D]">
                    Upload topsoil or profile photograph
                  </p>
                  <p className="text-xs text-[#1F2937]/65 mt-1">
                    Best taken in natural daylight across a cleared 15 cm soil patch
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => photoUploadRef.current?.click()}
                  className="px-4 py-2.5 bg-white border border-[#14532D]/25 text-[#14532D] font-semibold text-xs sm:text-sm rounded-lg hover:bg-[#14532D]/5 inline-flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => photoCameraRef.current?.click()}
                  className="px-4 py-2.5 bg-[#14532D] text-[#FAFAF0] font-semibold text-xs sm:text-sm rounded-lg hover:bg-[#166534] inline-flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
                >
                  <Camera className="w-4 h-4" />
                  <span>Camera</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={loading || !soilPhoto}
              onClick={analyzeSoilPhoto}
              className="w-full py-3.5 bg-[#EAB308] text-[#14532D] font-bold text-sm rounded-xl hover:bg-[#FACC15] disabled:opacity-45 inline-flex items-center justify-center gap-2 cursor-pointer min-h-[48px]"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              <span>{loading ? 'Inspecting Surface Indicators...' : 'Analyze Visible Soil Characteristics'}</span>
            </button>
          </div>

          <div className="lg:col-span-7">
            {photoResult ? (
              <div className="bg-white rounded-2xl border border-[#14532D]/12 p-6 sm:p-8 space-y-5 text-sm">
                <h2 className="font-display text-2xl font-bold text-[#14532D]">
                  Visible Soil Characteristics Report
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                    <div className="text-xs font-semibold text-[#65A30D] mb-1">Texture Indicators</div>
                    <p>{photoResult.soilTextureIndicators}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                    <div className="text-xs font-semibold text-[#65A30D] mb-1">Visible Organic Matter</div>
                    <p>{photoResult.visibleOrganicMatter}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                    <div className="text-xs font-semibold text-[#65A30D] mb-1">Surface Crusting</div>
                    <p>{photoResult.surfaceCrusting}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                    <div className="text-xs font-semibold text-[#65A30D] mb-1">Waterlogging & Drainage</div>
                    <p>{photoResult.waterloggingIndicators}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                    <div className="text-xs font-semibold text-[#65A30D] mb-1">Erosion Indicators</div>
                    <p>{photoResult.erosionIndicators}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                    <div className="text-xs font-semibold text-[#65A30D] mb-1">Visible Degradation Signs</div>
                    <p>{photoResult.degradationSigns}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-display font-bold text-[#14532D] mb-2">
                    Practical Soil Care Steps
                  </h3>
                  <ul className="list-disc pl-5 space-y-1.5 text-[#1F2937]/85">
                    {photoResult.practicalPhysicalSteps.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-[#F4F6EA] border border-[#14532D]/15 text-xs space-y-1.5">
                  <p>
                    <strong>Laboratory Verification:</strong> {photoResult.labTestingRecommendation}
                  </p>
                  <p className="text-[#78350F]">
                    <strong>Limitation:</strong> {photoResult.limitationsNotice}
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-[#14532D]/12 p-6 sm:p-8 space-y-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#14532D] mb-2">
                    Interactive 30-Second Hand-Feel Physical Soil Check
                  </h2>
                  <p className="text-sm text-[#1F2937]/80 leading-relaxed">
                    Moisten a handful of soil and squeeze it gently. Tap what it feels like below for immediate physical stewardship guidance:
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'sandy', label: 'Sandy / Gritty' },
                    { id: 'loam', label: 'Crumbly Loam' },
                    { id: 'clay', label: 'Sticky Clay' },
                    { id: 'crusted', label: 'Hard Crust' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setHandTexture(item.id as typeof handTexture)}
                      className={`px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        handTexture === item.id
                          ? 'bg-[#14532D] text-[#FAFAF0]'
                          : 'bg-[#FAFAF0] border border-[#14532D]/15 text-[#14532D] hover:border-[#14532D]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="p-4 rounded-xl bg-[#F4F6EA] border border-[#14532D]/12 text-sm text-[#1F2937]/85 leading-relaxed">
                  {handTexture === 'sandy' && (
                    <p>
                      <strong className="text-[#14532D]">Sandy / Gritty Feel:</strong> Drains quickly and warms fast, but loses moisture and nitrogen easily. Incorporate well-rotted FYM/compost, apply mulching, and split nitrogen doses rather than applying all at once.
                    </p>
                  )}
                  {handTexture === 'loam' && (
                    <p>
                      <strong className="text-[#14532D]">Crumbly Loam Feel:</strong> Balanced pore space for air and water retention. Maintain organic carbon above 0.5% with crop residue recycling and pulse crop rotation.
                    </p>
                  )}
                  {handTexture === 'clay' && (
                    <p>
                      <strong className="text-[#14532D]">Sticky / Ribbon-Forming Clay:</strong> Holds moisture well but risks waterlogging and root suffocation. Avoid ploughing when wet, keep drainage channels open, and add organic compost to loosen aggregation.
                    </p>
                  )}
                  {handTexture === 'crusted' && (
                    <p>
                      <strong className="text-[#14532D]">Hard Surface Crusting:</strong> Common after heavy rain followed by hot sun, blocking tiny seedlings from emerging. Use shallow inter-row hoeing, straw mulching, and organic matter incorporation.
                    </p>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-[#1F2937]/75 pt-2 border-t border-[#14532D]/10">
                  Have your Soil Health Card lab report ready? Switch to{' '}
                  <button
                    type="button"
                    onClick={() => setTab('lab')}
                    className="font-semibold text-[#14532D] underline cursor-pointer"
                  >
                    Lab Soil-Test Report
                  </button>{' '}
                  for exact pH and N-P-K interpretation.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Lab Input Form */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#14532D]/12 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-[#14532D]" />
                <h2 className="font-display text-lg font-bold text-[#14532D]">
                  Enter Lab Soil-Test Results
                </h2>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() =>
                    setLabInputs({
                      ph: '7.1',
                      ec: '0.38',
                      nitrogen: '295',
                      phosphorus: '21',
                      potassium: '230',
                      organicCarbon: '0.62',
                      micronutrients: 'Zinc 0.7 ppm (Adequate)',
                      soilType: 'Alluvial Loam',
                    })
                  }
                  className="px-2.5 py-1 rounded-md bg-[#F4F6EA] text-[#14532D] hover:bg-[#14532D]/10 font-medium cursor-pointer"
                >
                  Sample Loam
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLabInputs({
                      ph: '8.3',
                      ec: '0.92',
                      nitrogen: '165',
                      phosphorus: '11',
                      potassium: '140',
                      organicCarbon: '0.32',
                      micronutrients: 'Zinc 0.35 ppm (Low), Iron low',
                      soilType: 'Alkaline Clay Loam',
                    })
                  }
                  className="px-2.5 py-1 rounded-md bg-[#F4F6EA] text-[#14532D] hover:bg-[#14532D]/10 font-medium cursor-pointer"
                >
                  Sample Low-N
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 tabular-nums">
              <div>
                <label className="block text-xs font-semibold text-[#14532D] mb-1">Soil pH</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="e.g. 7.2"
                  value={labInputs.ph}
                  onChange={(e) => setLabInputs({ ...labInputs, ph: e.target.value })}
                  className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14532D] mb-1">EC (dS/m)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="e.g. 0.45"
                  value={labInputs.ec}
                  onChange={(e) => setLabInputs({ ...labInputs, ec: e.target.value })}
                  className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14532D] mb-1">Nitrogen N (kg/ha)</label>
                <input
                  type="number"
                  placeholder="e.g. 240"
                  value={labInputs.nitrogen}
                  onChange={(e) => setLabInputs({ ...labInputs, nitrogen: e.target.value })}
                  className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14532D] mb-1">Phosphorus P (kg/ha)</label>
                <input
                  type="number"
                  placeholder="e.g. 18"
                  value={labInputs.phosphorus}
                  onChange={(e) => setLabInputs({ ...labInputs, phosphorus: e.target.value })}
                  className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14532D] mb-1">Potassium K (kg/ha)</label>
                <input
                  type="number"
                  placeholder="e.g. 210"
                  value={labInputs.potassium}
                  onChange={(e) => setLabInputs({ ...labInputs, potassium: e.target.value })}
                  className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14532D] mb-1">Organic Carbon (%)</label>
                <input
                  type="number"
                  step="0.05"
                  placeholder="e.g. 0.55"
                  value={labInputs.organicCarbon}
                  onChange={(e) => setLabInputs({ ...labInputs, organicCarbon: e.target.value })}
                  className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>

            {/* Live Visual Soil Health Card Range Preview */}
            {(labInputs.ph || labInputs.nitrogen || labInputs.organicCarbon) && (
              <div className="p-3.5 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10 text-xs space-y-2 tabular-nums">
                <div className="font-semibold text-[#14532D]">Live ICAR Parameter Preview</div>
                {labInputs.ph && (
                  <div className="flex items-center justify-between">
                    <span>pH ({labInputs.ph})</span>
                    <span className="font-mono font-semibold text-[#14532D]">
                      {Number(labInputs.ph) < 6.5
                        ? 'Acidic (< 6.5)'
                        : Number(labInputs.ph) <= 7.5
                          ? 'Neutral (6.5–7.5 Optimal)'
                          : 'Alkaline (> 7.5)'}
                    </span>
                  </div>
                )}
                {labInputs.nitrogen && (
                  <div className="flex items-center justify-between">
                    <span>Nitrogen ({labInputs.nitrogen} kg/ha)</span>
                    <span className="font-mono font-semibold text-[#14532D]">
                      {Number(labInputs.nitrogen) < 280
                        ? 'Low (< 280)'
                        : Number(labInputs.nitrogen) <= 560
                          ? 'Medium (280–560)'
                          : 'High (> 560)'}
                    </span>
                  </div>
                )}
                {labInputs.organicCarbon && (
                  <div className="flex items-center justify-between">
                    <span>Organic Carbon ({labInputs.organicCarbon}%)</span>
                    <span className="font-mono font-semibold text-[#14532D]">
                      {Number(labInputs.organicCarbon) < 0.5
                        ? 'Low (< 0.50%)'
                        : Number(labInputs.organicCarbon) <= 0.75
                          ? 'Medium (0.50–0.75%)'
                          : 'High (> 0.75%)'}
                    </span>
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#14532D] mb-1">
                Micronutrients (Zn, Fe, B, S, Mn)
              </label>
              <input
                type="text"
                placeholder="e.g., Zinc 0.5 ppm (Low), Boron 0.4 ppm"
                value={labInputs.micronutrients}
                onChange={(e) => setLabInputs({ ...labInputs, micronutrients: e.target.value })}
                className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <input
                ref={labUploadRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => pickImage(e.target.files?.[0], 'lab')}
              />
              <button
                type="button"
                onClick={() => labUploadRef.current?.click()}
                className="w-full py-2.5 px-4 bg-[#FAFAF0] border border-dashed border-[#14532D]/30 rounded-xl text-xs sm:text-sm font-medium text-[#14532D] hover:bg-[#14532D]/5 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>{labPhoto ? 'Soil Health Card Photo Attached' : 'Or Upload Soil Lab Report Photo'}</span>
              </button>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={analyzeLabReport}
              className="w-full py-3.5 bg-[#14532D] text-[#FAFAF0] font-bold text-sm rounded-xl hover:bg-[#166534] disabled:opacity-45 inline-flex items-center justify-center gap-2 cursor-pointer min-h-[48px]"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FlaskConical className="w-4 h-4" />}
              <span>{loading ? 'Generating Soil Health Report...' : 'Generate Verified Soil Report'}</span>
            </button>
          </div>

          {/* Lab Result Output */}
          <div className="lg:col-span-7">
            {labResult ? (
              <div className="bg-white rounded-2xl border border-[#14532D]/12 p-6 sm:p-8 space-y-6 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#14532D]/10">
                  <h2 className="font-display text-2xl font-bold text-[#14532D]">
                    Soil Health Card Interpretation
                  </h2>
                  <button
                    type="button"
                    onClick={saveLabOffline}
                    className="px-3.5 py-2 bg-[#14532D] text-[#FAFAF0] text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Bookmark className="w-4 h-4" />
                    <span>{savedNotice ? 'Saved Offline' : 'Save Offline'}</span>
                  </button>
                </div>

                <p className="text-[#1F2937]/85 leading-relaxed">{labResult.soilSummary}</p>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                    <div className="text-xs font-semibold text-[#65A30D]">Soil pH</div>
                    <p className="mt-1">{labResult.soilPhAssessment}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                    <div className="text-xs font-semibold text-[#65A30D]">Organic Carbon</div>
                    <p className="mt-1">{labResult.organicCarbonAssessment}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                    <div className="text-xs font-semibold text-[#65A30D]">Nitrogen (N)</div>
                    <p className="mt-1">{labResult.nitrogenAssessment}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                    <div className="text-xs font-semibold text-[#65A30D]">Phosphorus (P) & Potassium (K)</div>
                    <p className="mt-1">{labResult.phosphorusAssessment} / {labResult.potassiumAssessment}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-display font-bold text-[#14532D] mb-2">
                    Recommended Soil Amendments
                  </h3>
                  <ul className="list-disc pl-5 space-y-1.5 text-[#1F2937]/85">
                    {labResult.recommendedAmendments.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-display font-bold text-[#14532D] mb-2">Suitable Crops</h3>
                    <ul className="list-disc pl-5 space-y-1 text-[#1F2937]/85">
                      {labResult.suitableCrops.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-[#14532D] mb-2">Micronutrient Notes</h3>
                    <ul className="list-disc pl-5 space-y-1 text-[#1F2937]/85">
                      {labResult.micronutrientNotes.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <p className="text-xs text-[#78350F] bg-[#F4F6EA] p-3.5 rounded-lg">
                  {labResult.labVerificationNote}
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-[#14532D]/12 p-8 space-y-4">
                <h2 className="font-display text-xl font-bold text-[#14532D]">
                  Where to Get an Official Indian Soil Test
                </h2>
                <p className="text-sm text-[#1F2937]/80 leading-relaxed">
                  Under the Government of India Soil Health Card (SHC) programme, farmers can submit composite soil samples through their local Krishi Vigyan Kendra (KVK), State Agricultural University, or Block Agriculture Office for testing 12 verified soil parameters.
                </p>
                <a
                  href="https://soilhealth.dac.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F4F6EA] border border-[#14532D]/20 text-[#14532D] text-sm font-semibold rounded-lg hover:bg-[#14532D]/10"
                >
                  <span>Visit Official Soil Health Card Portal</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
