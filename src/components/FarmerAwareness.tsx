import { useState } from 'react';
import { ExternalLink, Loader2, RotateCcw, Search, ShieldCheck } from 'lucide-react';
import { VERIFIED_GOVT_SCHEMES } from '../data/indianRegions';
import { getLanguageByCode } from '../data/translations';
import { FormattedMessage } from './FormattedMessage';
import { safeParseJsonResponse } from '../utils/media';

interface FarmerAwarenessProps {
  languageCode: string;
  stateName: string;
}

export function FarmerAwareness({ languageCode, stateName }: FarmerAwarenessProps) {
  const activeLang = getLanguageByCode(languageCode);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchResult, setSearchResult] = useState<{
    summary: string;
    sources: Array<{ uri: string; title: string }>;
  } | null>(null);

  const categories = ['All', 'Income Support', 'Crop Insurance', 'Soil & Water', 'Organic', 'Market & Credit'];
  const visibleSchemes =
    categoryFilter === 'All'
      ? VERIFIED_GOVT_SCHEMES
      : VERIFIED_GOVT_SCHEMES.filter((s) => s.category === categoryFilter);

  const handleSearchAdvisories = async (q?: string) => {
    const queryText = (q ?? searchQuery).trim();
    if (!queryText) return;
    setSearching(true);
    setSearchError(null);

    try {
      const res = await fetch('/api/knowledge-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: queryText,
          state: stateName,
          language: activeLang.name,
        }),
      });
      const data = await safeParseJsonResponse<{
        summary?: string;
        sources?: Array<{ uri: string; title: string }>;
        error?: string;
      }>(res, 'Could not retrieve grounded agricultural advisories.');
      if (!res.ok) {
        throw new Error(data.error || 'Could not retrieve grounded agricultural advisories.');
      }
      setSearchResult({
        summary: data.summary || '',
        sources: data.sources || [],
      });
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Search failed.');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="pb-6 border-b border-[#14532D]/12">
        <p className="text-xs font-semibold text-[#65A30D] mb-1">
          Verified Official Portals & Climate-Smart Knowledge
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14532D] tracking-tight">
          Farmer Awareness & Knowledge Centre
        </h1>
        <p className="text-sm text-[#1F2937]/75 mt-1 max-w-2xl">
          Access verified Government of India welfare schemes, conservation advisories, and live official agricultural updates.
        </p>
      </div>

      {/* Live Grounded Advisory Search */}
      <section className="bg-white rounded-2xl border border-[#14532D]/12 p-6">
        <h2 className="font-display text-xl font-bold text-[#14532D] mb-2">
          Search Verified Agricultural Schemes, MSP & Advisories
        </h2>
        <p className="text-xs text-[#1F2937]/70 mb-4">
          Powered by live Google Search grounding prioritized for official Indian government portals in {activeLang.name}.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSearchAdvisories();
            }}
            placeholder={`e.g., Latest Rabi MSP rates or PM-KISAN e-KYC steps in ${stateName}`}
            className="flex-1 bg-[#FAFAF0] border border-[#14532D]/20 rounded-xl px-4 py-2.5 text-sm"
          />
          <button
            type="button"
            disabled={searching || !searchQuery.trim()}
            onClick={() => handleSearchAdvisories()}
            className="px-6 py-2.5 bg-[#14532D] text-[#FAFAF0] font-semibold text-sm rounded-xl hover:bg-[#166534] disabled:opacity-45 inline-flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
          >
            {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>Search Official Sources</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          {[
            'Current Kharif & Rabi MSP India',
            `Drip irrigation subsidy in ${stateName}`,
            'ICAR seasonal crop advisory India',
          ].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setSearchQuery(preset);
                void handleSearchAdvisories(preset);
              }}
              className="px-3 py-1.5 rounded-lg bg-[#F4F6EA] text-[#14532D] hover:bg-[#14532D]/10 font-medium cursor-pointer"
            >
              {preset}
            </button>
          ))}
        </div>

        {searchError && (
          <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-3">
            <span>{searchError}</span>
            <button
              type="button"
              disabled={searching}
              onClick={() => handleSearchAdvisories()}
              className="px-3 py-1.5 bg-[#14532D] text-[#FAFAF0] text-xs font-semibold rounded-lg hover:bg-[#166534] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry Search</span>
            </button>
          </div>
        )}

        {searchResult && (
          <div className="mt-5 p-5 rounded-xl bg-[#FAFAF0] border border-[#14532D]/12 space-y-4">
            <div className="text-sm text-[#1F2937]">
              <FormattedMessage text={searchResult.summary} />
            </div>
            {searchResult.sources.length > 0 && (
              <div className="pt-3 border-t border-[#14532D]/10">
                <div className="text-xs font-semibold text-[#14532D] mb-2">Verified Reference Links:</div>
                <ul className="space-y-1 text-xs">
                  {searchResult.sources.slice(0, 6).map((src, i) => (
                    <li key={i}>
                      <a
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#14532D] underline inline-flex items-center gap-1 hover:text-[#65A30D]"
                      >
                        <span>{src.title}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Verified Government Welfare Schemes */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <h2 className="font-display text-2xl font-bold text-[#14532D]">
            Government Agricultural Schemes & Portals
          </h2>

          <div className="flex flex-wrap gap-1.5 p-1 bg-[#E7EFE3] rounded-xl">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#14532D] text-[#FAFAF0]'
                    : 'text-[#14532D] hover:bg-white/60'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleSchemes.map((scheme) => (
            <article
              key={scheme.id}
              className="bg-white rounded-2xl border border-[#14532D]/12 p-5 flex flex-col justify-between"
            >
              <div>
                <div className="text-xs text-[#65A30D] font-semibold mb-1.5">
                  {scheme.category} · {scheme.ministry}
                </div>
                <h3 className="font-display text-lg font-bold text-[#14532D] mb-2">
                  {scheme.name}
                </h3>
                <p className="text-sm text-[#1F2937]/85 leading-relaxed mb-3">
                  {scheme.benefit}
                </p>
                <p className="text-xs text-[#1F2937]/70 mb-4">
                  <strong>Eligibility:</strong> {scheme.eligibility}
                </p>
              </div>
              <a
                href={scheme.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14532D] hover:underline pt-3 border-t border-[#14532D]/10"
              >
                <ShieldCheck className="w-4 h-4 text-[#65A30D]" />
                <span>Open Official Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* Soil, Water & Climate-Smart Conservation + Official Resources */}
      <section className="grid md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-[#14532D]/12 p-6">
          <h3 className="font-display text-lg font-bold text-[#14532D] mb-2">
            Soil & Water Conservation
          </h3>
          <p className="text-sm text-[#1F2937]/80 leading-relaxed mb-3">
            Adopt contour bunding on sloped land, laser land leveling to cut irrigation water by 20%–25%, and cover cropping to halt topsoil erosion.
          </p>
          <a
            href="https://icar.org.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-[#14532D] underline inline-flex items-center gap-1"
          >
            <span>ICAR Research Advisories</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="bg-white rounded-2xl border border-[#14532D]/12 p-6">
          <h3 className="font-display text-lg font-bold text-[#14532D] mb-2">
            Climate-Smart Agriculture
          </h3>
          <p className="text-sm text-[#1F2937]/80 leading-relaxed mb-3">
            Switch to short-duration drought-tolerant or flood-tolerant seed varieties (like Swarna Sub-1), Direct Seeded Rice (DSR), and zero-tillage wheat sowing.
          </p>
          <a
            href="https://agricoop.nic.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-[#14532D] underline inline-flex items-center gap-1"
          >
            <span>Dept. of Agriculture & Farmers Welfare</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="bg-white rounded-2xl border border-[#14532D]/12 p-6">
          <h3 className="font-display text-lg font-bold text-[#14532D] mb-2">
            Educational Broadcasts & KVK
          </h3>
          <p className="text-sm text-[#1F2937]/80 leading-relaxed mb-3">
            Watch verified field demonstrations from ICAR and DD Kisan, and locate your nearest district Krishi Vigyan Kendra for hands-on training.
          </p>
          <a
            href="https://kvk.icar.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-[#14532D] underline inline-flex items-center gap-1"
          >
            <span>Find District KVK Portal</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </section>
    </div>
  );
}
