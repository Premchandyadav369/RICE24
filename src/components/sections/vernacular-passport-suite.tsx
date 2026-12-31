'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Volume2, MessageSquare, FileText, Download, Send, Languages, Loader2 } from 'lucide-react';
import type { SharedPlotContext } from '@/types/rice-context';
import { useRiceOs } from '@/context/rice-os-context';
import { PlotQrBadge } from '@/components/ui/plot-qr-badge';

type LangCode = 'en' | 'te' | 'hi' | 'ta' | 'kn';

const LANG_LABELS: Record<LangCode, { label: string; speechLang: string }> = {
  en: { label: 'English', speechLang: 'en-IN' },
  te: { label: 'తెలుగు', speechLang: 'te-IN' },
  hi: { label: 'हिन्दी', speechLang: 'hi-IN' },
  ta: { label: 'தமிழ்', speechLang: 'ta-IN' },
  kn: { label: 'ಕನ್ನಡ', speechLang: 'kn-IN' },
};

function buildDynamicAdvisory(plot: {
  hubName: string;
  crop: string;
  mandiName: string;
  modalPricePerQ: number;
  rain5dMm: number;
  et0MmDay: number;
  acres: number;
}): Record<LangCode, { label: string; speechLang: string; title: string; advisory: string; mandiSummary: string }> {
  const skipPump = plot.rain5dMm >= 14;
  const netRealization = Math.max(0, Math.round(plot.modalPricePerQ - 45));
  const dailyLiters = Math.round(((Math.max(0.5, plot.et0MmDay * 0.95 - (plot.rain5dMm / 5) * 0.75) * 4046.86) / 0.9) * plot.acres);

  return {
    en: {
      ...LANG_LABELS.en,
      title: `Today's Field & Market Advisory — ${plot.hubName}`,
      advisory: skipPump
        ? `Pause full irrigation today for ${plot.crop}. ${plot.rain5dMm} mm 5-day rain in ${plot.hubName} offsets ET₀ (${plot.et0MmDay} mm/d); schedule micro-pulse only if topsoil dries.`
        : `Schedule ${dailyLiters.toLocaleString('en-IN')} L drip pulse across ${plot.acres} ac of ${plot.crop} (ET₀ ${plot.et0MmDay} mm/d, 5d rain ${plot.rain5dMm} mm).`,
      mandiSummary: `${plot.mandiName} ${plot.crop} modal price is ₹${plot.modalPricePerQ.toLocaleString('en-IN')}/q. Net realization after ~₹45/q local haulage is ₹${netRealization.toLocaleString('en-IN')}/q.`,
    },
    te: {
      ...LANG_LABELS.te,
      title: `ఈ రోజు పొలం & మండి సూచన — ${plot.hubName}`,
      advisory: skipPump
        ? `${plot.crop} పంటకు ఈ రోజు పూర్తి నీరు అవసరం లేదు (${plot.rain5dMm} మి.మీ వర్ష సూచన). నేల తేమను బట్టి మాత్రమే డ్రిప్ ఇవ్వండి.`
        : `${plot.acres} ఎకరాల ${plot.crop} పంటకు ఈ రోజు ${dailyLiters.toLocaleString('en-IN')} లీటర్ల డ్రిప్ నీరు ఇవ్వండి (ET₀ ${plot.et0MmDay} mm/d).`,
      mandiSummary: `${plot.mandiName} లో ${plot.crop} క్వింటాల్ ధర ₹${plot.modalPricePerQ.toLocaleString('en-IN')}. రవాణా పోను నికర ఆదాయం ₹${netRealization.toLocaleString('en-IN')}/q.`,
    },
    hi: {
      ...LANG_LABELS.hi,
      title: `आज की खेत और मंडी सलाह — ${plot.hubName}`,
      advisory: skipPump
        ? `${plot.crop} में आज सिंचाई रोकें (${plot.rain5dMm} मिमी बारिश अनुमान)। नमी की जांच के बाद ही सूक्ष्म सिंचाई करें।`
        : `${plot.acres} एकड़ ${plot.crop} के लिए आज ${dailyLiters.toLocaleString('en-IN')} लीटर ड्रिप सिंचाई चलाएं (ET₀ ${plot.et0MmDay} mm/d)।`,
      mandiSummary: `${plot.mandiName} में ${plot.crop} का मॉडल भाव ₹${plot.modalPricePerQ.toLocaleString('en-IN')}/क्विंटल है; भाड़ा घटाकर शुद्ध आय ₹${netRealization.toLocaleString('en-IN')}/q।`,
    },
    ta: {
      ...LANG_LABELS.ta,
      title: `இன்றைய வயல் & சந்தை ஆலோசனை — ${plot.hubName}`,
      advisory: skipPump
        ? `${plot.crop} பயிருக்கு இன்று முழு பாசனம் தேவையில்லை (${plot.rain5dMm} மி.மீ மழை). ஈரப்பதத்தை சரிபார்த்து சொட்டுநீர் வழங்கவும்.`
        : `${plot.acres} ஏக்கர் ${plot.crop} பயிருக்கு ${dailyLiters.toLocaleString('en-IN')} லிட்டர் சொட்டுநீர் அளிக்கவும் (ET₀ ${plot.et0MmDay} mm/d).`,
      mandiSummary: `${plot.mandiName} ${plot.crop} விலை குவிண்டாலுக்கு ₹${plot.modalPricePerQ.toLocaleString('en-IN')}. போக்குவரத்து செலவு போக நிகரம் ₹${netRealization.toLocaleString('en-IN')}/q.`,
    },
    kn: {
      ...LANG_LABELS.kn,
      title: `ಇಂದಿನ ಕೃಷಿ ಮತ್ತು ಮಾರುಕಟ್ಟೆ ಸಲಹೆ — ${plot.hubName}`,
      advisory: skipPump
        ? `${plot.crop} ಬೆಳೆಗೆ ಇಂದು ಪೂರ್ಣ ನೀರಾವರಿ ಬೇಡ (${plot.rain5dMm} ಮಿ.ಮೀ ಮಳೆ ಮುನ್ಸೂಚನೆ). ತೇವಾಂಶ ನೋಡಿ ಹನಿ ನೀರಾವರಿ ನೀಡಿ.`
        : `${plot.acres} ಎಕರೆ ${plot.crop} ಬೆಳೆಗೆ ಇಂದು ${dailyLiters.toLocaleString('en-IN')} ಲೀಟರ್ ಹನಿ ನೀರಾವರಿ ನೀಡಿ (ET₀ ${plot.et0MmDay} mm/d).`,
      mandiSummary: `${plot.mandiName} ನಲ್ಲಿ ${plot.crop} ದರ ಕ್ವಿಂಟಾಲ್‌ಗೆ ₹${plot.modalPricePerQ.toLocaleString('en-IN')}. ಸಾಗಣೆ ವೆಚ್ಚ ಕಳೆದು ನಿವ್ವಳ ₹${netRealization.toLocaleString('en-IN')}/q.`,
    },
  };
}

export default function VernacularPassportSuite({ sharedPlot }: { sharedPlot?: SharedPlotContext }) {
  const { lang: globalLang, setLang: setGlobalLang, activePlot } = useRiceOs();
  const plot = sharedPlot ?? activePlot;
  const lang: LangCode = globalLang;
  const setLang = (code: LangCode) => setGlobalLang(code);
  const [waInput, setWaInput] = useState('');
  const [waSending, setWaSending] = useState(false);

  const [passportFarmer, setPassportFarmer] = useState('Venkata Ramana');
  const activeHubName = plot.hubName;
  const activeCrop = plot.crop;
  const activeAcres = plot.acres;
  const activeSoil = plot.soilType;
  const activePh = plot.soilPh;
  const activeMandi = plot.mandiName;
  const activePrice = plot.modalPricePerQ;
  const [passportPlot, setPassportPlot] = useState(`${activeHubName} (${activeAcres} ac)`);

  useEffect(() => {
    setPassportPlot(`${activeHubName} (${activeAcres} ac)`);
  }, [activeHubName, activeAcres]);

  const advisoriesByLang = useMemo(
    () =>
      buildDynamicAdvisory({
        hubName: activeHubName,
        crop: activeCrop,
        mandiName: activeMandi,
        modalPricePerQ: activePrice,
        rain5dMm: plot.rain5dMm,
        et0MmDay: plot.et0MmDay,
        acres: activeAcres,
      }),
    [activeHubName, activeCrop, activeMandi, activePrice, plot.rain5dMm, plot.et0MmDay, activeAcres]
  );

  const [waThread, setWaThread] = useState<{ from: 'farmer' | 'rice'; text: string }[]>([
    { from: 'farmer', text: `Rain & market outlook for ${activeCrop} at ${activeHubName}?` },
    {
      from: 'rice',
      text: advisoriesByLang.en.advisory,
    },
  ]);

  const activeCopy = advisoriesByLang[lang];

  const speakAdvisory = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(`${activeCopy.advisory} ${activeCopy.mandiSummary}`);
    utter.lang = activeCopy.speechLang;
    window.speechSynthesis.speak(utter);
  };

  const sendWhatsappQuery = async (preset?: string) => {
    const q = (preset ?? waInput).trim();
    if (!q || waSending) return;
    setWaThread((prev) => [...prev, { from: 'farmer', text: q }]);
    if (!preset) setWaInput('');
    setWaSending(true);

    const lower = q.toLowerCase();
    let reply = `${activeCopy.advisory} ${activeCopy.mandiSummary}`;
    try {
      if (lower.includes('price') || lower.includes('mandi') || lower.includes('rate')) {
        const res = await fetch('/api/india-mandi');
        const data = await res.json();
        const items = Array.isArray(data.mandis)
          ? data.mandis
          : Array.isArray(data.items)
          ? data.items
          : [];
        const cropWord = (activeCrop || '').toLowerCase().split('(')[0].trim();
        const matched = items.find((m: { commodity?: string }) =>
          (m.commodity || '').toLowerCase().includes(cropWord)
        );
        const top = matched || items[0];
        if (top) {
          reply = `${top.market} (${top.commodity}): Modal ₹${top.modalPerQ}/q · Net after haulage ₹${top.netInHandPerQ}/q. Signal: ${top.signal}.`;
        }
      } else {
        const sovModel = lang === 'en' ? 'google/gemma-4-31B-it' : 'sarvam-30b';
        const infRes = await fetch('/api/ap-living-labs/inference', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: sovModel,
            systemPrompt: `You are RICE WhatsApp Agronomist. Answer strictly in 2 crisp SMS-friendly sentences (${LANG_LABELS[lang].label}) grounded in plot metrics.`,
            prompt: `Plot: ${activeHubName}, Crop: ${activeCrop}, Acres: ${activeAcres}, pH: ${activePh}, ET0: ${plot.et0MmDay} mm/d, 5d Rain: ${plot.rain5dMm} mm, Mandi: ${activeMandi} ₹${activePrice}/q.\nFarmer WhatsApp message: "${q}"`,
          }),
        });
        if (infRes.ok) {
          const infJson = await infRes.json();
          if (infJson?.ok && infJson?.answer) {
            reply = String(infJson.answer).trim();
          }
        }
      }
    } catch {
      if (lower.includes('rain') || lower.includes('weather') || lower.includes('నీళ్లు')) {
        reply = activeCopy.advisory;
      }
    } finally {
      setWaSending(false);
    }

    setWaThread((prev) => [...prev, { from: 'rice', text: reply }]);
  };

  const generateMorningDispatch = async () => {
    if (waSending) return;
    setWaSending(true);
    try {
      const res = await fetch('/api/whatsapp/morning-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hubName: activeHubName,
          crop: activeCrop,
          acres: activeAcres,
          lat: plot.lat,
          lon: plot.lon,
          lang,
          useSovereignAi: true,
        }),
      });
      if (res.ok) {
        const j = await res.json();
        if (j?.message) {
          setWaThread((prev) => [
            ...prev,
            { from: 'farmer', text: 'Generate 06:00 IST Morning Advisory Push' },
            { from: 'rice', text: `${j.message}\n\n[${j.modelUsed} · ${j.latencyMs}ms]` },
          ]);
        }
      }
    } finally {
      setWaSending(false);
    }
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
            {(Object.keys(LANG_LABELS) as LangCode[]).map((code) => (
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
                {LANG_LABELS[code].label}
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
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0F5132]">
              <MessageSquare className="h-4 w-4" />
              <span>WhatsApp Field Bot Simulator</span>
            </div>
            <button
              type="button"
              disabled={waSending}
              onClick={() => void generateMorningDispatch()}
              className="cursor-pointer rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-mono text-[10px] font-bold text-[#0A3B1E] hover:bg-emerald-100 disabled:opacity-50"
            >
              {waSending ? 'Generating...' : '06:00 Morning Push'}
            </button>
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
              {[
                `${activeHubName} ${activeCrop} rate?`,
                'Rain tomorrow?',
                `నా ${activeCrop} పంటకు నీళ్లు ఎప్పుడు పెట్టాలి?`,
              ].map((q) => (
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
                placeholder="Ask WhatsApp bot (Sarvam / Gemma / Mandi)..."
                className="text-xs"
              />
              <Button size="sm" disabled={waSending} onClick={() => sendWhatsappQuery()} className="bg-[#0F5132] text-white">
                {waSending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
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
              <div><strong>Hub:</strong> {activeHubName} · {activeAcres} ac ({activeCrop})</div>
              <div><strong>Soil:</strong> {activeSoil} · pH {activePh} · OC 0.62%</div>
              <div><strong>Water:</strong> {(plot.et0MmDay * 7).toFixed(0)} mm/wk ET₀ · {plot.rain5dMm} mm 5d rain</div>
              <div><strong>Market:</strong> {activeMandi} · Modal ₹{activePrice.toLocaleString('en-IN')}/q</div>
              <div><strong>Credit Status:</strong> Eligible for 70% Warehouse Receipt LTV · 100% Patta Retained</div>
            </div>

            <div className="mt-3">
              <PlotQrBadge
                farmerName={passportFarmer}
                hubName={activeHubName}
                crop={activeCrop}
                acres={activeAcres}
                soilPh={activePh}
                mandiName={activeMandi}
                modalPricePerQ={activePrice}
                hubId={plot.hubId}
              />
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
