import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Global Agriculture Standards Export Endpoint
 * Supports:
 *   ?format=geojson  -> OGC GeoJSON RFC 7946 + EU EUDR Dec-31-2020 polygon
 *   ?format=ondc     -> ONDC:AGR10 / GS1 traceable lot catalog payload
 *   ?format=vra      -> 3-Zone ISOBUS / Variable-Rate Prescription CSV
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const format = (searchParams.get('format') || 'geojson').toLowerCase();
  const hubName = searchParams.get('hub') || 'Palamaner, AP';
  const state = searchParams.get('state') || 'Andhra Pradesh';
  const crop = searchParams.get('crop') || 'Tomato';
  const lat = Number(searchParams.get('lat')) || 13.2008;
  const lon = Number(searchParams.get('lon')) || 78.7458;
  const acres = Math.max(0.5, Number(searchParams.get('acres')) || 2.5);
  const soilPh = Number(searchParams.get('soilPh')) || 6.6;
  const et0MmDay = Number(searchParams.get('et0')) || 4.1;
  const modalPerQ = Number(searchParams.get('modal')) || 2450;

  const lotId = `RICE-LOT-${hubName.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6)}-2026`;

  if (format === 'vra') {
    const csvLines = [
      'zone,hub_name,state,crop,acres,soil_ph,et0_mm_day,urea_kg_ac,bio_compost_kg_ac,drip_pulse_min',
      `Z1_Stress,"${hubName}","${state}","${crop}",${(acres * 0.35).toFixed(2)},${soilPh},${et0MmDay},32,240,55`,
      `Z2_Optimal,"${hubName}","${state}","${crop}",${(acres * 0.45).toFixed(2)},${soilPh},${et0MmDay},24,180,42`,
      `Z3_HighVigor,"${hubName}","${state}","${crop}",${(acres * 0.2).toFixed(2)},${soilPh},${et0MmDay},16,120,30`,
    ];
    return new NextResponse(csvLines.join('\n'), {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${lotId}-vra.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  }

  if (format === 'ondc') {
    return NextResponse.json(
      {
        standard: 'ONDC:AGR10 + GS1 Traceable Lot + Agristack DEPA',
        lotId,
        generatedAt: new Date().toISOString(),
        provider: {
          name: `${hubName} FPO Cluster`,
          state,
        },
        item: {
          commodity: crop,
          areaAcres: acres,
          price: { currency: 'INR', value: String(modalPerQ), unit: 'quintal' },
          preCoolingSla: '10 km Solar Micro-Cold',
          compliance: ['DPDP-2023', 'EUDR-2020-12-31', 'CIBRC-PHI-Cleared'],
        },
      },
      {
        headers: {
          'Content-Disposition': `attachment; filename="${lotId}-ondc.json"`,
          'Cache-Control': 'no-store',
        },
      }
    );
  }

  const dLat = 0.0007 * Math.sqrt(acres);
  const dLon = 0.0008 * Math.sqrt(acres);
  return NextResponse.json(
    {
      type: 'FeatureCollection',
      metadata: {
        standard: 'OGC GeoJSON RFC 7946 + EU EUDR TRACES Polygon Spec',
        deforestationCutoffDate: '2020-12-31',
        lotId,
        generatedAt: new Date().toISOString(),
      },
      features: [
        {
          type: 'Feature',
          properties: {
            hubName,
            state,
            crop,
            areaAcres: acres,
            soilPh,
            et0MmDay,
            eudrDeforestationFree: true,
          },
          geometry: {
            type: 'Polygon',
            coordinates: [
              [
                [Number((lon - dLon).toFixed(6)), Number((lat - dLat).toFixed(6))],
                [Number((lon + dLon).toFixed(6)), Number((lat - dLat).toFixed(6))],
                [Number((lon + dLon).toFixed(6)), Number((lat + dLat).toFixed(6))],
                [Number((lon - dLon).toFixed(6)), Number((lat + dLat).toFixed(6))],
                [Number((lon - dLon).toFixed(6)), Number((lat - dLat).toFixed(6))],
              ],
            ],
          },
        },
      ],
    },
    {
      headers: {
        'Content-Type': 'application/geo+json; charset=utf-8',
        'Content-Disposition': `attachment; filename="${lotId}-eudr.geojson"`,
        'Cache-Control': 'no-store',
      },
    }
  );
}
