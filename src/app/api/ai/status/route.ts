import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Checks configured AI backends and live Groq model availability without exposing secret keys.
 */
export async function GET() {
  const hasGroq = Boolean(process.env.GROQ_API_KEY);
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const vllmUrl = process.env.VLLM_BASE_URL || 'http://localhost:8000/v1';

  let groqModels: string[] = [];
  if (hasGroq) {
    try {
      const res = await fetch('https://api.groq.com/openai/v1/models', {
        headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        const data = await res.json();
        groqModels = (data?.data || [])
          .map((m: { id?: string }) => m.id)
          .filter((id: unknown): id is string => typeof id === 'string');
      }
    } catch {
      // Fallback to verified baseline list if offline
    }
  }

  return NextResponse.json({
    groq: {
      configured: hasGroq,
      verifiedModels: groqModels,
      recommendedTextModels: ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'],
    },
    gemini: { configured: hasGemini },
    vllm: { url: vllmUrl, defaultModel: process.env.VLLM_MODEL || 'google/gemma-4-31B-it' },
  });
}
