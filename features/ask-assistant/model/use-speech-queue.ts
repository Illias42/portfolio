"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { assistantEndpoints } from "../config/assistant";

export type SpeechEngine = "browser" | "elevenlabs";

const SENTENCE = /[^.!?…]+[.!?…]+["')\]]*\s*/g;

function splitSentences(text: string): { complete: string[]; remaining: string } {
  const complete: string[] = [];
  let lastIndex = 0;
  for (const match of text.matchAll(SENTENCE)) {
    const sentence = match[0].trim();
    if (sentence) complete.push(sentence);
    lastIndex = match.index + match[0].length;
  }
  return { complete, remaining: text.slice(lastIndex) };
}

function speakable(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`#>]+/g, "")
    .replace(/^\s*[-•]\s+/gm, "")
    .trim();
}

function speakWithBrowser(text: string, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (!("speechSynthesis" in window) || signal.aborted) return resolve();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.04;
    utterance.addEventListener("end", () => resolve());
    utterance.addEventListener("error", () => resolve());
    signal.addEventListener("abort", () => resolve(), { once: true });
    window.speechSynthesis.speak(utterance);
  });
}

async function speakWithElevenLabs(
  text: string,
  signal: AbortSignal,
  setAudio: (audio: HTMLAudioElement | null) => void,
): Promise<void> {
  const response = await fetch(assistantEndpoints.speech, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
    signal,
  });
  if (!response.ok) throw new Error(`Speech request failed: ${response.status}`);
  const url = URL.createObjectURL(await response.blob());
  const audio = new Audio(url);
  setAudio(audio);
  try {
    await new Promise<void>((resolve, reject) => {
      audio.addEventListener("ended", () => resolve());
      audio.addEventListener("error", () => reject(new Error("Audio playback failed")));
      signal.addEventListener("abort", () => resolve(), { once: true });
      audio.play().catch(reject);
    });
  } finally {
    audio.pause();
    URL.revokeObjectURL(url);
    setAudio(null);
  }
}

async function playQueue(
  next: () => string | undefined,
  speakOne: (text: string) => Promise<void>,
  signal: AbortSignal,
): Promise<void> {
  const text = next();
  if (text === undefined || signal.aborted) return;
  await speakOne(text);
  return playQueue(next, speakOne, signal);
}

interface SpeechQueueOptions {
  engine: SpeechEngine;
  onIdle?: () => void;
}

export function useSpeechQueue({ engine, onIdle }: SpeechQueueOptions) {
  const [speaking, setSpeaking] = useState(false);
  const queue = useRef<string[]>([]);
  const buffer = useRef("");
  const draining = useRef(false);
  const abort = useRef<AbortController | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const engineRef = useRef(engine);
  const onIdleRef = useRef(onIdle);

  useEffect(() => {
    engineRef.current = engine;
    onIdleRef.current = onIdle;
  }, [engine, onIdle]);

  const speakOne = useCallback(async (text: string, signal: AbortSignal) => {
    if (engineRef.current === "elevenlabs") {
      try {
        await speakWithElevenLabs(text, signal, (element) => {
          audio.current = element;
        });
        return;
      } catch {
        if (signal.aborted) return;
      }
    }
    await speakWithBrowser(text, signal);
  }, []);

  const drain = useCallback(async () => {
    if (draining.current) return;
    draining.current = true;
    setSpeaking(true);
    const controller = new AbortController();
    abort.current = controller;
    const next = () => {
      const [text, ...rest] = queue.current;
      queue.current = rest;
      return text;
    };
    await playQueue(next, (text) => speakOne(text, controller.signal), controller.signal);
    draining.current = false;
    if (controller.signal.aborted) return;
    setSpeaking(false);
    onIdleRef.current?.();
  }, [speakOne]);

  const enqueue = useCallback(
    (text: string) => {
      const clean = speakable(text);
      if (!clean) return;
      queue.current = [...queue.current, clean];
      void drain();
    },
    [drain],
  );

  const feed = useCallback(
    (chunk: string) => {
      const { complete, remaining } = splitSentences(buffer.current + chunk);
      buffer.current = remaining;
      complete.forEach(enqueue);
    },
    [enqueue],
  );

  const flush = useCallback(() => {
    const rest = buffer.current;
    buffer.current = "";
    enqueue(rest);
  }, [enqueue]);

  const speak = useCallback(
    (text: string) => {
      const { complete, remaining } = splitSentences(text);
      [...complete, remaining].forEach(enqueue);
    },
    [enqueue],
  );

  const stop = useCallback(() => {
    abort.current?.abort();
    abort.current = null;
    audio.current?.pause();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    queue.current = [];
    buffer.current = "";
    draining.current = false;
    setSpeaking(false);
  }, []);

  useEffect(() => stop, [stop]);

  return { speaking, speak, feed, flush, stop };
}
