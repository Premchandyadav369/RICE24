'use client';

export interface ResolvedBrowserLocation {
  lat: number;
  lon: number;
  accuracyM: number;
  mode: 'gps-high' | 'gps-network' | 'ip-fallback';
  warning?: string;
}

function getPosPromise(options: PositionOptions): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

/**
 * Multi-tier location resolver:
 * 1) High-accuracy browser GPS (phone / field tablet)
 * 2) Low-accuracy Wi-Fi/Network browser geolocation (laptops/desktops)
 * 3) Server IP / Vercel geo fallback (if browser location service is blocked/unavailable)
 */
export async function resolveBestBrowserLocation(): Promise<ResolvedBrowserLocation> {
  let blockedReason = '';

  if (typeof navigator !== 'undefined' && navigator.geolocation) {
    try {
      const pos = await getPosPromise({
        enableHighAccuracy: true,
        timeout: 5500,
        maximumAge: 30000,
      });
      return {
        lat: +pos.coords.latitude.toFixed(6),
        lon: +pos.coords.longitude.toFixed(6),
        accuracyM: Math.round(pos.coords.accuracy || 20),
        mode: 'gps-high',
      };
    } catch (err1: any) {
      if (err1?.code === 1) {
        blockedReason = 'Browser location permission was denied; used approximate IP location instead.';
      }
      // Retry with network/Wi-Fi positioning (much more reliable on Windows desktops/laptops)
      if (err1?.code !== 1) {
        try {
          const pos2 = await getPosPromise({
            enableHighAccuracy: false,
            timeout: 5500,
            maximumAge: 180000,
          });
          return {
            lat: +pos2.coords.latitude.toFixed(6),
            lon: +pos2.coords.longitude.toFixed(6),
            accuracyM: Math.round(pos2.coords.accuracy || 150),
            mode: 'gps-network',
          };
        } catch {
          blockedReason = 'Device GPS unavailable; switched to network approximate location.';
        }
      }
    }
  } else {
    blockedReason = 'Geolocation API not supported; switched to network approximate location.';
  }

  // Tier 3: Never leave the user stranded — use IP/Vercel location & allow clicking exact field on satellite
  const res = await fetch('/api/ip-location');
  const data = await res.json();
  return {
    lat: +(Number(data.lat) || 13.2008).toFixed(6),
    lon: +(Number(data.lon) || 78.7458).toFixed(6),
    accuracyM: Number(data.accuracyM) || 4000,
    mode: 'ip-fallback',
    warning:
      blockedReason ||
      'Using network/IP location (±4km). Drag any pin or click satellite view to refine your exact farm.',
  };
}
