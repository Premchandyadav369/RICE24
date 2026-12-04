import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Runtime Google Maps key resolver so Vercel runtime env vars work immediately
 * without requiring client rebuilds or manual paste prompts.
 */
export async function GET() {
  const apiKey =
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
    process.env.GOOGLE_MAPS_API_KEY ||
    '';

  return NextResponse.json({
    hasKey: Boolean(apiKey),
    apiKey,
  });
}
