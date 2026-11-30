import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ status: 'ok', service: 'RICE Agronomy AI Gateway' });
}

export async function POST() {
  return NextResponse.json({ status: 'ok', service: 'RICE Agronomy AI Gateway' });
}
