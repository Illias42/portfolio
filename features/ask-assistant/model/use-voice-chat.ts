"use client";

import { useCallback, useRef, useState } from "react";

import { assistantEndpoints, assistantFlags } from "../config/assistant";
import { useRecorder, type TranscribeFailure } from "./use-recorder";
import { useSpeechQueue, type SpeechEngine } from "./use-speech-queue";

export type VoiceState =
  | "idle"
  | "starting"
  | "unheard"
  | "recording"
  | "transcribing"
  | "thinking"
  | "speaking"
  | "error"
  | "quota"
  | "disabled";

const HISTORY_TURNS = 12;

interface Turn {
  role: "user" | "assistant";
  content: string;
}

type Outcome = { text: string } | { blocked: "quota" | "disabled" } | { failed: true };

async function requestReply(history: readonly Turn[], signal: AbortSignal): Promise<Outcome> {
  const response = await fetch(assistantEndpoints.voiceChat, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: history }),
    signal,
  });
  if (response.status === 503) return { blocked: "disabled" };
  if (response.status === 429) return { blocked: "quota" };
  if (!response.ok) return { failed: true };
  const data: unknown = await response.json();
  const text =
    typeof data === "object" && data !== null && "text" in data && typeof data.text === "string"
      ? data.text
      : "";
  return text ? { text } : { failed: true };
}

function failureState(reason: TranscribeFailure): VoiceState {
  return reason === "silent" ? "unheard" : reason;
}

export function useVoiceChat({ engine }: { engine: SpeechEngine }) {
  const [phase, setPhase] = useState<VoiceState>(
    assistantFlags.voiceLlmDisabled ? "disabled" : "idle",
  );
  const [transcript, setTranscript] = useState("");
  const [reply, setReply] = useState("");
  const history = useRef<Turn[]>([]);
  const abort = useRef<AbortController | null>(null);

  const speech = useSpeechQueue({ engine, onIdle: () => setPhase("idle") });

  const respond = useCallback(
    async (text: string) => {
      setTranscript(text);
      setReply("");
      setPhase("thinking");
      const controller = new AbortController();
      abort.current = controller;
      const pending: Turn[] = [...history.current, { role: "user", content: text }];
      try {
        const outcome = await requestReply(pending, controller.signal);
        if ("blocked" in outcome) return setPhase(outcome.blocked);
        if ("failed" in outcome) return setPhase("error");
        const answer: Turn = { role: "assistant", content: outcome.text };
        history.current = [...pending, answer].slice(-HISTORY_TURNS);
        setReply(outcome.text);
        setPhase("speaking");
        speech.speak(outcome.text);
      } catch {
        if (!controller.signal.aborted) setPhase("error");
      }
    },
    [speech],
  );

  const recorder = useRecorder({
    autoStop: true,
    onTranscript: (text) => void respond(text),
    onFailure: (reason) => setPhase(failureState(reason)),
  });

  const state: VoiceState =
    recorder.state === "starting" ||
    recorder.state === "recording" ||
    recorder.state === "transcribing"
      ? recorder.state
      : phase;

  const toggle = useCallback(() => {
    if (state === "recording") return recorder.stop();
    if (state === "starting" || state === "transcribing") return;
    if (state === "quota" || state === "disabled") return;
    abort.current?.abort();
    speech.stop();
    setTranscript("");
    setReply("");
    setPhase("idle");
    void recorder.start();
  }, [recorder, speech, state]);

  const reset = useCallback(() => {
    abort.current?.abort();
    recorder.cancel();
    speech.stop();
    history.current = [];
    setTranscript("");
    setReply("");
    setPhase((current) => (current === "disabled" || current === "quota" ? current : "idle"));
  }, [recorder, speech]);

  return {
    state,
    transcript,
    reply,
    level: recorder.level,
    supported: recorder.supported,
    toggle,
    reset,
  };
}
