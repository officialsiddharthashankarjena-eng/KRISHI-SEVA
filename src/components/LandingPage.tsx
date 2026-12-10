import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Camera,
  CloudRain,
  Globe,
  Leaf,
  MessageSquare,
  Pause,
  PhoneCall,
  Play,
  Send,
  ShieldCheck,
  Sprout,
  UserCheck,
} from 'lucide-react';
import { PageRoute } from '../types/krishi';
import { INDIAN_LANGUAGES, getLanguageByCode, getUiStrings } from '../data/translations';

interface LandingPageProps {
  languageCode: string;
  onChangeLanguage: (code: string) => void;
  onNavigate: (page: PageRoute) => void;
  onQuickAskSakha: (prompt: string) => void;
  farmerName: string;
  locationLabel: string;
}

const HERO_SCENES = [
  {
    src: '/src/assets/images/hero_indian_farmland_1796882961111.jpg',
    alt: 'Lush green irrigated paddy and mustard fields across rural India at golden hour',
    label: '01. Green Crop Fields',
  },
  {
    src: '/src/assets/images/irrigation_smart_farm_1796882962643.jpg',
    alt: 'Precision solar drip irrigation system watering vibrant Indian vegetable rows at sunrise',
    label: '02. Solar Drip Irrigation',
  },
];

const SEASONAL_EXPLORER = {
  Kharif: {
    window: 'June – October (Monsoon)',
    crops: 'Paddy (Rice), Maize, Soybean, Cotton, Groundnut, Tur (Arhar)',
    moistureFocus:
      'Maintain bund drainage to avoid waterlogging; adopt Direct Seeded Rice (DSR) or alternate wetting and drying to conserve water.',
    pestWatch:
      'Watch for stem borer, leaf folder, and brown plant hopper after humid spells; install pheromone traps at 5/acre.',
    quickPrompt: 'Give me Kharif paddy & monsoon crop care guidance including drainage and pest traps.',
  },
  Rabi: {
    window: 'October – March (Winter)',
    crops: 'Wheat, Mustard, Chickpea (Chana), Barley, Potato, Pea',
    moistureFocus:
      'Critical irrigation at Crown Root Initiation (21 days after sowing) for wheat; avoid over-irrigation during flowering in mustard.',
    pestWatch:
      'Monitor mustard aphids during cloudy January days and yellow rust streaks on wheat leaves; scout field borders twice weekly.',
    quickPrompt: 'What is the ideal irrigation and aphid prevention schedule for Rabi wheat and mustard?',
  },
  Zaid: {
    window: 'March – June (Summer)',
    crops: 'Moong (Green Gram), Watermelon, Muskmelon, Cucumber, Fodder Maize',
    moistureFocus:
      'Use organic straw mulching (5–7 cm) and early-morning/evening drip irrigation to reduce midday evaporation losses.',
    pestWatch:
      'Inspect undersides of cucurbit and moong leaves for whiteflies, mites, and thrips; protect pollinators by avoiding evening-only sprays.',
    quickPrompt: 'How do I protect summer Zaid vegetable and moong crops from heat stress and whiteflies?',
  },
} as const;

export function LandingPage({
  languageCode,
  onChangeLanguage,
  onNavigate,
  onQuickAskSakha,
  farmerName,
  locationLabel,
}: LandingPageProps) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [quickQuestion, setQuickQuestion] = useState('');
  const [selectedSeason, setSelectedSeason] = useState<'Kharif' | 'Rabi' | 'Zaid'>('Rabi');
  const strings = getUiStrings(languageCode);
  const activeLang = getLanguageByCode(languageCode);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % HERO_SCENES.length);
    }, 8500);
    return () => clearInterval(timer);
  }, [isAutoPlaying]);

  const go = (page: PageRoute) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const seasonData = SEASONAL_EXPLORER[selectedSeason];

  return (
    <div className="bg-[#FAFAF0] text-[#1F2937]">
      {/* 1. CINEMATIC ANIMATED HERO SECTION */}
      <section className="relative min-h-[84vh] flex items-center overflow-hidden bg-[#0E3A1F]">
        {/* Animated Multi-Frame Agricultural Film Loop */}
        {HERO_SCENES.map((scene, idx) => (
          <div
            key={scene.src}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              idx === sceneIdx ? 'opacity-100' : 'opacity-0'
            }`}
            aria-hidden={idx !== sceneIdx}
          >
            <img
              src={scene.src}
              alt={scene.alt}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover ${isAutoPlaying ? 'animate-kenburns' : ''}`}
            />
          </div>
        ))}

        {/* Measured Contrast Scrim for >= 4.5:1 WCAG AA readability */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#092916]/90 via-[#0E3A1F]/75 to-[#0E3A1F]/45"
          aria-hidden="true"
        />

        {/* Subtle Floating Leaf SVG Particles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <svg
            className="absolute top-[18%] right-[14%] w-10 h-10 text-[#EAB308]/35 animate-float-leaf"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 0 0 8 20C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z" />
          </svg>
          <svg
            className="absolute bottom-[22%] right-[28%] w-7 h-7 text-[#65A30D]/40 animate-float-leaf"
            style={{ animationDelay: '3s' }}
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 0 0 8 20C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z" />
          </svg>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20 w-full">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <p className="text-sm sm:text-base font-medium text-[#EAB308] mb-4 tracking-normal">
                {strings.heroTagline}
              </p>

              <h1
                className="font-display font-bold text-[#FAFAF0] tracking-tight leading-[1.08] mb-5 max-w-3xl"
                style={{ fontSize: 'clamp(2.25rem, 4.3vw, 3.85rem)', textWrap: 'balance' }}
              >
                {strings.heroHeading}
              </h1>

              <p className="text-base sm:text-lg text-[#FAFAF0]/90 leading-relaxed max-w-2xl mb-8">
                {strings.heroSubheading}
              </p>

              {/* Two Prominent Hero Buttons */}
              <div className="flex flex-wrap items-center gap-4 mb-8">
                <button
                  type="button"
                  onClick={() => go('sakha')}
                  className="px-6 py-3.5 bg-[#EAB308] text-[#14532D] font-bold text-sm sm:text-base rounded-lg hover:bg-[#FACC15] active:scale-[0.98] transition-all inline-flex items-center gap-2.5 cursor-pointer min-h-[48px] shadow-md"
                >
                  <MessageSquare className="w-5 h-5" />
                  <span>{strings.talkToSakha}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('farming-solutions');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-6 py-3.5 bg-[#FAFAF0]/12 backdrop-blur-md border border-[#FAFAF0]/35 text-[#FAFAF0] font-semibold text-sm sm:text-base rounded-lg hover:bg-[#FAFAF0]/20 active:scale-[0.98] transition-all inline-flex items-center gap-2 cursor-pointer min-h-[48px]"
                >
                  <span>{strings.exploreSolutions}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Language, Farm Location & Scene Controls Strip */}
              <div className="bg-[#0B2E19]/75 backdrop-blur-md border border-[#FAFAF0]/15 rounded-xl p-4 max-w-2xl space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Globe className="w-5 h-5 text-[#EAB308] shrink-0" />
                    <div>
                      <label
                        htmlFor="hero-lang-select"
                        className="block text-xs text-[#FAFAF0]/75"
                      >
                        Choose Your Language (22 Scheduled Indian Languages + English)
                      </label>
                      <select
                        id="hero-lang-select"
                        value={languageCode}
                        onChange={(e) => onChangeLanguage(e.target.value)}
                        className="mt-0.5 bg-transparent text-[#FAFAF0] font-semibold text-sm focus:outline-none cursor-pointer"
                      >
                        {INDIAN_LANGUAGES.map((l) => (
                          <option key={l.code} value={l.code} className="text-[#1F2937] bg-white">
                            {l.nativeName} — {l.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="sm:border-l sm:border-[#FAFAF0]/15 sm:pl-4 flex items-center justify-between gap-4">
                    <div className="text-xs text-[#FAFAF0]/80">
                      <span className="block text-[#FAFAF0]/60">Active Farm Profile</span>
                      <span className="font-semibold text-[#FAFAF0]">
                        {farmerName} · {locationLabel}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => go('dashboard')}
                      className="text-xs font-semibold text-[#EAB308] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Open Dashboard
                    </button>
                  </div>
                </div>

                {/* Interactive Background Film Scene Switcher */}
                <div className="pt-2.5 border-t border-[#FAFAF0]/12 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5">
                    {HERO_SCENES.map((scene, idx) => (
                      <button
                        key={scene.label}
                        type="button"
                        onClick={() => setSceneIdx(idx)}
                        className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          idx === sceneIdx
                            ? 'bg-[#EAB308] text-[#14532D]'
                            : 'text-[#FAFAF0]/75 hover:text-[#FAFAF0] hover:bg-[#FAFAF0]/10'
                        }`}
                      >
                        {scene.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAutoPlaying((prev) => !prev)}
                    className="inline-flex items-center gap-1 text-[#FAFAF0]/80 hover:text-[#FAFAF0] px-2 py-1 rounded hover:bg-[#FAFAF0]/10 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isAutoPlaying ? 'Pause View' : 'Play View'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive KRISHI SAKHA Companion Card */}
            <div className="lg:col-span-5">
              <div className="bg-[#FAFAF0]/95 backdrop-blur-md rounded-2xl p-5 sm:p-6 border border-[#FAFAF0]/30 shadow-xl space-y-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src="/src/assets/images/krishi_sakha_companion_1796882961069.jpg"
                    alt="KRISHI SAKHA agricultural expert inspecting healthy wheat in the field"
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#14532D]/15"
                  />
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#14532D]">
                      KRISHI SAKHA
                    </h2>
                    <p className="text-xs text-[#1F2937]/70">
                      24/7 Voice & Photo Companion · {activeLang.nativeName}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-[#1F2937] bg-[#F3F4E6] rounded-lg p-3 leading-relaxed">
                  “{activeLang.greeting}”
                </p>

                {/* Interactive Quick-Ask Form */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (quickQuestion.trim()) {
                      onQuickAskSakha(quickQuestion.trim());
                    } else {
                      go('sakha');
                    }
                  }}
                  className="space-y-2.5"
                >
                  <label htmlFor="hero-quick-ask" className="block text-xs font-semibold text-[#14532D]">
                    Ask a Quick Question Right Here
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="hero-quick-ask"
                      type="text"
                      value={quickQuestion}
                      onChange={(e) => setQuickQuestion(e.target.value)}
                      placeholder="e.g., Wheat leaves turning yellow..."
                      className="flex-1 bg-white border border-[#14532D]/20 rounded-lg px-3 py-2 text-xs sm:text-sm text-[#1F2937] focus:outline-none focus:border-[#14532D]"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 bg-[#14532D] text-[#FAFAF0] text-xs font-semibold rounded-lg hover:bg-[#166534] transition-colors inline-flex items-center gap-1.5 cursor-pointer shrink-0 min-h-[40px]"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Ask</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {[
                      { label: 'Yellow leaves', q: 'Why are my crop leaves turning yellow and how do I treat it?' },
                      { label: 'Neem spray mix', q: 'How do I prepare safe neem spray for aphids and sucking pests?' },
                      { label: 'Irrigation timing', q: 'What is the best time of day and stage to irrigate my crop?' },
                    ].map((chip) => (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => onQuickAskSakha(chip.q)}
                        className="px-2.5 py-1 rounded-md bg-white border border-[#14532D]/15 hover:border-[#14532D] hover:bg-[#14532D]/5 text-xs font-medium text-[#14532D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                </form>

                <div className="grid grid-cols-2 gap-2.5 text-xs pt-2 border-t border-[#14532D]/10">
                  <button
                    type="button"
                    onClick={() => go('crop-doctor')}
                    className="p-2.5 rounded-lg bg-white border border-[#14532D]/12 hover:border-[#14532D] hover:bg-[#FAFAF0] text-left font-medium text-[#14532D] cursor-pointer transition-colors"
                  >
                    Identify Crop Problem
                  </button>
                  <button
                    type="button"
                    onClick={() => go('soil-health')}
                    className="p-2.5 rounded-lg bg-white border border-[#14532D]/12 hover:border-[#14532D] hover:bg-[#FAFAF0] text-left font-medium text-[#14532D] cursor-pointer transition-colors"
                  >
                    Soil Health Report
                  </button>
                  <button
                    type="button"
                    onClick={() => go('weather')}
                    className="p-2.5 rounded-lg bg-white border border-[#14532D]/12 hover:border-[#14532D] hover:bg-[#FAFAF0] text-left font-medium text-[#14532D] cursor-pointer transition-colors"
                  >
                    Live Weather & Alerts
                  </button>
                  <button
                    type="button"
                    onClick={() => go('natural-farming')}
                    className="p-2.5 rounded-lg bg-white border border-[#14532D]/12 hover:border-[#14532D] hover:bg-[#FAFAF0] text-left font-medium text-[#14532D] cursor-pointer transition-colors"
                  >
                    Go Natural Guide
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SUPPORTING TAGLINE & PLATFORM CAPABILITY METRICS BAR */}
      <section className="border-b border-[#14532D]/10 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="font-display text-lg sm:text-xl font-semibold text-[#14532D]">
                Empowering Farmers, Protecting Nature, Growing a Better Future.
              </p>
              <p className="text-sm text-[#1F2937]/70 mt-1">
                Designed for rural accessibility: voice-assisted answers, compressed photo uploads, and offline-saved recommendations.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 shrink-0 tabular-nums">
              <div>
                <div className="font-mono text-2xl font-semibold text-[#14532D]">23</div>
                <div className="text-xs text-[#1F2937]/70">Indian Languages</div>
              </div>
              <div>
                <div className="font-mono text-2xl font-semibold text-[#14532D]">11</div>
                <div className="text-xs text-[#1F2937]/70">Crop Lifecycle Stages</div>
              </div>
              <div>
                <div className="font-mono text-2xl font-semibold text-[#14532D]">7-Day</div>
                <div className="text-xs text-[#1F2937]/70">Live Farm Weather</div>
              </div>
              <div>
                <div className="font-mono text-2xl font-semibold text-[#14532D]">24/7</div>
                <div className="text-xs text-[#1F2937]/70">KRISHI SAKHA AI</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2B. INTERACTIVE SEASONAL FARMING EXPLORER */}
      <section className="border-b border-[#14532D]/10 bg-[#F4F6EA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold text-[#65A30D] mb-1">
                Interactive Seasonal Advisory
              </p>
              <h2 className="font-display text-2xl font-bold text-[#14532D]">
                Explore Focus Areas by Indian Crop Season
              </h2>
            </div>

            <div className="inline-flex p-1 bg-white border border-[#14532D]/12 rounded-xl self-start">
              {(['Kharif', 'Rabi', 'Zaid'] as const).map((season) => (
                <button
                  key={season}
                  type="button"
                  onClick={() => setSelectedSeason(season)}
                  className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                    selectedSeason === season
                      ? 'bg-[#14532D] text-[#FAFAF0]'
                      : 'text-[#14532D] hover:bg-[#14532D]/5'
                  }`}
                >
                  {season}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#14532D]/12 p-6 grid md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#1F2937]/70">
                <span className="font-semibold text-[#14532D]">{selectedSeason} Season</span>
                <span aria-hidden="true">·</span>
                <span>{seasonData.window}</span>
                <span aria-hidden="true">·</span>
                <span>Region: {locationLabel}</span>
              </div>
              <div className="grid sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="text-xs font-semibold text-[#65A30D] mb-1">Major Crops</div>
                  <p className="text-[#1F2937]/85 leading-relaxed">{seasonData.crops}</p>
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#65A30D] mb-1">Water & Soil Care</div>
                  <p className="text-[#1F2937]/85 leading-relaxed">{seasonData.moistureFocus}</p>
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#65A30D] mb-1">Pest Watch</div>
                  <p className="text-[#1F2937]/85 leading-relaxed">{seasonData.pestWatch}</p>
                </div>
              </div>
            </div>

            <div className="md:col-span-4 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => onQuickAskSakha(seasonData.quickPrompt)}
                className="w-full px-4 py-3 bg-[#EAB308] text-[#14532D] font-bold text-xs sm:text-sm rounded-xl hover:bg-[#FACC15] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Ask KRISHI SAKHA ({selectedSeason})</span>
              </button>
              <button
                type="button"
                onClick={() => go('crop-management')}
                className="w-full px-4 py-2.5 border border-[#14532D]/20 text-[#14532D] font-semibold text-xs sm:text-sm rounded-xl hover:bg-[#14532D]/5 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
              >
                <Sprout className="w-4 h-4" />
                <span>Build {selectedSeason} Crop Plan</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CORE FARMING SOLUTIONS (ASYMMETRIC BENTO GRID) */}
      <section id="farming-solutions" className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold text-[#65A30D] tracking-wide mb-2">
            Complete Digital Agricultural Companion
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#14532D] tracking-tight">
            Practical tools from soil preparation to safe harvest
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Card 1: Crop Doctor (Span 7) */}
          <article className="md:col-span-7 bg-white rounded-2xl border border-[#14532D]/12 overflow-hidden flex flex-col">
            <div className="aspect-[16/9] overflow-hidden bg-[#E7EFE3]">
              <img
                src="/src/assets/images/crop_disease_showcase_1796882960742.jpg"
                alt="Macro view of healthy and leaf-spot affected crop foliage"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#1F2937]/65 mb-2">
                  <span>01</span>
                  <span aria-hidden="true">·</span>
                  <span>Multimodal Vision Triage</span>
                  <span aria-hidden="true">·</span>
                  <span>Camera & Upload</span>
                </div>
                <h3 className="font-display text-2xl font-bold text-[#14532D] mb-2">
                  Identify Your Crop Problem
                </h3>
                <p className="text-sm text-[#1F2937]/80 leading-relaxed mb-5">
                  Snap or upload photos of yellowing leaves, stem borers, root rot, or fruit spots. Receive preliminary identification, confidence levels, organic biological control options, scientific treatments, and guidance on when KVK specialist inspection is essential.
                </p>
              </div>
              <button
                type="button"
                onClick={() => go('crop-doctor')}
                className="self-start px-5 py-2.5 bg-[#14532D] text-[#FAFAF0] text-sm font-semibold rounded-lg hover:bg-[#166534] transition-colors inline-flex items-center gap-2 cursor-pointer min-h-[44px]"
              >
                <Camera className="w-4 h-4" />
                <span>Open Crop Doctor</span>
              </button>
            </div>
          </article>

          {/* Card 2: Smart Soil Health (Span 5) */}
          <article className="md:col-span-5 bg-white rounded-2xl border border-[#14532D]/12 overflow-hidden flex flex-col">
            <div className="aspect-[4/3] overflow-hidden bg-[#E7EFE3]">
              <img
                src="/src/assets/images/soil_health_hands_1796882962694.jpg"
                alt="Farmer hands holding dark loamy soil and a young green seedling"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#1F2937]/65 mb-2">
                  <span>02</span>
                  <span aria-hidden="true">·</span>
                  <span>Physical Check & Lab Card Analysis</span>
                </div>
                <h3 className="font-display text-2xl font-bold text-[#14532D] mb-2">
                  Know Your Soil, Grow Better
                </h3>
                <p className="text-sm text-[#1F2937]/80 leading-relaxed mb-5">
                  Assess visible soil surface crusting, organic matter, and waterlogging from field photos—or enter your Soil Health Card lab report (pH, N-P-K, Organic Carbon) for balanced amendment and crop suitability advice.
                </p>
              </div>
              <button
                type="button"
                onClick={() => go('soil-health')}
                className="self-start px-5 py-2.5 bg-[#65A30D] text-white text-sm font-semibold rounded-lg hover:bg-[#4D7C0F] transition-colors inline-flex items-center gap-2 cursor-pointer min-h-[44px]"
              >
                <Sprout className="w-4 h-4" />
                <span>Analyze Soil Health</span>
              </button>
            </div>
          </article>

          {/* Card 3: Go Natural (Span 5) */}
          <article className="md:col-span-5 bg-white rounded-2xl border border-[#14532D]/12 overflow-hidden flex flex-col">
            <div className="aspect-[4/3] overflow-hidden bg-[#E7EFE3]">
              <img
                src="/src/assets/images/natural_farming_neem_1796882961261.jpg"
                alt="Fresh neem leaves, vermicompost in clay bowl, and healthy vegetable seedlings"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#1F2937]/65 mb-2">
                  <span>03</span>
                  <span aria-hidden="true">·</span>
                  <span>Integrated Pest Management</span>
                </div>
                <h3 className="font-display text-xl font-bold text-[#14532D] mb-2">
                  GO NATURAL – Protect Your Crops & Soil
                </h3>
                <p className="text-sm text-[#1F2937]/80 leading-relaxed mb-5">
                  Step-by-step preparation for Neem Seed Kernel Extract, vermicomposting, biofertilizers, crop rotation, and IPM—with honest guidance on safe usage and scientific limitations.
                </p>
              </div>
              <button
                type="button"
                onClick={() => go('natural-farming')}
                className="self-start px-5 py-2.5 border border-[#14532D] text-[#14532D] text-sm font-semibold rounded-lg hover:bg-[#14532D] hover:text-[#FAFAF0] transition-colors inline-flex items-center gap-2 cursor-pointer min-h-[44px]"
              >
                <Leaf className="w-4 h-4" />
                <span>Explore Natural Farming</span>
              </button>
            </div>
          </article>

          {/* Card 4: Weather, Crop Management & Schemes (Span 7) */}
          <article className="md:col-span-7 bg-white rounded-2xl border border-[#14532D]/12 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#1F2937]/65 mb-2">
                <span>04</span>
                <span aria-hidden="true">·</span>
                <span>Hyperlocal Advisory & Farmer Welfare</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[#14532D] mb-4">
                Live Weather Intelligence, Crop Lifecycles & Verified Schemes
              </h3>

              <div className="grid sm:grid-cols-2 gap-5 my-6">
                <button
                  type="button"
                  onClick={() => go('weather')}
                  className="text-left p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/12 hover:border-[#14532D] transition-colors cursor-pointer"
                >
                  <CloudRain className="w-5 h-5 text-[#14532D] mb-2" />
                  <div className="font-semibold text-[#14532D] text-sm">
                    Smart Weather & Location Map
                  </div>
                  <p className="text-xs text-[#1F2937]/75 mt-1 leading-relaxed">
                    GPS or State/District/Block selection with live observations, 7-day forecasts, and spray/irrigation windows.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => go('crop-management')}
                  className="text-left p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/12 hover:border-[#14532D] transition-colors cursor-pointer"
                >
                  <Sprout className="w-5 h-5 text-[#65A30D] mb-2" />
                  <div className="font-semibold text-[#14532D] text-sm">
                    11-Stage Crop Management
                  </div>
                  <p className="text-xs text-[#1F2937]/75 mt-1 leading-relaxed">
                    Seed selection, sowing dates, weed control, irrigation, and post-harvest storage tailored to your season.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => go('awareness')}
                  className="text-left p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/12 hover:border-[#14532D] transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-5 h-5 text-[#78350F] mb-2" />
                  <div className="font-semibold text-[#14532D] text-sm">
                    Farmer Awareness & Schemes
                  </div>
                  <p className="text-xs text-[#1F2937]/75 mt-1 leading-relaxed">
                    Verified portals for PM-KISAN, PMFBY crop insurance, Soil Health Card, e-NAM, and live advisory search.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => go('dashboard')}
                  className="text-left p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/12 hover:border-[#14532D] transition-colors cursor-pointer"
                >
                  <UserCheck className="w-5 h-5 text-[#14532D] mb-2" />
                  <div className="font-semibold text-[#14532D] text-sm">
                    My Farm Dashboard
                  </div>
                  <p className="text-xs text-[#1F2937]/75 mt-1 leading-relaxed">
                    Track multiple crops, save advice offline, review past disease & soil reports, and manage reminders.
                  </p>
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-[#14532D]/10 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-[#1F2937]/75 flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-[#14532D]" />
                <span>National Kisan Call Centre (Toll-Free): 1800-180-1551</span>
              </div>
              <button
                type="button"
                onClick={() => go('sakha')}
                className="text-sm font-semibold text-[#14532D] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Ask KRISHI SAKHA Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* 4. ABOUT MISSION & RURAL ACCESSIBILITY BAND */}
      <section className="bg-[#14532D] text-[#FAFAF0] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-7">
            <p className="text-xs font-semibold text-[#EAB308] mb-2">
              About KRISHI SEVA
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight mb-4">
              Built for rural Bharat: trustworthy science in your mother tongue
            </h2>
            <p className="text-sm sm:text-base text-[#FAFAF0]/85 leading-relaxed mb-6">
              Smallholder farmers face unpredictable monsoons, rising input costs, and crop pests without timely local guidance. KRISHI SEVA brings together 24/7 voice-enabled AI assistance, verified agricultural science, and sustainable practices in all 22 constitutionally scheduled Indian languages—reducing unnecessary chemical expenses while protecting long-term soil fertility.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => go('about')}
                className="px-5 py-2.5 bg-[#FAFAF0] text-[#14532D] font-semibold text-sm rounded-lg hover:bg-white transition-colors cursor-pointer min-h-[44px]"
              >
                Read Our Mission
              </button>
              <button
                type="button"
                onClick={() => go('contact')}
                className="px-5 py-2.5 border border-[#FAFAF0]/35 text-[#FAFAF0] font-semibold text-sm rounded-lg hover:bg-[#FAFAF0]/10 transition-colors cursor-pointer min-h-[44px]"
              >
                Contact & KVK Helplines
              </button>
            </div>
          </div>
          <div className="md:col-span-5 grid grid-cols-1 gap-4">
            <div className="bg-[#0B2E19]/70 border border-[#FAFAF0]/15 rounded-xl p-5">
              <h3 className="font-semibold text-[#EAB308] text-sm mb-1">
                Honest Scientific Boundaries
              </h3>
              <p className="text-xs text-[#FAFAF0]/80 leading-relaxed">
                Image diagnostics are clearly marked preliminary, soil photos never fabricate NPK or pH numbers, and forecasts are kept separate from observed weather.
              </p>
            </div>
            <div className="bg-[#0B2E19]/70 border border-[#FAFAF0]/15 rounded-xl p-5">
              <h3 className="font-semibold text-[#EAB308] text-sm mb-1">
                Low-Bandwidth & Offline Ready
              </h3>
              <p className="text-xs text-[#FAFAF0]/80 leading-relaxed">
                Uploaded photos are automatically compressed before transfer, and critical recommendations can be saved locally on your device for field viewing without signal.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
