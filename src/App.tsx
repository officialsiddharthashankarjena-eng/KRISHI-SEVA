import { useEffect, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { ChatMessage, PageRoute } from './types/krishi';
import { getLanguageByCode } from './data/translations';
import {
  WorkspaceState,
  clearWorkspaceState,
  loadWorkspaceState,
  saveWorkspaceState,
} from './utils/storage';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { KrishiSakhaChat } from './components/KrishiSakhaChat';
import { CropDoctor } from './components/CropDoctor';
import { SoilHealth } from './components/SoilHealth';
import { WeatherLocation } from './components/WeatherLocation';
import { CropManagement } from './components/CropManagement';
import { NaturalFarming } from './components/NaturalFarming';
import { FarmerAwareness } from './components/FarmerAwareness';
import { FarmerDashboard } from './components/FarmerDashboard';
import { AboutPage, ContactPage } from './components/AboutAndContact';
import { Footer } from './components/Footer';
import { stopActiveSpeech } from './utils/media';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [workspace, setWorkspace] = useState<WorkspaceState>(() => loadWorkspaceState());
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const [aiDemoMode, setAiDemoMode] = useState(false);
  const [pendingSakhaPrompt, setPendingSakhaPrompt] = useState<string | null>(null);
  const [sakhaMessages, setSakhaMessages] = useState<ChatMessage[]>(() => {
    const lang = getLanguageByCode(workspace.profile.preferredLanguage);
    return [
      {
        id: 'welcome',
        role: 'assistant',
        text: `${lang.greeting}\n\nYou can ask about crop diseases, insect attacks, fertilizers, irrigation, or soil health in ${lang.name}. Attach a plant photo or tap the microphone to speak.`,
        timestamp: new Date().toISOString(),
      },
    ];
  });

  const handleResetSakhaChat = (langCode: string) => {
    const lang = getLanguageByCode(langCode);
    setSakhaMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        text: `${lang.greeting}\n\nYou can ask about crop diseases, insect attacks, fertilizers, irrigation, or soil health in ${lang.name}. Attach a plant photo or tap the microphone to speak.`,
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  useEffect(() => {
    saveWorkspaceState(workspace);
  }, [workspace]);

  useEffect(() => {
    const onQuota = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { aiConfigured?: boolean } | null) => {
        if (data && data.aiConfigured === false) {
          setAiDemoMode(true);
        }
      })
      .catch(() => {
        // Ignore transient network checks on offline view
      });
  }, []);

  const handleNavigate = (page: PageRoute) => {
    stopActiveSpeech();
    setCurrentPage(page);
  };

  const handleQuickAskSakha = (prompt: string) => {
    setPendingSakhaPrompt(prompt);
    handleNavigate('sakha');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeLanguage = (code: string) => {
    setWorkspace((prev) => ({
      ...prev,
      profile: { ...prev.profile, preferredLanguage: code },
    }));
  };

  const locationLabel = `${workspace.profile.location.district}, ${workspace.profile.location.state}`;
  const farmerCrops = workspace.crops.map((c) => c.cropName);
  const farmerContext = `Farmer: ${workspace.profile.name}, Farm Size: ${workspace.profile.farmSizeAcres} acres, Soil: ${workspace.profile.primarySoilType}, Active Crops: ${farmerCrops.join(', ') || 'None listed'}`;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#FAFAF0] bg-organic-grain text-[#1F2937]">
        {gmpQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        {aiDemoMode && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-950 px-4 py-2 text-xs text-center">
            Demo Mode: Live AI assistant, image diagnostics, and voice transcription are awaiting a configured server GEMINI_API_KEY. Offline farming guides, verified schemes, and local weather remain available.
          </div>
        )}

        <Navbar
          currentPage={currentPage}
          onNavigate={handleNavigate}
          languageCode={workspace.profile.preferredLanguage}
          onChangeLanguage={handleChangeLanguage}
        />

        <motion.main
          key={currentPage}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="flex-1"
        >
          {currentPage === 'home' && (
            <LandingPage
              languageCode={workspace.profile.preferredLanguage}
              onChangeLanguage={handleChangeLanguage}
              onNavigate={handleNavigate}
              onQuickAskSakha={handleQuickAskSakha}
              farmerName={workspace.profile.name}
              locationLabel={locationLabel}
            />
          )}

          {currentPage === 'sakha' && (
            <KrishiSakhaChat
              languageCode={workspace.profile.preferredLanguage}
              onChangeLanguage={handleChangeLanguage}
              locationLabel={workspace.profile.location.formattedAddress}
              farmerContext={farmerContext}
              messages={sakhaMessages}
              setMessages={setSakhaMessages}
              onResetChat={() => handleResetSakhaChat(workspace.profile.preferredLanguage)}
              initialPrompt={pendingSakhaPrompt}
              onConsumeInitialPrompt={() => setPendingSakhaPrompt(null)}
              onSaveConsultation={(record) =>
                setWorkspace((prev) => ({
                  ...prev,
                  consultations: [record, ...prev.consultations].slice(0, 30),
                }))
              }
              onSaveOffline={(rec) =>
                setWorkspace((prev) => ({
                  ...prev,
                  savedRecommendations: [rec, ...prev.savedRecommendations],
                }))
              }
            />
          )}

          {currentPage === 'crop-doctor' && (
            <CropDoctor
              languageCode={workspace.profile.preferredLanguage}
              onLogDetection={(record) =>
                setWorkspace((prev) => ({
                  ...prev,
                  diseaseHistory: [record, ...prev.diseaseHistory].slice(0, 30),
                }))
              }
              onSaveOffline={(rec) =>
                setWorkspace((prev) => ({
                  ...prev,
                  savedRecommendations: [rec, ...prev.savedRecommendations],
                }))
              }
            />
          )}

          {currentPage === 'soil-health' && (
            <SoilHealth
              languageCode={workspace.profile.preferredLanguage}
              locationLabel={workspace.profile.location.formattedAddress}
              onLogSoilRecord={(rec) =>
                setWorkspace((prev) => ({
                  ...prev,
                  soilRecords: [rec, ...prev.soilRecords].slice(0, 30),
                }))
              }
              onSaveOffline={(rec) =>
                setWorkspace((prev) => ({
                  ...prev,
                  savedRecommendations: [rec, ...prev.savedRecommendations],
                }))
              }
            />
          )}

          {currentPage === 'weather' && (
            <WeatherLocation
              location={workspace.profile.location}
              onUpdateLocation={(loc) =>
                setWorkspace((prev) => ({
                  ...prev,
                  profile: { ...prev.profile, location: loc },
                }))
              }
              languageCode={workspace.profile.preferredLanguage}
              farmerCrops={farmerCrops}
              onSaveOffline={(rec) =>
                setWorkspace((prev) => ({
                  ...prev,
                  savedRecommendations: [rec, ...prev.savedRecommendations],
                }))
              }
            />
          )}

          {currentPage === 'crop-management' && (
            <CropManagement
              location={workspace.profile.location}
              languageCode={workspace.profile.preferredLanguage}
              onSaveOffline={(rec) =>
                setWorkspace((prev) => ({
                  ...prev,
                  savedRecommendations: [rec, ...prev.savedRecommendations],
                }))
              }
            />
          )}

          {currentPage === 'natural-farming' && <NaturalFarming />}

          {currentPage === 'awareness' && (
            <FarmerAwareness
              languageCode={workspace.profile.preferredLanguage}
              stateName={workspace.profile.location.state}
            />
          )}

          {currentPage === 'dashboard' && (
            <FarmerDashboard
              workspace={workspace}
              onUpdateWorkspace={setWorkspace}
              onClearWorkspace={() => setWorkspace(clearWorkspaceState())}
              onNavigate={handleNavigate}
            />
          )}

          {currentPage === 'about' && <AboutPage onNavigate={handleNavigate} />}

          {currentPage === 'contact' && <ContactPage />}
        </motion.main>

        <Footer onNavigate={handleNavigate} />
      </div>
    </MotionConfig>
  );
}
