import { useState } from 'react';
import { AlertTriangle, Calculator, Leaf, ShieldCheck } from 'lucide-react';
import { NATURAL_FARMING_PRACTICES } from '../data/indianRegions';

export function NaturalFarming() {
  const [selectedId, setSelectedId] = useState(NATURAL_FARMING_PRACTICES[0].id);
  const [tankLiters, setTankLiters] = useState<15 | 16 | 200>(15);
  const [tankCount, setTankCount] = useState(4);

  const active =
    NATURAL_FARMING_PRACTICES.find((p) => p.id === selectedId) || NATURAL_FARMING_PRACTICES[0];

  const totalWaterLiters = tankLiters * tankCount;
  // Standard 5% NSKE preparation: 50g crushed neem kernel + 1ml mild liquid soap per liter of water
  const neemKernelGrams = totalWaterLiters * 50;
  const soapMl = totalWaterLiters * 1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="grid lg:grid-cols-12 gap-8 items-center pb-8 border-b border-[#14532D]/12 mb-8">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold text-[#65A30D] mb-2">
            Sustainable & Integrated Crop Stewardship
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14532D] tracking-tight leading-tight">
            GO NATURAL – PROTECT YOUR CROPS, PROTECT YOUR SOIL.
          </h1>
          <p className="text-sm sm:text-base text-[#1F2937]/80 mt-3 leading-relaxed max-w-2xl">
            Natural farming practices cut unnecessary input costs and rebuild living soil carbon. Here you will find exact preparation steps, safe field application, and honest scientific boundaries—because natural products also require proper handling and cannot cure every outbreak alone.
          </p>
        </div>
        <div className="lg:col-span-5">
          <img
            src="/src/assets/images/natural_farming_neem_1796882961261.jpg"
            alt="Fresh neem leaves, vermicompost, and healthy organic seedlings"
            referrerPolicy="no-referrer"
            className="w-full h-64 object-cover rounded-2xl border border-[#14532D]/12"
          />
        </div>
      </div>

      {/* Practice Selector + Detailed Guide */}
      <div className="grid lg:grid-cols-12 gap-8 items-start mb-10">
        <div className="lg:col-span-4 space-y-2.5">
          {NATURAL_FARMING_PRACTICES.map((practice) => (
            <button
              key={practice.id}
              type="button"
              onClick={() => setSelectedId(practice.id)}
              className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                practice.id === active.id
                  ? 'bg-[#14532D] text-[#FAFAF0] border-[#14532D]'
                  : 'bg-white text-[#1F2937] border-[#14532D]/12 hover:border-[#14532D]'
              }`}
            >
              <div
                className={`text-xs mb-1 ${
                  practice.id === active.id ? 'text-[#EAB308]' : 'text-[#65A30D]'
                }`}
              >
                {practice.category}
              </div>
              <div className="font-display font-bold text-base">{practice.title}</div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#14532D]/12 p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-semibold text-[#65A30D] mb-1">{active.category}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14532D]">
              {active.title}
            </h2>
            <p className="text-sm sm:text-base text-[#1F2937]/85 mt-2 leading-relaxed">
              {active.summary}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
              <h3 className="font-display font-bold text-[#14532D] mb-1.5 flex items-center gap-2">
                <Leaf className="w-4 h-4 text-[#65A30D]" />
                <span>Where Appropriate</span>
              </h3>
              <p className="text-[#1F2937]/80 leading-relaxed">{active.whereAppropriate}</p>
            </div>

            <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
              <h3 className="font-display font-bold text-[#14532D] mb-1.5 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#14532D]" />
                <span>Safe Application</span>
              </h3>
              <p className="text-[#1F2937]/80 leading-relaxed">{active.safeApplication}</p>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#F4F6EA] border border-[#14532D]/12 text-sm">
            <h3 className="font-display font-bold text-[#14532D] mb-1.5">
              Preparation & Field Requirements
            </h3>
            <p className="text-[#1F2937]/85 leading-relaxed">{active.preparation}</p>
          </div>

          <div className="p-5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-sm flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold block mb-1">
                Scientific Limitations & Safety Note
              </strong>
              <p className="leading-relaxed">{active.limitations}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive NSKE 5% Field Sprayer Calculator */}
      <section className="bg-white rounded-2xl border border-[#14532D]/12 p-6 sm:p-8 mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#14532D]/10 mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#14532D] flex items-center gap-2">
              <Calculator className="w-5 h-5 text-[#65A30D]" />
              <span>Interactive Neem Extract (5% NSKE) Tank Calculator</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#1F2937]/75 mt-1">
              Calculate exact Neem Seed Kernel quantity and mild soap emulsifier for your sprayer tank size.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {([15, 16, 200] as const).map((vol) => (
              <button
                key={vol}
                type="button"
                onClick={() => setTankLiters(vol)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  tankLiters === vol
                    ? 'bg-[#14532D] text-[#FAFAF0]'
                    : 'bg-[#FAFAF0] border border-[#14532D]/15 text-[#14532D] hover:border-[#14532D]'
                }`}
              >
                {vol === 200 ? '200 L Drum' : `${vol} L Knapsack Tank`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-12 gap-6 items-center tabular-nums">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center justify-between text-sm font-semibold text-[#14532D]">
              <label htmlFor="tank-slider">Number of Tanks / Drums</label>
              <span className="font-mono text-base">{tankCount}</span>
            </div>
            <input
              id="tank-slider"
              type="range"
              min={1}
              max={15}
              value={tankCount}
              onChange={(e) => setTankCount(Number(e.target.value))}
              className="w-full accent-[#14532D] cursor-pointer"
            />
            <div className="flex justify-between text-xs text-[#1F2937]/65 font-mono">
              <span>1 Tank</span>
              <span>8 Tanks</span>
              <span>15 Tanks</span>
            </div>
          </div>

          <div className="md:col-span-7 grid grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
              <div className="text-xs text-[#1F2937]/70">Total Water</div>
              <div className="font-mono text-xl sm:text-2xl font-bold text-[#14532D] mt-1">
                {totalWaterLiters} L
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
              <div className="text-xs text-[#1F2937]/70">Crushed Neem Kernels</div>
              <div className="font-mono text-xl sm:text-2xl font-bold text-[#14532D] mt-1">
                {neemKernelGrams >= 1000
                  ? `${(neemKernelGrams / 1000).toFixed(2)} kg`
                  : `${neemKernelGrams} g`}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
              <div className="text-xs text-[#1F2937]/70">Mild Soap Emulsifier</div>
              <div className="font-mono text-xl sm:text-2xl font-bold text-[#14532D] mt-1">
                {soapMl} ml
              </div>
            </div>
          </div>
        </div>
        <p className="text-xs text-[#1F2937]/70 mt-4">
          Soak crushed neem kernels overnight in cloth pouch, filter thoroughly before filling sprayer nozzle, and spray during late afternoon to protect honeybees.
        </p>
      </section>

      {/* Biofertilizers & Biopesticides Quick Reference Grid */}
      <section className="bg-white rounded-2xl border border-[#14532D]/12 p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold text-[#14532D] mb-4">
          Biofertilizers, Biopesticides & Beneficial Insects Reference
        </h2>
        <div className="grid sm:grid-cols-3 gap-5 text-sm">
          <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
            <h3 className="font-display font-bold text-[#14532D] mb-1.5">Biofertilizers</h3>
            <p className="text-[#1F2937]/80 leading-relaxed">
              Rhizobium (for pulses), Azotobacter (cereals & vegetables), and Phosphate Solubilizing Bacteria (PSB) reduce synthetic fertilizer dependency when applied as seed treatment in moist soil.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
            <h3 className="font-display font-bold text-[#14532D] mb-1.5">Biopesticides</h3>
            <p className="text-[#1F2937]/80 leading-relaxed">
              Bacillus thuringiensis (Bt), Beauveria bassiana, and Trichoderma spp. target specific pests and soil fungi. Always check expiry dates and avoid direct midday sun during spraying.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
            <h3 className="font-display font-bold text-[#14532D] mb-1.5">Beneficial Insects</h3>
            <p className="text-[#1F2937]/80 leading-relaxed">
              Ladybird beetles, hoverflies, spiders, and Trichogramma wasps naturally suppress aphids and borers. Flowering border crops like marigold help sustain them.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
