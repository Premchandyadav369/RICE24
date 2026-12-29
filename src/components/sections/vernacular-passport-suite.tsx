'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Volume2, MessageSquare, FileText, Download, Send, Languages } from 'lucide-react';
import type { SharedPlotContext } from '@/types/rice-context';
import { useRiceOs } from '@/context/rice-os-context';

type LangCode = 'en' | 'te' | 'hi' | 'ta' | 'kn';

const VERNACULAR_ADVISORIES: Record<
  LangCode,
  { label: string; speechLang: string; title: string; advisory: string; mandiSummary: string }
> = {
  en: {
    label: 'English',
    speechLang: 'en-IN',
    title: 'Today’s Field & Market Advisory — Madanapalle',
    advisory:
      'Skip drip irrigation today. 19 mm rainfall is forecast within 24 hours across Chittoor, covering tomato root-zone ET0 demand.',
    mandiSummary:
      'Madanapalle APMC Tomato modal price is ₹3,200 per quintal (+8.4% this week). Net realization after ₹45 haulage is ₹3,155 per quintal.',
  },
  te: {
    label: 'తెలుగు',
    speechLang: 'te-IN',
    title: 'ఈ రోజు పొలం మరియు మార్కెట్ సూచన — మదనపల్లె',
    advisory:
      'ఈ రోజు టమాట పంటకు డ్రిప్ నీరు పెట్టవద్దు. రాగల 24 గంటల్లో చిత్తూరు జిల్లాలో 19 మి.మీ వర్షం కురిసే అవకాశం ఉంది.',
    mandiSummary:
      'మదనపల్లె మార్కెట్లో టమాట ధర క్వింటాలుకు ₹3,200 పలుకుతోంది. రవాణా ఖర్చు పోను నికర ఆదాయం ₹3,155.',
  },
  hi: {
    label: 'हिन्दी',
    speechLang: 'hi-IN',
    title: 'आज की खेत और मंडी सलाह — मदनपल्ले',
    advisory:
      'आज टमाटर की फसल में सिंचाई न करें। अगले 24 घंटों में 19 मिमी बारिश की संभावना है, जो फसल की पानी की जरूरत पूरी करेगी।',
    mandiSummary:
      'मदनपल्ले मंडी में टमाटर का मॉडल भाव ₹3,200 प्रति क्विंटल है। भाड़ा काटकर शुद्ध आय ₹3,155 प्रति क्विंटल रहेगी।',
  },
  ta: {
    label: 'தமிழ்',
    speechLang: 'ta-IN',
    title: 'இன்றைய வயல் மற்றும் சந்தை ஆலோசனை',
    advisory:
      'இன்று தக்காளி பயிருக்கு சொட்டு நீர் பாசனம் தேவையில்லை. அடுத்த 24 மணி நேரத்தில் 19 மி.மீ மழை பெய்ய வாய்ப்புள்ளது.',
    mandiSummary:
      'மதனப்பள்ளி சந்தையில் தக்காளி விலை குவிண்டாலுக்கு ₹3,200 ஆக உள்ளது. போக்குவரத்து செலவு போக நிகர வருமானம் ₹3,155.',
  },
  kn: {
    label: 'ಕನ್ನಡ',
    speechLang: 'kn-IN',
    title: 'ಇಂದಿನ ಕೃಷಿ ಮತ್ತು ಮಾರುಕಟ್ಟೆ ಸಲಹೆ',
    advisory:
      'ಇಂದು ಟೊಮೆಟೊ ಬೆಳೆಗೆ ಹನಿ ನೀರಾವರಿ ಬೇಡ. ಮುಂದಿನ 24 ಗಂಟೆಗಳಲ್ಲಿ 19 ಮಿ.ಮೀ ಮಳೆಯಾಗುವ ಸಾಧ್ಯತೆ ಇದೆ.',
    mandiSummary:
      'ಮದನಪಲ್ಲೆ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಟೊಮೆಟೊ ದರ ಕ್ವಿಂಟಾಲ್‌ಗೆ ₹3,200 ಇದೆ. ಸಾಗಣೆ ವೆಚ್ಚ ಕಳೆದು ನಿವ್ವಳ ಆದಾಯ ₹3,155.',
  },
};

export default function VernacularPassportSuite({ sharedPlot }: { sharedPlot?: SharedPlotContext }) {
  const { lang: globalLang, setLang: setGlobalLang } = useRiceOs();
  const lang: LangCode = globalLang;
  const setLang = (code: LangCode) => setGlobalLang(code);
  const [waInput, setWaInput] = useState('');
  const [waThread, setWaThread] = useState<{ from: 'farmer' | 'rice'; text: string }[]>([
    { from: 'farmer', text: 'Rain tomorrow? Should I irrigate Plot #CHT-0281?' },
    {
      from: 'rice',
      text: 'Open-Meteo forecasts 19 mm rain in Madanapalle over 24h. Skip irrigation today to save ₹420 pump power.',
    },
  ]);

  const [passportFarmer, setPassportFarmer] = useState('Venkata Ramana');
  const activeHubName = sharedPlot?.hubName ?? 'Madanapalle';
  const activeAcres = sharedPlot?.acres ?? 2.4;
  const activeSoil = sharedPlot?.soilType ?? 'Red Sandy Loam';
  const activePh = sharedPlot?.soilPh ?? 6.8;
  const activeMandi = sharedPlot?.mandiName ?? 'Madanapalle APMC';
  const activePrice = sharedPlot?.modalPricePerQ ?? 3200;
  const [passportPlot, setPassportPlot] = useState(`${activeHubName} (${activeAcres} ac)`);

  const activeCopy = VERNACULAR_ADVISORIES[lang];

  const speakAdvisory = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(`${activeCopy.advisory} ${activeCopy.mandiSummary}`);
    utter.lang = activeCopy.speechLang;
    window.speechSynthesis.speak(utter);
  };

  const sendWhatsappQuery = async (preset?: string) => {
    const q = (preset ?? waInput).trim();
    if (!q) return;
    setWaThread((prev) => [...prev, { from: 'farmer', text: q }]);
    if (!preset) setWaInput('');

    const lower = q.toLowerCase();
    let reply = `${activeCopy.advisory} ${activeCopy.mandiSummary}`;
    if (lower.includes('price') || lower.includes('mandi') || lower.includes('rate')) {
      try {
        const res = await fetch('/api/india-mandi');
        const data = await res.json();
        const items = Array.isArray(data.mandis)
          ? data.mandis
          : Array.isArray(data.items)
          ? data.items
          : [];
        const cropWord = (sharedPlot?.crop || '').toLowerCase().split('(')[0].trim();
        const matched = items.find((m: { commodity?: string }) =>
          (m.commodity || '').toLowerCase().includes(cropWord)
        );
        const top = matched || items[0];
        if (top) {
          reply = `${top.market} (${top.commodity}): Modal ₹${top.modalPerQ}/q · Net after haulage ₹${top.netInHandPerQ}/q. Signal: ${top.signal}.`;
        }
      } catch {
        reply = activeCopy.mandiSummary;
      }
    } else if (lower.includes('rain') || lower.includes('weather') || lower.includes('నీళ్లు')) {
      reply = activeCopy.advisory;
    }

    setWaThread((prev) => [...prev, { from: 'rice', text: reply }]);
  };

  const downloadPassport = () => {
    const content = [
      'RICE — DIGITAL FARM PASSPORT',
      '========================================',
      `Farmer Name   : ${passportFarmer}`,
      `Plot Reference: ${passportPlot}`,
      `Soil Profile  : ${activeSoil} · pH ${activePh}`,
      `Water Budget  : ${(sharedPlot?.et0MmDay ?? 4.1)} mm/d ET₀ · ${(sharedPlot?.rain5dMm ?? 19)} mm 5d rain`,
      `Mandi Link    : ${activeMandi} (₹${activePrice}/q modal)`,
      `Cold Storage  : Eligible for 70% Warehouse Receipt Input Credit`,
      `Generated At  : ${new Date().toISOString()}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'RICE-Digital-Farm-Passport.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 bg-white p-5 sm:p-6">
      {/* 1. Vernacular Voice & Multi-Language Advisory */}
      <div className="rounded-xl border border-slate-200 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0F5132]">
            <Languages className="h-4 w-4" />
            <span>Vernacular Voice &amp; Regional Advisory</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(Object.keys(VERNACULAR_ADVISORIES) as LangCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  lang === code
                    ? 'bg-[#0F5132] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {VERNACULAR_ADVISORIES[code].label}
              </button>
            ))}
            <Button size="sm" variant="outline" onClick={speakAdvisory} className="ml-1 h-7 gap-1.5 text-xs">
              <Volume2 className="h-3.5 w-3.5 text-[#0F5132]" />
              <span>Listen</span>
            </Button>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="text-xs font-semibold text-slate-900">{activeCopy.title}</div>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{activeCopy.advisory}</p>
          </div>
          <div className="rounded-xl bg-emerald-50/60 p-4">
            <div className="text-xs font-semibold text-[#0F5132]">Mandi Net-Realization Summary</div>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{activeCopy.mandiSummary}</p>
          </div>
        </div>
      </div>

      {/* 2. WhatsApp Bot Simulator + 3. Digital Farm Passport */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* WhatsApp Simulator */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 p-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0F5132]">
              <MessageSquare className="h-4 w-4" />
              <span>WhatsApp Field Bot Simulator</span>
            </div>
            <div className="mt-3 max-h-56 space-y-2.5 overflow-y-auto rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
              {waThread.map((m, i) => (
                <div key={i} className={`flex ${m.from === 'farmer' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-xl px-3 py-2 ${
                      m.from === 'farmer'
                        ? 'bg-[#0F5132] text-white'
                        : 'border border-slate-200 bg-white text-slate-800'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 space-y-2">
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {['Madanapalle tomato rate?', 'Rain tomorrow?', 'నా టమాట పంటకు నీళ్లు ఎప్పుడు పెట్టాలి?'].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendWhatsappQuery(q)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-slate-600 hover:bg-slate-100"
                >
                  {q}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={waInput}
                onChange={(e) => setWaInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendWhatsappQuery()}
                placeholder="Ask WhatsApp bot..."
                className="text-xs"
              />
              <Button size="sm" onClick={() => sendWhatsappQuery()} className="bg-[#0F5132] text-white">
                <Send className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Digital Farm Passport */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 p-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0F5132]">
              <FileText className="h-4 w-4" />
              <span>Digital Farm Passport (NBFC &amp; FPO Ready)</span>
            </div>
            <h3 className="mt-1 text-base font-semibold text-slate-900">Exportable verified plot dossier</h3>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <span className="text-[11px] text-slate-500">Farmer Name</span>
                <Input
                  value={passportFarmer}
                  onChange={(e) => setPassportFarmer(e.target.value)}
                  className="mt-1 text-xs"
                />
              </div>
              <div>
                <span className="text-[11px] text-slate-500">Plot ID &amp; Acreage</span>
                <Input
                  value={passportPlot}
                  onChange={(e) => setPassportPlot(e.target.value)}
                  className="mt-1 text-xs"
                />
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50/50 p-3.5 font-mono text-[11px] text-slate-700 space-y-1">
              <div><strong>Hub:</strong> {activeHubName} · {activeAcres} ac ({sharedPlot?.crop ?? 'Tomato'})</div>
              <div><strong>Soil:</strong> {activeSoil} · pH {activePh} · OC 0.62%</div>
              <div><strong>Water:</strong> {sharedPlot ? (sharedPlot.et0MmDay * 7).toFixed(0) : 34} mm/wk ET₀ · {sharedPlot?.rain5dMm ?? 19} mm 5d rain</div>
              <div><strong>Market:</strong> {activeMandi} · Modal ₹{activePrice}/q</div>
              <div><strong>Credit Status:</strong> Eligible for 70% Warehouse Receipt LTV</div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={downloadPassport}
              className="flex-1 rounded-lg bg-[#0F5132] text-xs font-medium text-white hover:bg-[#0B3D26]"
            >
              <Download className="mr-1.5 h-3.5 w-3.5" />
              Download Passport
            </Button>
            <Button asChild type="button" variant="outline" className="rounded-lg border-emerald-300 text-xs text-emerald-800 hover:bg-emerald-50">
              <a
                href={`https://wa.me/919030822369?text=${encodeURIComponent(
                  `RICE Farm Passport\nFarmer: ${passportFarmer}\nPlot: ${activeHubName} (${activeAcres} ac)\nSoil: ${activeSoil} (pH ${activePh})\nMandi: ${activeMandi} ₹${activePrice}/q`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Send to WhatsApp
              </a>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => typeof window !== 'undefined' && window.print()}
              className="rounded-lg text-xs"
            >
              Print PDF
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
