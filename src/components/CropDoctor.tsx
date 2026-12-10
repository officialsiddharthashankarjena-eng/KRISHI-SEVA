import { useRef, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  Camera,
  CheckCircle2,
  Loader2,
  RotateCcw,
  ShieldAlert,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { DiseaseDetectionRecord, SavedRecommendation } from '../types/krishi';
import { getLanguageByCode } from '../data/translations';
import { compressImageToDataUrl, safeParseJsonResponse, speakTextWithFallback, stopActiveSpeech } from '../utils/media';

interface CropDoctorResult {
  probableIdentification: string;
  scientificName: string;
  category: string;
  confidenceLevel: string;
  confidencePercent: number;
  severity: string;
  visibleSymptoms: string[];
  possibleCauses: string[];
  immediateActions: string[];
  naturalBiologicalControl: string[];
  recommendedManagement: string[];
  preventiveMeasures: string[];
  seekExpertWhen: string;
  disclaimer: string;
}

interface CropDoctorProps {
  languageCode: string;
  onLogDetection: (record: DiseaseDetectionRecord) => void;
  onSaveOffline: (rec: SavedRecommendation) => void;
}

export function CropDoctor({ languageCode, onLogDetection, onSaveOffline }: CropDoctorProps) {
  const activeLang = getLanguageByCode(languageCode);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [cropName, setCropName] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CropDoctorResult | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [savedOffline, setSavedOffline] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const uploadRef = useRef<HTMLInputElement | null>(null);
  const cameraRef = useRef<HTMLInputElement | null>(null);

  const toggleSymptomChip = (chip: string) => {
    setSymptoms((prev) => {
      const parts = prev
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      if (parts.includes(chip)) {
        return parts.filter((p) => p !== chip).join(', ');
      }
      return [...parts, chip].join(', ');
    });
  };

  const handleFile = async (file?: File) => {
    if (!file) return;
    setError(null);
    setResult(null);
    try {
      const compressed = await compressImageToDataUrl(file);
      setImagePreview(compressed);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load image.');
    }
  };

  const handleAnalyze = async () => {
    if (!imagePreview) {
      setError('Please upload or capture a clear close-up photo of the affected crop part.');
      return;
    }

    setLoading(true);
    setError(null);
    setSavedOffline(false);

    try {
      const res = await fetch('/api/crop-doctor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imagePreview,
          cropName: cropName.trim(),
          symptoms: symptoms.trim(),
          language: activeLang.name,
        }),
      });
      const data = await safeParseJsonResponse<CropDoctorResult & { error?: string }>(
        res,
        'Could not analyze crop photograph.'
      );
      if (!res.ok) {
        throw new Error(data.error || 'Could not analyze crop photograph.');
      }

      setResult(data);
      onLogDetection({
        id: `diag-${Date.now()}`,
        date: new Date().toISOString(),
        cropName: cropName.trim() || 'Uploaded Specimen',
        probableIdentification: data.probableIdentification,
        confidenceLevel: data.confidenceLevel,
        confidencePercent: data.confidencePercent,
        severity: data.severity,
        summary: data.visibleSymptoms.slice(0, 2).join('; '),
        actions: data.immediateActions,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleListen = async () => {
    if (!result) return;
    if (isSpeaking) {
      stopActiveSpeech();
      setIsSpeaking(false);
      return;
    }
    const summaryText = `${result.probableIdentification}. Confidence ${result.confidenceLevel}. Immediate actions: ${result.immediateActions.join('. ')}. Natural options: ${result.naturalBiologicalControl.join('. ')}. ${result.disclaimer}`;
    await speakTextWithFallback(
      summaryText,
      activeLang.name,
      activeLang.bcp47,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  const handleSave = () => {
    if (!result) return;
    onSaveOffline({
      id: `cd-save-${Date.now()}`,
      date: new Date().toISOString(),
      source: 'Crop Doctor',
      title: `${result.probableIdentification} (${cropName || 'Crop Specimen'})`,
      content: [
        `Confidence: ${result.confidenceLevel} (${result.confidencePercent}%)`,
        `Severity: ${result.severity}`,
        `Immediate Actions:\n- ${result.immediateActions.join('\n- ')}`,
        `Natural & Biological Options:\n- ${result.naturalBiologicalControl.join('\n- ')}`,
        `Recommended Management:\n- ${result.recommendedManagement.join('\n- ')}`,
        `Disclaimer: ${result.disclaimer}`,
      ].join('\n\n'),
    });
    setSavedOffline(true);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="pb-6 border-b border-[#14532D]/12 mb-8">
        <p className="text-xs font-semibold text-[#65A30D] mb-1">
          AI Visual Plant Pathology & Pest Triage
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14532D] tracking-tight">
          Identify Your Crop Problem
        </h1>
        <p className="text-sm text-[#1F2937]/75 mt-2 max-w-2xl">
          Upload or capture clear daylight photos of diseased leaves, insect attacks, stem lesions, root damage, or fruit spots. Results appear in {activeLang.nativeName} ({activeLang.name}).
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Input Column */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#14532D]/12 p-6 space-y-5">
          <input
            ref={uploadRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              void handleFile(e.dataTransfer.files?.[0]);
            }}
            className={`border-2 border-dashed rounded-xl p-4 text-center transition-colors ${
              isDragging
                ? 'border-[#14532D] bg-[#E7EFE3]'
                : 'border-[#14532D]/25 bg-[#FAFAF0]'
            }`}
          >
            {imagePreview ? (
              <div className="relative inline-block w-full">
                <img
                  src={imagePreview}
                  alt="Uploaded crop problem specimen"
                  className="w-full max-h-64 object-contain rounded-lg mx-auto"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImagePreview(null);
                    setResult(null);
                  }}
                  aria-label="Remove crop photo"
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/90 border border-[#14532D]/20 text-[#1F2937] hover:text-red-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="py-10 px-4">
                <Upload className="w-8 h-8 text-[#14532D]/60 mx-auto mb-3" />
                <p className="text-sm font-semibold text-[#14532D]">
                  Drag & drop or upload crop photo
                </p>
                <p className="text-xs text-[#1F2937]/65 mt-1">
                  Auto-compressed for low rural bandwidth
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 mt-4">
              <button
                type="button"
                onClick={() => uploadRef.current?.click()}
                className="px-4 py-2.5 bg-white border border-[#14532D]/25 text-[#14532D] font-semibold text-xs sm:text-sm rounded-lg hover:bg-[#14532D]/5 inline-flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
              >
                <Upload className="w-4 h-4" />
                <span>Choose Photo</span>
              </button>
              <button
                type="button"
                onClick={() => cameraRef.current?.click()}
                className="px-4 py-2.5 bg-[#14532D] text-[#FAFAF0] font-semibold text-xs sm:text-sm rounded-lg hover:bg-[#166534] inline-flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
              >
                <Camera className="w-4 h-4" />
                <span>Camera Capture</span>
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="crop-name-input" className="block text-xs font-semibold text-[#14532D] mb-1.5">
              Crop Name (Optional, helps accuracy)
            </label>
            <input
              id="crop-name-input"
              type="text"
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              placeholder="e.g., Paddy, Tomato, Cotton, Wheat, Brinjal"
              className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3.5 py-2.5 text-sm text-[#1F2937] focus:outline-none focus:border-[#14532D]"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#14532D] mb-1.5">
              Quick Symptom Tags (Tap to add)
            </span>
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {[
                'Yellowing leaves',
                'Brown leaf spots',
                'Leaf curling',
                'White powdery film',
                'Chewed holes / worms',
                'Stem / root wilting',
              ].map((chip) => {
                const active = symptoms.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => toggleSymptomChip(chip)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#14532D] text-[#FAFAF0]'
                        : 'bg-[#FAFAF0] border border-[#14532D]/15 text-[#14532D] hover:border-[#14532D]'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>

            <label htmlFor="crop-notes-input" className="block text-xs font-semibold text-[#14532D] mb-1.5">
              Visible Symptoms & Days Observed (Optional)
            </label>
            <textarea
              id="crop-notes-input"
              rows={3}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="e.g., Brown concentric rings on lower leaves started 4 days ago after light rain."
              className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3.5 py-2.5 text-sm text-[#1F2937] focus:outline-none focus:border-[#14532D]"
            />
          </div>

          <button
            type="button"
            disabled={loading || !imagePreview}
            onClick={handleAnalyze}
            className="w-full py-3.5 bg-[#EAB308] text-[#14532D] font-bold text-sm rounded-xl hover:bg-[#FACC15] disabled:opacity-45 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer min-h-[48px]"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing Specimen...</span>
              </>
            ) : (
              <span>Run Crop Problem Analysis</span>
            )}
          </button>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-7 space-y-5">
          {error && (
            <div role="alert" className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-sm flex flex-wrap items-center gap-3">
              <AlertCircle className="w-5 h-5 text-amber-700 shrink-0" />
              <div className="flex-1 min-w-[200px]">
                <p className="font-semibold">Analysis Notice</p>
                <p className="mt-0.5 text-xs sm:text-sm">{error}</p>
              </div>
              {imagePreview && (
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleAnalyze}
                  className="px-3.5 py-2 bg-[#14532D] text-[#FAFAF0] text-xs font-semibold rounded-lg hover:bg-[#166534] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retry Analysis</span>
                </button>
              )}
            </div>
          )}

          {!result && !error && (
            <div className="bg-white rounded-2xl border border-[#14532D]/12 p-8">
              <h2 className="font-display text-xl font-bold text-[#14532D] mb-3">
                Tips for Accurate Photo Diagnosis
              </h2>
              <ul className="space-y-2.5 text-sm text-[#1F2937]/80">
                <li>1. Photograph in natural morning or afternoon daylight without harsh flash glare.</li>
                <li>2. Hold the camera 15–20 cm away so leaf spots, fungal powder, or insects stay sharp.</li>
                <li>3. Include both affected tissue and adjacent healthy tissue for clear comparison.</li>
                <li>4. Remember: image analysis provides a preliminary screening and should be verified by a local agricultural specialist before costly chemical sprays.</li>
              </ul>
            </div>
          )}

          {result && (
            <div className="bg-white rounded-2xl border border-[#14532D]/12 p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#14532D]/10">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#1F2937]/65 mb-1 tabular-nums">
                    <span>{result.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>Confidence: {result.confidenceLevel} ({result.confidencePercent}%)</span>
                    <span aria-hidden="true">·</span>
                    <span>Severity: {result.severity}</span>
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14532D]">
                    {result.probableIdentification}
                  </h2>
                  {result.scientificName && (
                    <p className="text-xs italic text-[#1F2937]/70 mt-0.5">
                      {result.scientificName}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleListen}
                    className="px-3.5 py-2 bg-[#F4F6EA] border border-[#14532D]/15 text-[#14532D] text-xs font-semibold rounded-lg hover:bg-[#14532D]/10 inline-flex items-center gap-1.5 cursor-pointer min-h-[40px]"
                  >
                    {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    <span>{isSpeaking ? 'Stop' : 'Listen'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSave}
                    className="px-3.5 py-2 bg-[#14532D] text-[#FAFAF0] text-xs font-semibold rounded-lg hover:bg-[#166534] inline-flex items-center gap-1.5 cursor-pointer min-h-[40px]"
                  >
                    <Bookmark className="w-4 h-4" />
                    <span>{savedOffline ? 'Saved Offline' : 'Save Offline'}</span>
                  </button>
                </div>
              </div>

              {/* Preliminary Disclaimer */}
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs sm:text-sm flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold">Preliminary Screening Notice:</strong>{' '}
                  {result.disclaimer}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6 text-sm">
                <div>
                  <h3 className="font-display font-bold text-[#14532D] mb-2">Visible Symptoms</h3>
                  <ul className="space-y-1.5 text-[#1F2937]/85 list-disc pl-4">
                    {result.visibleSymptoms.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-display font-bold text-[#14532D] mb-2">Possible Causes</h3>
                  <ul className="space-y-1.5 text-[#1F2937]/85 list-disc pl-4">
                    {result.possibleCauses.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-[#14532D]/10 space-y-5 text-sm">
                <div>
                  <h3 className="font-display font-bold text-[#14532D] mb-2">
                    Immediate Actions
                  </h3>
                  <ul className="space-y-1.5 text-[#1F2937]/85">
                    {result.immediateActions.map((a, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#65A30D] shrink-0 mt-0.5" />
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-display font-bold text-[#14532D] mb-2">
                      Natural & Biological Control
                    </h3>
                    <ul className="space-y-1.5 text-[#1F2937]/85 list-disc pl-4">
                      {result.naturalBiologicalControl.map((n, i) => (
                        <li key={i}>{n}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-display font-bold text-[#14532D] mb-2">
                      Scientific Management Options
                    </h3>
                    <ul className="space-y-1.5 text-[#1F2937]/85 list-disc pl-4">
                      {result.recommendedManagement.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div>
                  <h3 className="font-display font-bold text-[#14532D] mb-2">
                    Preventive Measures & Expert Escalation
                  </h3>
                  <ul className="space-y-1.5 text-[#1F2937]/85 list-disc pl-4 mb-3">
                    {result.preventiveMeasures.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                  <p className="text-xs text-[#78350F] bg-[#FAFAF0] p-3 rounded-lg border border-[#78350F]/15">
                    <strong>When to Consult KVK / Agronomist:</strong> {result.seekExpertWhen}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
