import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { appendPilotRecordAsync } from '@/lib/rice-persistent-store';

export const dynamic = 'force-dynamic';

const PilotRequestSchema = z.object({
  type: z.enum(['pilot', 'cold-storage', 'buyer-inquiry']).default('pilot'),
  name: z.string().min(2),
  organization: z.string().optional(),
  phone: z.string().min(8),
  district: z.string().optional(),
  details: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = PilotRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: 'Please provide a valid name and phone/WhatsApp number.' },
        { status: 400 }
      );
    }

    const referenceId = `RICE-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const record = {
      referenceId,
      receivedAt: new Date().toISOString(),
      ...parsed.data,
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
