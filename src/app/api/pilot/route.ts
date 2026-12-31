import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { appendPilotRecordAsync, getStoreSnapshot, hydrateStoreFromSupabase } from '@/lib/rice-persistent-store';

export const dynamic = 'force-dynamic';

const PilotRequestSchema = z.object({
  type: z
    .enum(['pilot', 'cold-storage', 'buyer-inquiry', 'investor', 'support', 'mcp-integration'])
    .default('pilot'),
  name: z.string().trim().min(2),
  organization: z.string().trim().optional(),
  phone: z.string().trim().min(8),
  email: z.string().trim().email().optional().or(z.literal('')),
  district: z.string().trim().optional(),
  details: z.string().trim().optional(),
});

export async function GET() {
  await hydrateStoreFromSupabase();
  const snap = getStoreSnapshot();
  const discoveryAudits = snap.recentDiscoveryAudits || [];
  return NextResponse.json({
    ok: true,
    service: 'rice-contact-pilot-desk',
    loggedInquiries: snap.recentPilotsCount,
    discoveryAuditsCount: discoveryAudits.filter((a) => a.type === 'pilot').length,
    recentDiscoveryAudits: discoveryAudits,
    persistenceMode: snap.persistenceMode,
    directChannels: {
      phone: '+919030822369',
      email: 'rice140624@gmail.com',
      whatsapp: 'https://wa.me/919030822369',
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = PilotRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: 'Please provide a valid name and 8+ digit phone / WhatsApp number.' },
        { status: 400 }
      );
    }

    const referenceId = `RICE-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const combinedDetails = [
      parsed.data.email ? `Email: ${parsed.data.email}` : '',
      parsed.data.details || '',
    ]
      .filter(Boolean)
      .join(' | ');

    const record = {
      referenceId,
      receivedAt: new Date().toISOString(),
      type: parsed.data.type,
      name: parsed.data.name,
      organization: parsed.data.organization,
      phone: parsed.data.phone,
      district: parsed.data.district,
      details: combinedDetails || undefined,
    };
    const supabaseSaved = await appendPilotRecordAsync(record);

    // Optional real-world webhook forwarding (n8n / Slack / Google Sheets / CRM)
    const webhookUrl = process.env.RICE_WEBHOOK_URL;
    let webhookDelivered = false;
    if (webhookUrl) {
      try {
        const whRes = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record),
          signal: AbortSignal.timeout(5000),
        });
        webhookDelivered = whRes.ok;
      } catch {
        webhookDelivered = false;
      }
    }

    return NextResponse.json({
      ok: true,
      referenceId,
      supabaseSaved,
      webhookDelivered,
      record,
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request payload.' }, { status: 400 });
  }
}
