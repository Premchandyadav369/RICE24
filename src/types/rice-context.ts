export interface SharedPlotContext {
  hubId: string;
  hubName: string;
  state: string;
  lat: number;
  lon: number;
  acres: number;
  soilType: string;
  soilPh: number;
  crop: string;
  mandiName: string;
  modalPricePerQ: number;
  rain5dMm: number;
  et0MmDay: number;
}

export const DEFAULT_PLOT_CONTEXT: SharedPlotContext = {
  hubId: 'palamaner',
  hubName: 'Palamaner (HQ Proving Ground)',
  state: 'Andhra Pradesh',
  lat: 13.2008,
  lon: 78.7458,
  acres: 2.4,
  soilType: 'Red Sandy Loam',
  soilPh: 6.6,
  crop: 'Tomato (Hybrid)',
  mandiName: 'Palamaner Market Yard',
  modalPricePerQ: 3120,
  rain5dMm: 19,
  et0MmDay: 4.1,
};
