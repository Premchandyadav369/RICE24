'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Globe, Beaker, TrendingUp, Sprout, CloudRain, Languages } from 'lucide-react';
import AgronomyWorkbench from './agronomy-workbench';
import MarketplaceDashboardSection from './marketplace-dashboard-section';
import CropPlannerSection from './crop-planner-section';
import FieldOpsSuite from './field-ops-suite';
import VernacularPassportSuite from './vernacular-passport-suite';

const IndiaPalantirMap = dynamic(() => import('./india-palantir-map'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[580px] items-center justify-center bg-[#07130E] font-mono text-xs text-zinc-400">
      Loading All-India Leaflet Geospatial Engine...
    </div>
  ),
});

type TabKey = 'gis' | 'agronomy' | 'ops' | 'mandi' | 'voice' | 'planner';

export default function PlatformShowcase() {
  const [activeTab, setActiveTab] = useState<TabKey>('gis');

  const tabs: { id: TabKey; label: string; icon: any; url: string }[] = [
    { id: 'gis', label: 'India GIS Map', icon: Globe, url: 'india-command' },
    { id: 'agronomy', label: 's4ag Workbench', icon: Beaker, url: 's4ag-workbench' },
    { id: 'ops', label: 'Spray, Leaf & Cold Store', icon: CloudRain, url: 'field-ops' },
    { id: 'mandi', label: 'Mandi Realization', icon: TrendingUp, url: 'mandi-index' },
    { id: 'voice', label: 'Voice, WhatsApp & Passport', icon: Languages, url: 'vernacular-passport' },
    { id: 'planner', label: 'Crop Advisor', icon: Sprout, url: 'crop-advisor' },
  ];

  const currentUrl = tabs.find((t) => t.id === activeTab)?.url ?? 'india-command';

  return (
    <section id="platform" className="border-b border-slate-200/80 bg-slate-50/70 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#0F5132]">
              Live End-to-End Agriculture Platform
            </div>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              One workspace from field telemetry to mandi payout.
            </h2>
          </div>

          <div className="inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-[#0F5132] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            </div>
            <div className="rounded-md border border-slate-200 bg-white px-3 py-0.5 font-mono text-[11px] text-slate-500">
              app.ricebharat.in/{currentUrl}
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              <span>Zero-Key Live</span>
            </div>
          </div>

          <div>
            {activeTab === 'gis' && <IndiaPalantirMap />}
            {activeTab === 'agronomy' && <AgronomyWorkbench />}
            {activeTab === 'ops' && <FieldOpsSuite />}
            {activeTab === 'mandi' && <MarketplaceDashboardSection />}
            {activeTab === 'voice' && <VernacularPassportSuite />}
            {activeTab === 'planner' && <CropPlannerSection />}
          </div>
        </div>
      </div>
    </section>
  );
}
