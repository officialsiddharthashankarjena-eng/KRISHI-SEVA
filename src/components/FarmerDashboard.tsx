import { useState } from 'react';
import {
  Bookmark,
  CalendarCheck,
  Check,
  Download,
  Lock,
  LogOut,
  Plus,
  Sprout,
  Trash2,
  User,
} from 'lucide-react';
import {
  FarmerCropRecord,
  FarmingReminder,
  PageRoute,
} from '../types/krishi';
import { WorkspaceState } from '../utils/storage';
import { INDIAN_LANGUAGES, getLanguageByCode } from '../data/translations';

interface FarmerDashboardProps {
  workspace: WorkspaceState;
  onUpdateWorkspace: (updater: (prev: WorkspaceState) => WorkspaceState) => void;
  onClearWorkspace: () => void;
  onNavigate: (page: PageRoute) => void;
}

export function FarmerDashboard({
  workspace,
  onUpdateWorkspace,
  onClearWorkspace,
  onNavigate,
}: FarmerDashboardProps) {
  const { profile, crops, soilRecords, diseaseHistory, consultations, reminders, savedRecommendations } =
    workspace;
  const activeLang = getLanguageByCode(profile.preferredLanguage);

  const [activeTab, setActiveTab] = useState<
    'crops' | 'records' | 'reminders' | 'offline' | 'profile'
  >('crops');

  // Add Crop form state
  const [newCropName, setNewCropName] = useState('');
  const [newVariety, setNewVariety] = useState('');
  const [newSeason, setNewSeason] = useState<'Kharif' | 'Rabi' | 'Zaid' | 'Perennial'>('Kharif');
  const [newArea, setNewArea] = useState('1.0');
  const [newStage, setNewStage] = useState('Vegetative');

  // Add Reminder form state
  const [remTitle, setRemTitle] = useState('');
  const [remCrop, setRemCrop] = useState(crops[0]?.cropName || 'Farm');
  const [remDate, setRemDate] = useState(new Date().toISOString().slice(0, 10));
  const [remCat, setRemCat] = useState<FarmingReminder['category']>('Inspection');

  // Login / Sign-In state
  const [loginName, setLoginName] = useState(profile.name);
  const [loginPhone, setLoginPhone] = useState(profile.phone);
  const [loginPin, setLoginPin] = useState('');
  const [loginMessage, setLoginMessage] = useState<string | null>(null);

  const handleSaveProfileLogin = () => {
    if (!loginName.trim()) {
      setLoginMessage('Please enter your name.');
      return;
    }
    onUpdateWorkspace((prev) => ({
      ...prev,
      isAuthenticated: true,
      profile: {
        ...prev.profile,
        name: loginName.trim(),
        phone: loginPhone.trim(),
        pinHash: loginPin.trim() ? `pin:${loginPin.trim()}` : prev.profile.pinHash,
      },
    }));
    setLoginMessage('Farmer profile saved and active on this device.');
    setLoginPin('');
  };

  const handleAddCrop = () => {
    if (!newCropName.trim()) return;
    const item: FarmerCropRecord = {
      id: `crop-${Date.now()}`,
      cropName: newCropName.trim(),
      variety: newVariety.trim() || 'Standard Local',
      season: newSeason,
      areaAcres: Number(newArea) || 1,
      sowingDate: new Date().toISOString().slice(0, 10),
      growthStage: newStage,
      waterSource: 'Tube Well / Rainfed',
      notes: '',
    };
    onUpdateWorkspace((prev) => ({ ...prev, crops: [item, ...prev.crops] }));
    setNewCropName('');
    setNewVariety('');
  };

  const handleDeleteCrop = (id: string) => {
    onUpdateWorkspace((prev) => ({
      ...prev,
      crops: prev.crops.filter((c) => c.id !== id),
    }));
  };

  const handleAddReminder = () => {
    if (!remTitle.trim()) return;
    const item: FarmingReminder = {
      id: `rem-${Date.now()}`,
      title: remTitle.trim(),
      cropName: remCrop,
      dueDate: remDate,
      category: remCat,
      completed: false,
    };
    onUpdateWorkspace((prev) => ({ ...prev, reminders: [item, ...prev.reminders] }));
    setRemTitle('');
  };

  const handleToggleReminder = (id: string) => {
    onUpdateWorkspace((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) =>
        r.id === id ? { ...r, completed: !r.completed } : r
      ),
    }));
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(workspace, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `krishi-seva-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header Summary */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#14532D]/12 mb-6">
        <div>
          <p className="text-xs font-semibold text-[#65A30D] mb-1">
            Personal Farm Records & Offline Storage
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14532D] tracking-tight">
            Namaste, {profile.name}
          </h1>
          <p className="text-xs sm:text-sm text-[#1F2937]/75 mt-1">
            Location: {profile.location.formattedAddress} · Language: {activeLang.nativeName} ·{' '}
            {workspace.isAuthenticated ? 'Signed-in Profile' : 'Local Device Session'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('weather')}
            className="px-4 py-2 bg-white border border-[#14532D]/20 text-[#14532D] text-xs font-semibold rounded-lg hover:bg-[#14532D]/5 cursor-pointer"
          >
            Change Location
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="px-4 py-2 bg-[#14532D] text-[#FAFAF0] text-xs font-semibold rounded-lg hover:bg-[#166534] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Records</span>
          </button>
        </div>
      </div>

      {/* KPI Strip (Tabular Numerals) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6 tabular-nums">
        <div className="bg-white rounded-xl border border-[#14532D]/12 p-4">
          <div className="text-xs text-[#1F2937]/65">Active Crops</div>
          <div className="font-mono text-2xl font-bold text-[#14532D] mt-1">{crops.length}</div>
        </div>
        <div className="bg-white rounded-xl border border-[#14532D]/12 p-4">
          <div className="text-xs text-[#1F2937]/65">Soil Records</div>
          <div className="font-mono text-2xl font-bold text-[#14532D] mt-1">{soilRecords.length}</div>
        </div>
        <div className="bg-white rounded-xl border border-[#14532D]/12 p-4">
          <div className="text-xs text-[#1F2937]/65">Disease Checks</div>
          <div className="font-mono text-2xl font-bold text-[#14532D] mt-1">{diseaseHistory.length}</div>
        </div>
        <div className="bg-white rounded-xl border border-[#14532D]/12 p-4">
          <div className="text-xs text-[#1F2937]/65">AI Consultations</div>
          <div className="font-mono text-2xl font-bold text-[#14532D] mt-1">{consultations.length}</div>
        </div>
        <div className="bg-white rounded-xl border border-[#14532D]/12 p-4">
          <div className="text-xs text-[#1F2937]/65">Saved Offline</div>
          <div className="font-mono text-2xl font-bold text-[#14532D] mt-1">{savedRecommendations.length}</div>
        </div>
      </div>

      {/* Dashboard Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-[#E7EFE3] rounded-xl mb-6 w-fit">
        {[
          { id: 'crops', label: 'My Crops' },
          { id: 'records', label: 'Disease, Soil & AI History' },
          { id: 'reminders', label: 'Farming Reminders' },
          { id: 'offline', label: 'Saved Offline Notes' },
          { id: 'profile', label: 'Farmer Profile & Privacy' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id as typeof activeTab)}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
              activeTab === t.id
                ? 'bg-[#14532D] text-[#FAFAF0]'
                : 'text-[#14532D] hover:bg-white/60'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: MY CROPS */}
      {activeTab === 'crops' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-white rounded-2xl border border-[#14532D]/12 p-5 space-y-3.5">
            <h2 className="font-display text-lg font-bold text-[#14532D] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#65A30D]" />
              <span>Add Crop Record</span>
            </h2>
            <input
              type="text"
              placeholder="Crop Name (e.g. Kharif Paddy)"
              value={newCropName}
              onChange={(e) => setNewCropName(e.target.value)}
              className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Seed Variety (e.g. Swarna)"
              value={newVariety}
              onChange={(e) => setNewVariety(e.target.value)}
              className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={newSeason}
                onChange={(e) => setNewSeason(e.target.value as typeof newSeason)}
                className="bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2 text-sm"
              >
                <option value="Kharif">Kharif</option>
                <option value="Rabi">Rabi</option>
                <option value="Zaid">Zaid</option>
                <option value="Perennial">Perennial</option>
              </select>
              <input
                type="number"
                step="0.5"
                value={newArea}
                onChange={(e) => setNewArea(e.target.value)}
                placeholder="Acres"
                className="bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2 text-sm font-mono"
              />
            </div>
            <input
              type="text"
              placeholder="Growth Stage (e.g. Tillering, Flowering)"
              value={newStage}
              onChange={(e) => setNewStage(e.target.value)}
              className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={handleAddCrop}
              className="w-full py-2.5 bg-[#14532D] text-[#FAFAF0] font-semibold text-sm rounded-xl hover:bg-[#166534] cursor-pointer min-h-[44px]"
            >
              Save Crop to Farm
            </button>
          </div>

          <div className="lg:col-span-8 space-y-4">
            {crops.map((crop) => (
              <article
                key={crop.id}
                className="bg-white rounded-2xl border border-[#14532D]/12 p-5 flex flex-wrap items-start justify-between gap-4"
              >
                <div>
                  <div className="text-xs text-[#65A30D] font-semibold tabular-nums">
                    {crop.season} · {crop.areaAcres} acres · Sown {crop.sowingDate}
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#14532D] mt-0.5 flex items-center gap-2">
                    <Sprout className="w-4 h-4 text-[#65A30D]" />
                    <span>{crop.cropName}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-[#1F2937]/80 mt-1">
                    Variety: {crop.variety} · Stage: <strong>{crop.growthStage}</strong> · Irrigation: {crop.waterSource}
                  </p>
                  {crop.notes && (
                    <p className="text-xs text-[#1F2937]/70 mt-1.5">{crop.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('crop-management')}
                    className="px-3 py-1.5 bg-[#FAFAF0] border border-[#14532D]/20 text-xs font-semibold text-[#14532D] rounded-lg cursor-pointer"
                  >
                    Lifecycle Guide
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCrop(crop.id)}
                    aria-label={`Remove ${crop.cropName}`}
                    className="p-2 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: DISEASE, SOIL & CONSULTATION HISTORY */}
      {activeTab === 'records' && (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-[#14532D]/12 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#14532D]">
                Disease Detection History
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('crop-doctor')}
                className="text-xs font-semibold text-[#65A30D] hover:underline cursor-pointer"
              >
                New Scan
              </button>
            </div>
            {diseaseHistory.length === 0 ? (
              <p className="text-xs text-[#1F2937]/65 py-6">
                No crop disease scans recorded yet. Run a photo inspection in Crop Doctor to save findings here.
              </p>
            ) : (
              diseaseHistory.map((d) => (
                <div key={d.id} className="p-3 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10 text-xs space-y-1">
                  <div className="font-semibold text-[#14532D]">{d.probableIdentification}</div>
                  <div className="text-[#1F2937]/70 tabular-nums">
                    {d.cropName} · {d.confidenceLevel} ({d.confidencePercent}%) · {new Date(d.date).toLocaleDateString('en-IN')}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="bg-white rounded-2xl border border-[#14532D]/12 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#14532D]">
                Soil Health Records
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('soil-health')}
                className="text-xs font-semibold text-[#65A30D] hover:underline cursor-pointer"
              >
                Add Record
              </button>
            </div>
            {soilRecords.length === 0 ? (
              <p className="text-xs text-[#1F2937]/65 py-6">
                No soil checks logged yet. Upload a soil photo or enter your Soil Health Card lab report.
              </p>
            ) : (
              soilRecords.map((s) => (
                <div key={s.id} className="p-3 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10 text-xs space-y-1">
                  <div className="font-semibold text-[#14532D]">{s.title}</div>
                  <div className="text-[#1F2937]/75 line-clamp-2">{s.summary}</div>
                </div>
              ))
            )}
          </div>

          <div className="bg-white rounded-2xl border border-[#14532D]/12 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#14532D]">
                KRISHI SAKHA Consultations
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('sakha')}
                className="text-xs font-semibold text-[#65A30D] hover:underline cursor-pointer"
              >
                Ask AI
              </button>
            </div>
            {consultations.length === 0 ? (
              <p className="text-xs text-[#1F2937]/65 py-6">
                Your voice and text conversations with KRISHI SAKHA will appear here for easy review.
              </p>
            ) : (
              consultations.map((c) => (
                <div key={c.id} className="p-3 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10 text-xs space-y-1">
                  <div className="font-semibold text-[#14532D] line-clamp-2">{c.question}</div>
                  <div className="text-[#1F2937]/70">
                    {c.language} · {new Date(c.date).toLocaleDateString('en-IN')}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: REMINDERS */}
      {activeTab === 'reminders' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-white rounded-2xl border border-[#14532D]/12 p-5 space-y-3">
            <h2 className="font-display text-lg font-bold text-[#14532D] flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-[#65A30D]" />
              <span>Add Farming Reminder</span>
            </h2>
            <input
              type="text"
              placeholder="Task (e.g., Spray 5% Neem extract in evening)"
              value={remTitle}
              onChange={(e) => setRemTitle(e.target.value)}
              className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Crop / Plot"
              value={remCrop}
              onChange={(e) => setRemCrop(e.target.value)}
              className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="date"
                value={remDate}
                onChange={(e) => setRemDate(e.target.value)}
                className="bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2 text-xs font-mono"
              />
              <select
                value={remCat}
                onChange={(e) => setRemCat(e.target.value as FarmingReminder['category'])}
                className="bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2 text-xs"
              >
                <option value="Inspection">Inspection</option>
                <option value="Irrigation">Irrigation</option>
                <option value="Nutrient">Nutrient</option>
                <option value="Soil Test">Soil Test</option>
                <option value="Harvest">Harvest</option>
              </select>
            </div>
            <button
              type="button"
              onClick={handleAddReminder}
              className="w-full py-2.5 bg-[#14532D] text-[#FAFAF0] font-semibold text-sm rounded-xl hover:bg-[#166534] cursor-pointer"
            >
              Add Reminder
            </button>
          </div>

          <div className="lg:col-span-8 space-y-3">
            {reminders.map((rem) => (
              <div
                key={rem.id}
                className="bg-white rounded-xl border border-[#14532D]/12 p-4 flex items-center justify-between gap-4"
              >
                <button
                  type="button"
                  onClick={() => handleToggleReminder(rem.id)}
                  className="flex items-center gap-3 text-left flex-1 cursor-pointer"
                >
                  <span
                    className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 ${
                      rem.completed
                        ? 'bg-[#65A30D] border-[#65A30D] text-white'
                        : 'border-[#14532D]/30 bg-[#FAFAF0]'
                    }`}
                  >
                    {rem.completed && <Check className="w-4 h-4" />}
                  </span>
                  <div>
                    <div
                      className={`text-sm font-semibold ${
                        rem.completed ? 'line-through text-[#1F2937]/45' : 'text-[#14532D]'
                      }`}
                    >
                      {rem.title}
                    </div>
                    <div className="text-xs text-[#1F2937]/65 font-mono tabular-nums">
                      {rem.category} · {rem.cropName} · Due {rem.dueDate}
                    </div>
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: OFFLINE SAVED RECOMMENDATIONS */}
      {activeTab === 'offline' && (
        <div className="space-y-4">
          {savedRecommendations.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#14532D]/12 p-8 text-center">
              <Bookmark className="w-8 h-8 text-[#14532D]/45 mx-auto mb-2" />
              <p className="font-display font-bold text-[#14532D]">No Offline Notes Saved Yet</p>
              <p className="text-xs text-[#1F2937]/70 mt-1">
                Tap “Save Offline” inside KRISHI SAKHA, Crop Doctor, Soil Health, Weather, or Crop Guide to keep critical recommendations available even without mobile signal.
              </p>
            </div>
          ) : (
            savedRecommendations.map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-2xl border border-[#14532D]/12 p-5 sm:p-6 space-y-2"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs text-[#65A30D] font-semibold">
                    {item.source} · Saved {new Date(item.date).toLocaleDateString('en-IN')}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateWorkspace((prev) => ({
                        ...prev,
                        savedRecommendations: prev.savedRecommendations.filter((s) => s.id !== item.id),
                      }))
                    }
                    className="text-xs text-red-700 hover:underline cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
                <h3 className="font-display text-lg font-bold text-[#14532D]">{item.title}</h3>
                <p className="text-sm text-[#1F2937]/85 whitespace-pre-wrap leading-relaxed">
                  {item.content}
                </p>
              </article>
            ))
          )}
        </div>
      )}

      {/* TAB 5: PROFILE, LOGIN & DATA PRIVACY CONTROLS */}
      {activeTab === 'profile' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-[#14532D]/12 p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#14532D] flex items-center gap-2">
              <User className="w-5 h-5 text-[#65A30D]" />
              <span>Farmer Account & Preferences</span>
            </h2>

            <div>
              <label className="block text-xs font-semibold text-[#14532D] mb-1">Farmer Name</label>
              <input
                type="text"
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
                className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14532D] mb-1">
                Mobile Number (Optional, stays on your device)
              </label>
              <input
                type="tel"
                value={loginPhone}
                onChange={(e) => setLoginPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2.5 text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14532D] mb-1">
                Preferred Language
              </label>
              <select
                value={profile.preferredLanguage}
                onChange={(e) =>
                  onUpdateWorkspace((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, preferredLanguage: e.target.value },
                  }))
                }
                className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2.5 text-sm"
              >
                {INDIAN_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName} ({l.name})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14532D] mb-1">
                4-Digit Local Passcode (Optional)
              </label>
              <input
                type="password"
                maxLength={6}
                value={loginPin}
                onChange={(e) => setLoginPin(e.target.value)}
                placeholder="Set local device passcode"
                className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2.5 text-sm font-mono"
              />
            </div>

            {loginMessage && (
              <p className="text-xs font-semibold text-[#14532D] bg-[#E7EFE3] p-3 rounded-lg">
                {loginMessage}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleSaveProfileLogin}
                className="px-5 py-2.5 bg-[#14532D] text-[#FAFAF0] text-sm font-semibold rounded-xl hover:bg-[#166534] cursor-pointer"
              >
                Save & Activate Profile
              </button>
              {workspace.isAuthenticated && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateWorkspace((prev) => ({ ...prev, isAuthenticated: false }))
                  }
                  className="px-4 py-2.5 border border-[#14532D]/20 text-sm font-semibold text-[#14532D] rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out Session</span>
                </button>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#14532D]/12 p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#14532D] flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#65A30D]" />
              <span>Data Privacy & Local Storage Controls</span>
            </h2>
            <p className="text-sm text-[#1F2937]/80 leading-relaxed">
              Your crop logs, soil reports, reminders, and offline saved guides are stored privately in your browser’s local storage for instant access even in low-connectivity fields. Uploaded crop and soil images are processed for your immediate request and are never sold or shared.
            </p>
            <div className="pt-3 border-t border-[#14532D]/10 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleExportJson}
                className="px-4 py-2.5 bg-[#FAFAF0] border border-[#14532D]/20 text-[#14532D] text-xs sm:text-sm font-semibold rounded-xl inline-flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Farm Backup (JSON)</span>
              </button>

              <button
                type="button"
                onClick={onClearWorkspace}
                className="px-4 py-2.5 bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm font-semibold rounded-xl hover:bg-red-100 cursor-pointer"
              >
                Reset & Clear Local Farm Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
