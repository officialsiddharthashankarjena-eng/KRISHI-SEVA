import { useState } from 'react';
import { Globe, Menu, X } from 'lucide-react';
import { PageRoute } from '../types/krishi';
import { INDIAN_LANGUAGES, getLanguageByCode, getUiStrings } from '../data/translations';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  languageCode: string;
  onChangeLanguage: (code: string) => void;
}

export function Navbar({
  currentPage,
  onNavigate,
  languageCode,
  onChangeLanguage,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const strings = getUiStrings(languageCode);
  const activeLang = getLanguageByCode(languageCode);

  const handleNav = (page: PageRoute) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="sticky top-0 z-40">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="bg-[#FAFAF0]/95 backdrop-blur-md border-b border-[#14532D]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#14532D] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#14532D] rounded-sm"
          >
            KRISHI SEVA
          </button>

          {/* Zone 2: 5 concise single-line text links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#1F2937]/80">
            <button
              type="button"
              onClick={() => handleNav('crop-doctor')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                currentPage === 'crop-doctor'
                  ? 'border-[#14532D] text-[#14532D] font-semibold'
                  : 'border-transparent hover:text-[#14532D] hover:border-[#65A30D]/50'
              }`}
            >
              {strings.navCropDoctor}
            </button>
            <button
              type="button"
              onClick={() => handleNav('weather')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                currentPage === 'weather' || currentPage === 'soil-health'
                  ? 'border-[#14532D] text-[#14532D] font-semibold'
                  : 'border-transparent hover:text-[#14532D] hover:border-[#65A30D]/50'
              }`}
            >
              {strings.navSoilWeather}
            </button>
            <button
              type="button"
              onClick={() => handleNav('crop-management')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                currentPage === 'crop-management'
                  ? 'border-[#14532D] text-[#14532D] font-semibold'
                  : 'border-transparent hover:text-[#14532D] hover:border-[#65A30D]/50'
              }`}
            >
              {strings.navCropGuide}
            </button>
            <button
              type="button"
              onClick={() => handleNav('natural-farming')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                currentPage === 'natural-farming'
                  ? 'border-[#14532D] text-[#14532D] font-semibold'
                  : 'border-transparent hover:text-[#14532D] hover:border-[#65A30D]/50'
              }`}
            >
              {strings.navNatural}
            </button>
            <button
              type="button"
              onClick={() => handleNav('awareness')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                currentPage === 'awareness'
                  ? 'border-[#14532D] text-[#14532D] font-semibold'
                  : 'border-transparent hover:text-[#14532D] hover:border-[#65A30D]/50'
              }`}
            >
              {strings.navKnowledge}
            </button>
          </nav>

          {/* Zone 3: 1 primary action + mobile drawer trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('sakha')}
              className="px-4 py-2 text-xs sm:text-sm font-semibold bg-[#14532D] text-[#FAFAF0] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] flex items-center"
            >
              {strings.askSakhaBtn}
            </button>
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg border border-[#14532D]/15 text-[#14532D] hover:bg-[#14532D]/5 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Secondary Workspace & Language Toolbar (below top bar on inner views) */}
      {currentPage !== 'home' && (
        <div className="hidden md:block bg-[#F3F4E6] border-b border-[#14532D]/10">
          <div className="max-w-7xl mx-auto px-6 py-2 flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-4 overflow-x-auto">
              {[
                { id: 'home', label: 'Home' },
                { id: 'sakha', label: 'AI Assistant' },
                { id: 'crop-doctor', label: 'Crop Doctor' },
                { id: 'soil-health', label: 'Soil Health' },
                { id: 'weather', label: 'Weather & Map' },
                { id: 'crop-management', label: 'Crop Management' },
                { id: 'natural-farming', label: 'Natural Farming' },
                { id: 'awareness', label: 'Farmer Awareness' },
                { id: 'dashboard', label: 'My Farm Dashboard' },
                { id: 'about', label: 'About Us' },
                { id: 'contact', label: 'Contact Us' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id as PageRoute)}
                  className={`whitespace-nowrap shrink-0 px-2 py-1 rounded transition-colors cursor-pointer ${
                    currentPage === item.id
                      ? 'bg-[#14532D] text-[#FAFAF0] font-medium'
                      : 'text-[#1F2937]/75 hover:text-[#14532D]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Globe className="w-3.5 h-3.5 text-[#14532D]" />
              <label htmlFor="workspace-lang" className="sr-only">
                Preferred Language
              </label>
              <select
                id="workspace-lang"
                value={languageCode}
                onChange={(e) => onChangeLanguage(e.target.value)}
                className="bg-white border border-[#14532D]/20 rounded px-2 py-1 text-xs font-medium text-[#1F2937] focus:outline-none focus:border-[#14532D]"
              >
                {INDIAN_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName} ({l.name})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Full Directory & Language Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#FAFAF0] border-b border-[#14532D]/15 px-4 py-4 shadow-lg max-h-[82vh] overflow-y-auto">
          <div className="mb-4 pb-3 border-b border-[#14532D]/10">
            <label
              htmlFor="mobile-lang-select"
              className="block text-xs font-semibold text-[#14532D] mb-1.5"
            >
              Language ({activeLang.nativeName})
            </label>
            <select
              id="mobile-lang-select"
              value={languageCode}
              onChange={(e) => onChangeLanguage(e.target.value)}
              className="w-full bg-white border border-[#14532D]/25 rounded-lg px-3 py-2.5 text-sm text-[#1F2937]"
            >
              {INDIAN_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} — {l.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'home', label: 'Home' },
              { id: 'sakha', label: 'KRISHI SAKHA AI' },
              { id: 'crop-doctor', label: 'Crop Doctor' },
              { id: 'soil-health', label: 'Soil Health' },
              { id: 'weather', label: 'Weather & Map' },
              { id: 'crop-management', label: 'Crop Guide' },
              { id: 'natural-farming', label: 'Go Natural' },
              { id: 'awareness', label: 'Govt Schemes' },
              { id: 'dashboard', label: 'My Farm Dashboard' },
              { id: 'about', label: 'About Us' },
              { id: 'contact', label: 'Contact Us' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id as PageRoute)}
                className={`text-left px-3 py-3 rounded-lg text-sm font-medium min-h-[44px] cursor-pointer ${
                  currentPage === item.id
                    ? 'bg-[#14532D] text-[#FAFAF0]'
                    : 'bg-white border border-[#14532D]/12 text-[#1F2937]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
