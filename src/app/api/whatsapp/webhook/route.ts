import { NextRequest, NextResponse } from 'next/server';
import { toolAskRiceAgent, toolDetectPestAndDisease } from '@/lib/rice-mcp-engine';

export const dynamic = 'force-dynamic';

/**
 * Meta WhatsApp Cloud API verification challenge (GET).
 * Set WHATSAPP_VERIFY_TOKEN in Vercel env when registering webhook.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  const expectedToken = process.env.WHATSAPP_VERIFY_TOKEN || 'rice-bharat-wa-2026';

  if (mode === 'subscribe' && token === expectedToken && challenge) {
    return new NextResponse(challenge, { status: 200, headers: { 'Content-Type': 'text/plain' } });
  }

  return NextResponse.json({
    service: 'rice-whatsapp-webhook',
    status: 'ready',
    supportedPayloads: ['Meta Cloud API JSON', 'Twilio WhatsApp Form / JSON'],
    verifyInstructions: 'Configure GET challenge with WHATSAPP_VERIFY_TOKEN',
  });
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get('content-type') || '';
    let fromNumber = '+91-9030822369';
    let textQuery = '';
    let language = 'English';
    let isTwilio = false;

    if (contentType.includes('application/x-www-form-urlencoded')) {
      isTwilio = true;
      const form = await req.formData();
      fromNumber = String(form.get('From') || fromNumber);
      textQuery = String(form.get('Body') || '').trim();
    } else {
      const json = (await req.json().catch(() => ({}))) as Record<string, any>;
      // Handle standard Meta WhatsApp Cloud API nested envelope
      const waMsg = json?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
      if (waMsg) {
        fromNumber = String(waMsg.from || fromNumber);
        textQuery = String(waMsg.text?.body || waMsg.audio?.id || 'Check irrigation and mandi rates').trim();
      } else {
        fromNumber = String(json.from || fromNumber);
        textQuery = String(json.Body || json.text || json.message || '').trim();
        if (json.language) language = String(json.language);
      }
    }

    if (!textQuery) {
      textQuery = 'Wheat yellow orange rust leaves or tomato mandi hold advice';
    }

    if (/[\u0C00-\u0C7F]/.test(textQuery)) language = 'Telugu';
    else if (/[\u0900-\u097F]/.test(textQuery)) language = 'Hindi';

    const looksLikePathology = /rust|blight|spot|curl|borer|aphid|pest|worm|insect|leaf|rot|mildew|తెగులు|పురుగు/i.test(
      textQuery
    );

    let replyText = '';
    let toolsInvoked: string[] = [];

    if (looksLikePathology) {
      const env = toolDetectPestAndDisease({ symptom_or_pest: textQuery, crop: textQuery, acres: 2 });
      const d = env.data as Record<string, any>;
      const ipm = d.three_level_ipm || {};
      replyText = `RICE Crop Doctor (${d.dataset_tag}):\n• Suspect: ${d.pathogen} (${d.severity} Risk, PHI ${d.phi_days}d)\n• Bio: ${ipm.level_1_biological}\n• Organic: ${ipm.level_2_organic_botanical}\n• Plot Mix: ${d.spray_water_liters_for_plot}L (${d.knapsack_tanks_16l} tanks)`;
      toolsInvoked = ['detect_pest_and_disease'];
    } else {
      const env = await toolAskRiceAgent({ question: textQuery, language });
      const d = env.data as Record<string, any>;
      replyText = String(d.answer || 'RICE Advisory ready.');
      toolsInvoked = Array.isArray(d.tools_invoked) ? d.tools_invoked : ['ask_rice_agent'];
    }

    if (isTwilio) {
      const twiml = `<?xml version="1.0" encoding="UTF-8"?><Response><Message>${escapeXml(replyText)}</Message></Response>`;
      return new NextResponse(twiml, {
        status: 200,
        headers: { 'Content-Type': 'text/xml; charset=utf-8' },
      });
    }

    return NextResponse.json({
      messaging_product: 'whatsapp',
      status: 'replied',
      to: fromNumber,
      language,
      toolsInvoked,
      replyText,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'WhatsApp webhook error';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
