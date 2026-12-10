import { useState } from 'react';
import { CheckCircle2, ExternalLink, Mail, PhoneCall, ShieldCheck } from 'lucide-react';
import { PageRoute } from '../types/krishi';

export function AboutPage({ onNavigate }: { onNavigate: (page: PageRoute) => void }) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="grid lg:grid-cols-12 gap-8 items-center pb-8 border-b border-[#14532D]/12">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold text-[#65A30D] mb-2">About KRISHI SEVA</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14532D] tracking-tight">
            Your Smart Farming Companion – From Soil to Harvest.
          </h1>
          <p className="text-sm sm:text-base text-[#1F2937]/80 mt-3 leading-relaxed">
            KRISHI SEVA was created to bridge the last-mile advisory gap for Indian farmers—combining multimodal AI intelligence (KRISHI SAKHA), real meteorological data, verified government agricultural resources, and ecological stewardship in all 22 scheduled Indian languages plus English.
          </p>
        </div>
        <div className="lg:col-span-5">
          <img
            src="/src/assets/images/krishi_sakha_companion_1796882961069.jpg"
            alt="Agricultural specialist and farmer inspecting crops in green field"
            referrerPolicy="no-referrer"
            className="w-full h-64 object-cover rounded-2xl border border-[#14532D]/12"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6 text-sm">
        <div className="bg-white rounded-2xl border border-[#14532D]/12 p-6">
          <h2 className="font-display text-lg font-bold text-[#14532D] mb-2">
            Voice-First & Multilingual
          </h2>
          <p className="text-[#1F2937]/80 leading-relaxed">
            Farmers should never have to struggle with English jargon. KRISHI SAKHA listens, transcribes, responds, and speaks clearly in regional Indian languages.
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#14532D]/12 p-6">
          <h2 className="font-display text-lg font-bold text-[#14532D] mb-2">
            Honest Agronomic Boundaries
          </h2>
          <p className="text-[#1F2937]/80 leading-relaxed">
            We explicitly distinguish preliminary photo screenings from laboratory tests, and forecasted rain from confirmed observations—and direct farmers to KVK scientists when needed.
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#14532D]/12 p-6">
          <h2 className="font-display text-lg font-bold text-[#14532D] mb-2">
            Protect Soil, Cut Input Costs
          </h2>
          <p className="text-[#1F2937]/80 leading-relaxed">
            By prioritizing Integrated Pest Management, biofertilizers, and weather-timed irrigation, farmers avoid wasteful chemical sprays and safeguard soil health.
          </p>
        </div>
      </div>

      <div className="bg-[#14532D] text-[#FAFAF0] rounded-2xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold">Ready to ask a question about your field?</h2>
          <p className="text-xs sm:text-sm text-[#FAFAF0]/80 mt-1">
            Start a voice or photo conversation with KRISHI SAKHA anytime.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('sakha')}
          className="px-6 py-3 bg-[#EAB308] text-[#14532D] font-bold text-sm rounded-xl hover:bg-[#FACC15] cursor-pointer"
        >
          Talk to KRISHI SAKHA
        </button>
      </div>
    </div>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [state, setState] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phoneOrEmail.trim() || !message.trim()) {
      setError('Please fill in your name, phone or email, and message.');
      return;
    }
    setError(null);
    setSubmitted(true);
    setName('');
    setPhoneOrEmail('');
    setState('');
    setMessage('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="pb-6 border-b border-[#14532D]/12 mb-8">
        <p className="text-xs font-semibold text-[#65A30D] mb-1">Farmer Support & Feedback</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14532D] tracking-tight">
          Contact Us & Agricultural Helplines
        </h1>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white rounded-2xl border border-[#14532D]/12 p-6 sm:p-8 space-y-4"
        >
          <h2 className="font-display text-xl font-bold text-[#14532D]">
            Send Feedback or Language Request
          </h2>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-900 text-xs sm:text-sm">
              {error}
            </div>
          )}

          {submitted && (
            <div className="p-4 rounded-xl bg-[#E7EFE3] border border-[#65A30D]/30 text-[#14532D] text-sm flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#65A30D] shrink-0 mt-0.5" />
              <div>
                <strong>Thank you!</strong> Your message has been recorded. For urgent field emergencies, please also call the toll-free Kisan Call Centre at 1800-180-1551.
              </div>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#14532D] mb-1">Your Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14532D] mb-1">
                Phone Number or Email
              </label>
              <input
                type="text"
                value={phoneOrEmail}
                onChange={(e) => setPhoneOrEmail(e.target.value)}
                placeholder="Mobile or email"
                className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14532D] mb-1">
              State / District (Optional)
            </label>
            <input
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value)}
              placeholder="e.g., Cuttack, Odisha"
              className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14532D] mb-1">Message</label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share crop advisory requests, regional language feedback, or technical questions..."
              className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-3 bg-[#14532D] text-[#FAFAF0] font-semibold text-sm rounded-xl hover:bg-[#166534] inline-flex items-center gap-2 cursor-pointer min-h-[44px]"
          >
            <Mail className="w-4 h-4" />
            <span>Submit Message</span>
          </button>
        </form>

        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-[#14532D]/12 p-6 space-y-3 text-sm">
            <h2 className="font-display text-lg font-bold text-[#14532D] flex items-center gap-2">
              <PhoneCall className="w-5 h-5 text-[#65A30D]" />
              <span>Official National Helplines</span>
            </h2>
            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="p-3 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                <div className="font-semibold text-[#14532D]">Kisan Call Centre (22 Languages)</div>
                <div className="font-mono text-base font-bold text-[#14532D] mt-0.5">
                  1800-180-1551
                </div>
                <div className="text-xs text-[#1F2937]/70">6:00 AM – 10:00 PM daily (Toll-Free)</div>
              </div>
              <div className="p-3 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                <div className="font-semibold text-[#14532D]">PM-KISAN & Crop Insurance Helpline</div>
                <div className="font-mono text-base font-bold text-[#14532D] mt-0.5">
                  155261 / 14447
                </div>
              </div>
            </div>
            <a
              href="https://kvk.icar.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D] hover:underline pt-2"
            >
              <ShieldCheck className="w-4 h-4 text-[#65A30D]" />
              <span>Locate Your Nearest Krishi Vigyan Kendra (KVK)</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
