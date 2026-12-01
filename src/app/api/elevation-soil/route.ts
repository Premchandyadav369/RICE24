import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get('lat') || '13.2008');
  const lon = Number(searchParams.get('lon') || '78.7458');

  let elevationM = 683; // Palamaner plateau baseline
  let elevSource = 'Regional DEM Baseline';

  try {
    const elevRes = await fetch(
      `https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lon}`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (elevRes.ok) {
      const elevData = await elevRes.json();
      if (Array.isArray(elevData.elevation) && typeof elevData.elevation[0] === 'number') {
        elevationM = Math.round(elevData.elevation[0]);
        elevSource = 'Open-Meteo Copernicus DEM (No Key)';
      }
    }
  } catch {
    // Keep baseline
  }

  let clayPct = 24;
  let sandPct = 54;
  let siltPct = 22;
  let socGkg = 8.4;
  let ph = 6.6;
  let soilSource = 'ICAR Regional Soil Horizon';

  try {
    const sgUrl = `https://rest.isric.org/soilgrids/v2.0/properties/query?lon=${lon}&lat=${lat}&property=clay&property=sand&property=silt&property=soc&property=phh2o&depth=0-5cm&value=mean`;
    const sgRes = await fetch(sgUrl, { signal: AbortSignal.timeout(7000) });
    if (sgRes.ok) {
      const sg = await sgRes.json();
      const layers: any[] = sg?.properties?.layers || [];
      const getVal = (name: string) => {
        const l = layers.find((x) => x.name === name);
        return l?.depths?.[0]?.values?.mean;
      };
      const c = getVal('clay');
      const sa = getVal('sand');
      const si = getVal('silt');
      const oc = getVal('soc');
      const p = getVal('phh2o');

      if (typeof c === 'number' && typeof sa === 'number') {
        clayPct = Math.round(c / 10);
        sandPct = Math.round(sa / 10);
        siltPct = typeof si === 'number' ? Math.round(si / 10) : Math.max(0, 100 - clayPct - sandPct);
        socGkg = typeof oc === 'number' ? Number((oc / 10).toFixed(1)) : socGkg;
        ph = typeof p === 'number' ? Number((p / 10).toFixed(1)) : ph;
        soilSource = 'ISRIC SoilGrids v2.0 Live (250m)';
      }
    }
  } catch {
    // Keep ICAR baseline
  }

  const slopeStrategy =
    elevationM > 500
      ? 'Plateau / Highland (>500m): Keyline contour swales & check-dams to prevent topsoil runoff.'
      : elevationM > 200
      ? 'Mid-Plain (200–500m): Broad-bed furrow & farm-pond rainwater harvesting.'
      : 'Lowland / Delta (<200m): Subsurface drainage channels & raised beds for flood resilience.';

  return NextResponse.json({
    lat,
    lon,
    elevationM,
    elevSource,
    soilSource,
    horizon: {
      clayPct,
      sandPct,
      siltPct,
      socGkg,
      ph,
      textureClass: sandPct > 50 ? 'Sandy Loam' : clayPct > 35 ? 'Clay / Vertisol' : 'Loam',
    },
    slopeStrategy,
  });
}
