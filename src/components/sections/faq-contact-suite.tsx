'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Mail,
  MessageSquare,
  Phone,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';
import { FormattedAiMarkdown } from '@/components/ui/formatted-ai-markdown';
import { AiThinkingBanner } from '@/components/ui/ai-thinking-banner';

type FaqCategory = 'All' | 'Farmers & Land' | 'FPO & Cold-Chain' | 'Buyers & EUDR' | 'Investors & Fintech' | 'MCP & API';

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'All'>;
  q: string;
  qTe: string;
  a: string;
  aTe: string;
}

const FAQS: FaqItem[] = [
  {
    id: 'land-title',
    category: 'Farmers & Land',
    q: 'Do farmers give up land title or patta when pooling 30-acre blocks?',
    qTe: '30-ఎకరాల బ్లాక్‌లలో చేరితే రైతులు తమ భూమి పట్టా హక్కులను కోల్పోతారా?',
    a: 'No. Farmers retain 100% land title and passbook ownership. Only operations (solar canopies, micro-drip, bulk inputs, cold crates, and harvest grading) are pooled through a Community Development Trust / FPO agreement so fragmented 1–3 acre holdings gain institutional scale.',
    aTe: 'లేదు. రైతులకు 100% భూమి పట్టా మరియు యాజమాన్య హక్కులు భద్రంగా ఉంటాయి. కేవలం సోలార్, డ్రిప్, బల్క్ ఇన్‌పుట్‌లు మరియు శీతల నిల్వ కోసం మాత్రమే కలిసి పనిచేస్తారు.',
  },
  {
    id: 'anti-glut',
    category: 'FPO & Cold-Chain',
    q: 'If every farmer follows the same AI advice, will the local mandi price crash?',
    qTe: 'అందరూ ఒకే పంట సాగు చేస్తే మండి ధర పడిపోదా?',
    a: 'RICE solves this with our Game-Theoretic Anti-Glut Coordinator: contiguous clusters enforce Nash/Stackelberg crop quotas, stagger planting across 3 GDD harvest windows, hold surplus inside 10 km solar cold rooms (22% -> 4% spoilage), and pre-sell 30–50% onto B2B ONDC forward contracts.',
    aTe: 'కాదు. మా గేమ్-థియరీ యాంటీ-గ్లట్ ఇంజిన్ ద్వారా 3 విడతలలో పంట కాలం విభజించబడుతుంది మరియు అదనపు పంట సోలార్ కోల్డ్ రూమ్‌లలో నిల్వ చేయబడుతుంది.',
  },
  {
    id: 'whr-credit',
    category: 'Investors & Fintech',
    q: 'How does Day-1 70% WHR working capital work without balance-sheet NPA risk?',
    qTe: 'పంట నిల్వ రోజే 70% WHR రుణం ఎలా వస్తుంది?',
    a: 'When graded produce enters the 10 km solar cold room, RICE generates a digital e-NWR receipt backed by AgriStack UFSI and Sentinel-2 plot telemetry. Partner NBFCs and KCC banks disburse up to 70% value in <24h at ~11.5% APR (vs 36% moneylender rates), auto-settled via T+0 buyer UPI split escrow.',
    aTe: 'పంట సోలార్ కోల్డ్ రూమ్‌కు చేరిన 24 గంటల్లోనే 70% విలువకు e-NWR రుణం మంజూరవుతుంది; కొనుగోలుదారు చెల్లింపులో UPI ద్వారా ఆటోమేటిక్‌గా జమ అవుతుంది.',
  },
  {
    id: 'eudr-buyers',
    category: 'Buyers & EUDR',
    q: 'Can export buyers verify EU Deforestation Regulation (EUDR) and pesticide residue limits?',
    qTe: 'ఎగుమతి కొనుగోలుదారులు EUDR & MRL అవశేషాల ధృవీకరణ చూడవచ్చా?',
    a: 'Yes. RICE validates closed GeoJSON farm polygons against the Dec 31, 2020 EUDR cutoff, enforces Pre-Harvest Interval (PHI) countdowns per CIB&RC molecule, and exports a downloadable EU TRACES / APEDA Due Diligence Statement (DDS) alongside ONDC:AGR10 Beckn lot metadata.',
    aTe: 'అవును. 2020 డిసెంబర్ 31 EUDR నిబంధనలు, MRL-PHI నిరీక్షణ సమయం మరియు ONDC:AGR10 డిజిటల్ పాస్‌పోర్ట్‌ను డౌన్‌లోడ్ చేసుకోవచ్చు.',
  },
  {
    id: 'voice-offline',
    category: 'Farmers & Land',
    q: 'Does RICE work for smallholders who do not speak English or have 2G connectivity?',
    qTe: 'ఇంగ్లీష్ రాని లేదా తక్కువ ఇంటర్నెట్ ఉన్న గ్రామీణ రైతులు దీనిని వాడగలరా?',
    a: 'Yes. Farmers onboard via a 60-second Telugu/Hindi/English WhatsApp voice note powered by Whisper, and our Offline-First PWA caches crop calendars, district GeoJSON, and Khata logs inside IndexedDB—replaying cleanly into Mumbai Supabase Postgres once connectivity returns.',
    aTe: 'అవును. 60-సెకన్ల తెలుగు వాయిస్ నోట్‌తో వాట్సాప్‌లో చేరవచ్చు; ఇంటర్నెట్ లేకపోయినా ఆఫ్‌లైన్ PWA డేటాను సురక్షితంగా దాచి తర్వాత సింక్ చేస్తుంది.',
  },
  {
    id: 'rice-mcp-api',
    category: 'MCP & API',
    q: 'How can developers or AI agents connect to RICE MCP and REST APIs?',
    qTe: 'డెవలపర్లు లేదా AI ఏజెంట్లు RICE MCP మరియు APIలను ఎలా కనెక్ట్ చేయాలి?',
    a: 'Connect any MCP client (Claude Desktop, Cursor, or custom agent) via `/api/rice-mcp/rpc` (HTTP JSON-RPC 2.0), discover capabilities at `/.well-known/mcp.json`, or run our open-source Python server & SDK (`Premchandyadav369/rice-mcp`: `RiceSDK`, `agridatakit.plotting`) over stdio/SSE/FastAPI with deterministic agricultural, Super-OS & vector SVG plotting tools.',
    aTe: '`/api/rice-mcp/rpc` లేదా `/.well-known/mcp.json` ద్వారా ఏదైనా MCP క్లయింట్‌తో నేరుగా కనెక్ట్ కావచ్చు లేదా ఓపెన్-సోర్స్ Python సర్వర్ వాడవచ్చు.',
  },
];

const CATEGORIES: FaqCategory[] = [
  'All',
  'Farmers & Land',
  'FPO & Cold-Chain',
  'Buyers & EUDR',
  'Investors & Fintech',
  'MCP & API',
];

export function FaqAndContactSuite() {
  const { lang, activePlot } = useRiceOs();
  const isTe = lang === 'te';

  // FAQ state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<FaqCategory>('All');
  const [openFaqId, setOpenFaqId] = useState<string>('land-title');
  const [liveQuestion, setLiveQuestion] = useState('');
  const [askingLive, setAskingLive] = useState(false);
  const [liveAnswer, setLiveAnswer] = useState<{ question: string; answer: string } | null>(null);

  // Direct Contact Desk state
  const [inquiryType, setInquiryType] = useState<'pilot' | 'cold-storage' | 'buyer-inquiry' | 'investor' | 'support' | 'mcp-integration'>('pilot');
  const [contactName, setContactName] = useState('');
  const [contactOrg, setContactOrg] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactDistrict, setContactDistrict] = useState(activePlot.hubName || 'Palamaner / Chittoor');
  const [contactMessage, setContactMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [ticketResult, setTicketResult] = useState<{ referenceId: string; supabaseSaved: boolean } | null>(null);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FAQS.filter((item) => {
      const catOk = activeCategory === 'All' || item.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.q.toLowerCase().includes(q) ||
        item.a.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, activeCategory]);

  const askCustomFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = liveQuestion.trim();
    if (!q) return;
    setAskingLive(true);
    try {
      const res = await fetch('/api/investors/ic-qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, ticketCr: 5, preMoneyCr: 35, targetClusters: 100 }),
      });
      if (res.ok) {
        const j = await res.json();
        setLiveAnswer({ question: q, answer: String(j.answer || j.verdict) });
      }
    } catch {
      setLiveAnswer({
        question: q,
        answer: 'Reach our engineering & FPO desk directly via WhatsApp (+91 90308 22369) or submit an inquiry on the right panel.',
      });
    } finally {
      setAskingLive(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/pilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: inquiryType,
          name: contactName,
          organization: contactOrg || undefined,
          phone: contactPhone,
          email: contactEmail || undefined,
          district: contactDistrict || undefined,
          details: contactMessage || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setSubmitError(json.error || 'Please check your name and phone number.');
        return;
      }
      setTicketResult({
        referenceId: json.referenceId,
        supabaseSaved: Boolean(json.supabaseSaved),
      });
    } catch {
      setSubmitError('Network error while sending request. Use direct WhatsApp/Email below.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappDirectUrl = `https://wa.me/919030822369?text=${encodeURIComponent(
    `Hello RICE Bharat Team — I would like to connect regarding ${inquiryType} for ${contactDistrict || activePlot.hubName}.`
  )}`;

  return (
    <section id="faq" className="border-t border-slate-200 bg-white py-16 sm:py-20">
      <div id="contact" className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#0A3B1E]">
              <HelpCircle className="h-3.5 w-3.5" />
              {isTe ? 'సందేహాలు & ప్రత్యక్ష సంప్రదింపు కేంద్రం' : 'Direct Working FAQs & Live Contact Desk'}
            </div>
            <h2 className="mt-2 text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
              {isTe
                ? 'ప్రతి ప్రశ్నకు స్పష్టమైన సమాధానం — నేరుగా మాట్లాడండి.'
                : 'Clear answers for farmers, buyers & investors — connect directly.'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <a
              href="tel:+919030822369"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-800 hover:border-emerald-300 hover:bg-emerald-50/50"
            >
              <Phone className="h-3.5 w-3.5 text-[#0A3B1E]" />
              +91 90308 22369
            </a>
            <a
              href="mailto:rice140624@gmail.com"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-800 hover:border-emerald-300 hover:bg-emerald-50/50"
            >
              <Mail className="h-3.5 w-3.5 text-[#0A3B1E]" />
              rice140624@gmail.com
            </a>
            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-white hover:bg-emerald-700"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              WhatsApp Desk
            </a>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 items-start">
          {/* Left Column: Searchable FAQs + Live AI Answer */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search FAQs (land title, anti-glut, WHR, EUDR, MCP)..."
                  aria-label="Search FAQs"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0A3B1E] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveCategory(cat)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? 'border-[#0A3B1E] bg-[#0A3B1E] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white overflow-hidden">
              {filteredFaqs.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id} className="bg-white">
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${item.id}`}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-slate-50/70"
                    >
                      <div>
                        <span className="font-mono text-[10px] font-bold uppercase text-emerald-800">
                          {item.category}
                        </span>
                        <div className="mt-0.5 text-xs sm:text-sm font-bold text-slate-900">
                          {isTe ? item.qTe : item.q}
                        </div>
                      </div>
                      <ChevronDown
                        aria-hidden="true"
                        className={`h-4 w-4 shrink-0 text-slate-600 transition-transform ${
                          isOpen ? 'rotate-180 text-[#0A3B1E]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div
                        id={`faq-panel-${item.id}`}
                        className="border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-xs sm:text-sm leading-relaxed text-slate-700"
                      >
                        {isTe ? item.aTe : item.a}
                      </div>
                    )}
                  </div>
                );
              })}
              {filteredFaqs.length === 0 && (
                <div className="p-5 text-center text-xs text-slate-500">
                  No matching FAQ entry — ask our live FAQ Copilot below!
                </div>
              )}
            </div>

            {/* Instant Ask Custom Question Copilot */}
            <form
              onSubmit={askCustomFaq}
              className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4"
            >
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-900">
                <Sparkles className="h-3.5 w-3.5 text-emerald-700" />
                Ask Any Custom Question (Live Grounded Response)
              </div>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={liveQuestion}
                  onChange={(e) => setLiveQuestion(e.target.value)}
                  aria-label="Ask any custom question to RICE instant FAQ assistant"
                  placeholder="e.g., How does RICE integrate with ONDC or Andhra Pradesh RBKs?"
                  className="flex-1 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-500 focus:border-[#0A3B1E] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={askingLive}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0A3B1E] px-4 py-2 text-xs font-bold text-white hover:bg-[#082d17] disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  {askingLive ? 'Checking...' : 'Ask Instant FAQ'}
                </button>
              </div>
              {askingLive && (
                <div className="mt-3">
                  <AiThinkingBanner compact />
                </div>
              )}
              {!askingLive && liveAnswer && (
                <div className="mt-3 rounded-xl border border-emerald-200 bg-white p-3 text-xs text-slate-800 space-y-1.5">
                  <div className="font-bold text-[#0A3B1E]">Q: {liveAnswer.question}</div>
                  <FormattedAiMarkdown text={liveAnswer.answer} compact />
                </div>
              )}
            </form>
          </div>

          {/* Right Column: Direct Working Multi-Track Contact & Callback Desk */}
          <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-[#FAF8F2] p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3.5">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A3B1E]">
                  Direct Working Inquiry &amp; Callback Desk
                </div>
                <h3 className="mt-0.5 text-lg font-extrabold text-slate-950">
                  Start a Conversation or Request Callback
                </h3>
              </div>
              <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-700" />
            </div>

            {ticketResult ? (
              <div className="mt-5 rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-xs text-emerald-950">
                <div className="flex items-center gap-2 text-sm font-extrabold text-[#0A3B1E]">
                  <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                  Inquiry Confirmed &amp; Logged!
                </div>
                <div className="mt-2 font-mono text-xs font-bold text-emerald-900">
                  Ticket Reference: {ticketResult.referenceId}
                </div>
                <p className="mt-1.5 leading-relaxed text-emerald-900">
                  Saved {ticketResult.supabaseSaved ? 'to Mumbai Supabase Postgres (`rice_pilots`)' : 'to runtime desk'}. Our team will reach out on <strong>{contactPhone}</strong>.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTicketResult(null);
                      setContactMessage('');
                    }}
                    className="rounded-lg border border-emerald-300 bg-white px-3 py-1.5 font-semibold text-[#0A3B1E] hover:bg-emerald-100"
                  >
                    Submit Another Inquiry
                  </button>
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 font-semibold text-white hover:bg-emerald-800"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Continue on WhatsApp
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="mt-4 space-y-3 text-xs">
                <label className="block">
                  <span className="font-semibold text-slate-700">Inquiry Track</span>
                  <select
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value as typeof inquiryType)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold text-slate-900 focus:border-[#0A3B1E] focus:outline-none"
                  >
                    <option value="pilot">Farmer / FPO Cluster Pilot (30–600 ac)</option>
                    <option value="cold-storage">Solar Micro-Cold &amp; Agrivoltaics Partner</option>
                    <option value="buyer-inquiry">B2B / ONDC / EUDR Export Procurement</option>
                    <option value="investor">Investor Diligence &amp; Strategic Co-Invest</option>
                    <option value="mcp-integration">Developer / RICE MCP API Integration</option>
                    <option value="support">General Farmer Support &amp; Callback</option>
                  </select>
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="font-semibold text-slate-700">Full Name *</span>
                    <input
                      required
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Ramesh Naidu"
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:border-[#0A3B1E] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-slate-700">Phone / WhatsApp *</span>
                    <input
                      required
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:border-[#0A3B1E] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="font-semibold text-slate-700">Email (Optional)</span>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="name@fpo-or-fund.com"
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:border-[#0A3B1E] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-slate-700">FPO / Org / District</span>
                    <input
                      type="text"
                      value={contactDistrict}
                      onChange={(e) => setContactDistrict(e.target.value)}
                      placeholder="Chittoor, AP"
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:border-[#0A3B1E] focus:outline-none"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="font-semibold text-slate-700">Organization / Company (Optional)</span>
                  <input
                    type="text"
                    value={contactOrg}
                    onChange={(e) => setContactOrg(e.target.value)}
                    placeholder="FPO Trust / Fund / Agri Buyer"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:border-[#0A3B1E] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="font-semibold text-slate-700">How can we help?</span>
                  <textarea
                    rows={3}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Share acreage, crop corridor, buyer volume, or diligence request..."
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:border-[#0A3B1E] focus:outline-none"
                  />
                </label>

                {submitError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 font-medium text-rose-800"
                  >
                    {submitError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0A3B1E] px-4 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-[#082d17] disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submitting ? 'Logging to Supabase...' : 'Send Direct Inquiry & Get Ticket ID'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
