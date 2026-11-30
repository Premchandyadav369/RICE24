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
  hubId: 'chittoor-madanapalle',
  hubName: 'Chittoor / Madanapalle',
  state: 'Andhra Pradesh',
  lat: 13.5503,
  lon: 78.5029,
  acres: 2.4,
  soilType: 'Red Sandy Loam',
  soilPh: 6.7,
  crop: 'Tomato (Hybrid)',
  mandiName: 'Madanapalle APMC',
  modalPricePerQ: 3200,
  rain5dMm: 19,
  et0MmDay: 4.1,
};
