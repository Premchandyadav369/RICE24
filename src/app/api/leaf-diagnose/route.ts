import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { imageBase64, crop = 'Tomato', symptomKey = 'tomato-spots' } = await req.json();

    const vllmUrl = process.env.VLLM_BASE_URL || 'http://localhost:8000/v1';
    const vllmModel = process.env.VLLM_MODEL || 'google/gemma-4-31B-it';

    if (imageBase64) {
      try {
        const res = await fetch(`${vllmUrl}/chat/completions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: vllmModel,
            temperature: 0.2,
            max_tokens: 350,
            messages: [
              {
                role: 'user',
                content: [
                  {
                    type: 'text',
                    text: `You are an Indian agricultural pathologist using s4ag IPM rules. Analyze this ${crop} leaf image and reply ONLY as valid JSON with keys: pathogen, biological, organic, threshold.`,
                  },
                  {
                    type: 'image_url',
                    image_url: { url: imageBase64 },
                  },
                ],
              },
            ],
          }),
          signal: AbortSignal.timeout(12000),
        });

        if (res.ok) {
          const data = await res.json();
          const raw = data?.choices?.[0]?.message?.content || '';
          const jsonMatch = raw.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            if (parsed.pathogen) {
              return NextResponse.json({
                status: 'live-vllm',
                model: vllmModel,
                diagnosis: parsed,
              });
            }
          }
        }
      } catch {
        // Fall through to Groq / s4ag IPM baseline
      }
    }

    // Groq LPU Pathology Reasoning when GROQ_API_KEY is available
    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey) {
      for (const model of ['qwen/qwen3.8-27b', 'openai/gpt-oss-120b']) {
        try {
          const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${groqKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model,
              temperature: 0.2,
              max_tokens: 350,
              response_format: { type: 'json_object' },
              messages: [
                {
                  role: 'user',
                  content: `You are an Indian agricultural pathologist using s4ag IPM & CIBRC rules. Given crop="${crop}" and observed symptom "${symptomKey}", reply ONLY as valid JSON with keys: pathogen, biological, organic, threshold.`,
                },
              ],
            }),
            signal: AbortSignal.timeout(8000),
          });
          if (res.ok) {
            const data = await res.json();
            const raw = data?.choices?.[0]?.message?.content || '';
            const parsed = JSON.parse(raw);
            if (parsed?.pathogen && parsed?.biological) {
              return NextResponse.json({
                status: 'live-groq',
                model: data?.model || model,
                diagnosis: parsed,
              });
            }
          }
        } catch {
          // Try fallback model or static s4ag baseline
        }
      }
    }

    const fallbackMap: Record<string, any> = {
      'tomato-spots': {
        pathogen: 'Alternaria solani (Early Blight)',
        biological: 'Foliar spray Bacillus subtilis or Trichoderma viride (5 g/L) at 10-day intervals.',
        organic: 'Copper oxychloride (2.5 g/L) or Neem oil 1500 ppm (3 ml/L) on lower canopy.',
        threshold: 'Escalate to Azoxystrobin (1 ml/L) only if >15% lower foliage is necrotic.',
      },
      'paddy-blast': {
        pathogen: 'Magnaporthe oryzae (Leaf Blast)',
        biological: 'Pseudomonas fluorescens (10 g/L) foliar + root-zone application.',
        organic: 'Rice hull silica ash + Panchagavya 3% to strengthen leaf epidermis.',
        threshold: 'Tricyclazole 75% WP (0.6 g/L) if lesions approach panicle neck.',
      },
      'chilli-curl': {
        pathogen: 'Scirtothrips dorsalis / Mite Complex',
        biological: 'Release Amblyseius swirskii mites or spray Lecanicillium lecanii (5 g/L).',
        organic: 'Neem Seed Kernel Extract (NSKE 5%) alternating with Pongamia oil.',
        threshold: 'Spinosad 45% SC (0.3 ml/L) if >2 thrips per terminal shoot.',
      },
    };

    return NextResponse.json({
      status: 's4ag-baseline',
      model: 's4ag IPM Protocol Engine',
      diagnosis: fallbackMap[symptomKey] ?? fallbackMap['tomato-spots'],
    });
  } catch {
    return NextResponse.json({ error: 'Invalid image payload' }, { status: 400 });
  }
}
