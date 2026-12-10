import { PageRoute } from '../types/krishi';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const go = (page: PageRoute) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0E3A1F] text-[#FAFAF0]/85 border-t border-[#14532D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#FAFAF0]/15">
          <div className="md:col-span-5">
            <div className="font-display text-xl font-bold text-[#FAFAF0]">KRISHI SEVA</div>
            <p className="text-sm text-[#EAB308] mt-1">
              Your Smart Farming Companion – From Soil to Harvest.
            </p>
            <p className="text-xs text-[#FAFAF0]/70 mt-3 leading-relaxed max-w-md">
              Empowering Farmers, Protecting Nature, Growing a Better Future. Guidance provided by KRISHI SAKHA supports informed decision-making and should be paired with local Krishi Vigyan Kendra (KVK) soil tests and agronomist inspection for critical interventions.
            </p>
          </div>

          <div className="md:col-span-4">
            <div className="text-xs font-semibold text-[#FAFAF0] mb-3">Platform Navigation</div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { id: 'home', label: 'Home' },
                { id: 'sakha', label: 'KRISHI SAKHA AI' },
                { id: 'crop-doctor', label: 'Crop Doctor' },
                { id: 'soil-health', label: 'Soil Health' },
                { id: 'weather', label: 'Weather & Map' },
                { id: 'crop-management', label: 'Crop Management' },
                { id: 'natural-farming', label: 'Natural Farming' },
                { id: 'awareness', label: 'Farmer Awareness' },
                { id: 'dashboard', label: 'My Farm Dashboard' },
                { id: 'about', label: 'About Us' },
                { id: 'contact', label: 'Contact Us' },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => go(link.id as PageRoute)}
                  className="text-left text-[#FAFAF0]/75 hover:text-[#EAB308] transition-colors cursor-pointer"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 text-xs space-y-2">
            <div className="font-semibold text-[#FAFAF0]">Farmer Helplines</div>
            <p className="text-[#FAFAF0]/75">Kisan Call Centre: 1800-180-1551</p>
            <p className="text-[#FAFAF0]/75">PMFBY Crop Insurance: 14447</p>
            <p className="text-[#FAFAF0]/75">
              Official Soil Labs:{' '}
              <a
                href="https://soilhealth.dac.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-[#EAB308]"
              >
                soilhealth.dac.gov.in
              </a>
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#FAFAF0]/60">
          <span>KRISHI SEVA · Smart Agriculture & Farmer Assistance Platform for India</span>
          <span>Supports all 22 Scheduled Indian Languages + English</span>
        </div>
      </div>
    </footer>
  );
}
