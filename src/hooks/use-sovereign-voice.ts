'use client';

import { useCallback, useRef, useState } from 'react';
import type { AppLang } from '@/lib/i18n';

export interface SovereignVoiceResult {
  transcript: string;
  asrModel: string;
  answer: string;
  llmModel: string;
  latencyMs: number;
}

/**
 * Captures rural farmer voice audio -> transcribes via /api/ai/transcribe (Whisper / AP Qwen3-ASR 1.7B)
 * -> queries AP Sovereign Sarvam-30B / Gemma-4 31B -> speaks reply aloud (AP TTS with Web Speech fallback).
 */
export function useSovereignVoice() {
  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<SovereignVoiceResult | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const speakText = useCallback(async (text: string, lang: AppLang) => {
    const clean = text.replace(/[#*`_]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 320);
    if (!clean || typeof window === 'undefined') return;

    try {
      const ttsRes = await fetch('/api/ap-living-labs/inference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'tts',
          model: 'sarvam-30b',
          prompt: clean,
          lang,
        }),
      });
      if (ttsRes.ok) {
        const ct = ttsRes.headers.get('content-type') || '';
        if (ct.includes('audio')) {
          const blob = await ttsRes.blob();
          const audioUrl = URL.createObjectURL(blob);
          const audio = new Audio(audioUrl);
          audio.onended = () => URL.revokeObjectURL(audioUrl);
          await audio.play();
          return;
        }
      }
    } catch {
      // Seamless fallback to Web Speech API
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang =
        lang === 'te'
          ? 'te-IN'
          : lang === 'hi'
          ? 'hi-IN'
          : lang === 'ta'
          ? 'ta-IN'
          : lang === 'kn'
          ? 'kn-IN'
          : 'en-IN';
      utter.rate = 0.96;
      window.speechSynthesis.speak(utter);
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  }, []);

  const startVoiceQuery = useCallback(
    async (opts: {
      lang: AppLang;
      plotContext: string;
      onResult?: (res: SovereignVoiceResult) => void;
    }) => {
      setError(null);

      if (recording) {
        stopRecording();
        return;
      }

      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setError('Microphone capture is unavailable in this browser context.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        chunksRef.current = [];
        const recorder = new MediaRecorder(stream);
        recorderRef.current = recorder;

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
        };

        recorder.onstop = async () => {
          setRecording(false);
          streamRef.current?.getTracks().forEach((t) => t.stop());
          streamRef.current = null;

          const audioBlob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
          if (audioBlob.size < 250) {
            setError('Recording too short — hold & speak for 2+ seconds.');
            return;
          }

          setProcessing(true);
          const t0 = performance.now();
          try {
            const fd = new FormData();
            fd.append('audio', audioBlob, 'voice-query.webm');
            fd.append('lang', opts.lang);

            const asrRes = await fetch('/api/ai/transcribe', { method: 'POST', body: fd });
            const asrJson = await asrRes.json();
            const transcript = String(asrJson?.text || '').trim();
            if (!asrRes.ok || !transcript) {
              setError(asrJson?.error || 'Could not transcribe voice recording.');
              return;
            }

            const preferredModel = opts.lang === 'en' ? 'google/gemma-4-31B-it' : 'sarvam-30b';
            const langName =
              opts.lang === 'te'
                ? 'Telugu'
                : opts.lang === 'hi'
                ? 'Hindi'
                : opts.lang === 'ta'
                ? 'Tamil'
                : opts.lang === 'kn'
                ? 'Kannada'
                : 'English';

            const infRes = await fetch('/api/ap-living-labs/inference', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                model: preferredModel,
                systemPrompt: `You are RICE Sovereign Field Agronomist. Reply concisely in ${langName} with 2–3 direct actionable bullet points grounded in plot context.`,
                prompt: `Plot Telemetry: ${opts.plotContext}\n\nFarmer Voice Question: "${transcript}"`,
              }),
            });
            const infJson = await infRes.json();
            const answer = String(infJson?.answer || '').trim();

            if (!infRes.ok || !answer) {
              setError(infJson?.error || 'Sovereign AI answer unavailable right now.');
              return;
            }

            const result: SovereignVoiceResult = {
              transcript,
              asrModel: String(asrJson.model || 'Qwen/Qwen3-ASR-1.7B'),
              answer,
              llmModel: String(infJson.model || preferredModel),
              latencyMs: Math.round(performance.now() - t0),
            };
            setLastResult(result);
            opts.onResult?.(result);
            void speakText(answer, opts.lang);
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Voice processing failed');
          } finally {
            setProcessing(false);
          }
        };

        setRecording(true);
        recorder.start();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Microphone permission denied');
        setRecording(false);
      }
    },
    [recording, stopRecording, speakText]
  );

  return {
    recording,
    processing,
    error,
    lastResult,
    startVoiceQuery,
    stopRecording,
    clearVoiceResult: () => setLastResult(null),
  };
}
