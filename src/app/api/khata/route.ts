import { NextRequest, NextResponse } from 'next/server';
import {
  deleteKhataCloudAsync,
  listKhataCloudAsync,
  upsertKhataCloudAsync,
  type KhataCloudEntry,
} from '@/lib/rice-persistent-store';
import { getSupabaseConfig } from '@/lib/supabase-rice';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const hubId = (req.nextUrl.searchParams.get('hubId') || 'palamaner').toLowerCase();
  const cfg = getSupabaseConfig();
  const rows = await listKhataCloudAsync(hubId);
  return NextResponse.json({
    ok: true,
    hubId,
    synced: Boolean(rows && cfg.configured),
    entries: rows ?? [],
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as Partial<KhataCloudEntry>;
    const amount = Number(body.amount);
    const label = String(body.label || '').trim().slice(0, 120);
    if (!label || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: 'Valid label and positive amount required' }, { status: 400 });
    }
    const entry: KhataCloudEntry = {
      id: String(body.id || `k-${Date.now()}`).slice(0, 64),
      hubId: String(body.hubId || 'palamaner').toLowerCase().slice(0, 48),
      type: body.type === 'income' ? 'income' : 'expense',
      label,
      amount,
      date: String(body.date || new Date().toISOString().slice(0, 10)).slice(0, 20),
    };
    const synced = await upsertKhataCloudAsync(entry);
    return NextResponse.json({ ok: true, synced, entry });
  } catch {
    return NextResponse.json({ error: 'Failed to save Khata entry' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const id = (req.nextUrl.searchParams.get('id') || '').trim();
  if (!id) {
    return NextResponse.json({ error: 'Missing entry id' }, { status: 400 });
  }
  const synced = await deleteKhataCloudAsync(id);
  return NextResponse.json({ ok: true, synced, id });
}
