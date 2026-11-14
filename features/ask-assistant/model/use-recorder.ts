"use client";

import { useMotionValue } from "motion/react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { assistantEndpoints, assistantLimits } from "../config/assistant";

export type RecorderState = "idle" | "starting" | "recording" | "transcribing" | "error";

export type TranscribeFailure = "disabled" | "quota" | "error" | "silent";

type StopReason = "manual" | "silence" | "no-speech" | "limit" | "cancel";

interface RecorderOptions {
  onTranscript: (text: string) => void;
  onFailure?: (reason: TranscribeFailure) => void;
  autoStop?: boolean;
}

interface Input {
  stream: MediaStream;
  context: AudioContext;
  analyser: AnalyserNode;
}

const subscribeNever = () => () => {};

function isRecordingSupported(): boolean {
  return (
    typeof navigator !== "undefined" &&
    "mediaDevices" in navigator &&
    typeof MediaRecorder !== "undefined"
  );
}

function isLive(input: Input | null): input is Input {
  return (
    input !== null &&
    input.context.state !== "closed" &&
    input.stream.getAudioTracks().some((track) => track.readyState === "live")
  );
}

function failureFor(status: number): TranscribeFailure {
  if (status === 503) return "disabled";
  if (status === 429) return "quota";
  return "error";
}

async function transcribeClip(
  blob: Blob,
): Promise<{ text: string } | { failure: TranscribeFailure }> {
  const extension = blob.type.includes("mp4") ? "mp4" : "webm";
  const form = new FormData();
  form.append("audio", blob, `clip.${extension}`);
  try {
    const response = await fetch(assistantEndpoints.transcribe, { method: "POST", body: form });
    if (!response.ok) return { failure: failureFor(response.status) };
    const data: unknown = await response.json();
    const text =
      typeof data === "object" && data !== null && "text" in data && typeof data.text === "string"
        ? data.text.trim()
        : "";
    return { text };
  } catch {
    return { failure: "error" };
  }
}

function readLevel(analyser: AnalyserNode, buffer: Float32Array<ArrayBuffer>): number {
  analyser.getFloatTimeDomainData(buffer);
  const power = buffer.reduce((sum, sample) => sum + sample * sample, 0) / buffer.length;
  return Math.min(1, Math.sqrt(power) * 6);
}

export function useRecorder({ onTranscript, onFailure, autoStop = false }: RecorderOptions) {
  const [state, setState] = useState<RecorderState>("idle");
  const level = useMotionValue(0);
  const supported = useSyncExternalStore(subscribeNever, isRecordingSupported, () => false);

  const input = useRef<Input | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const frame = useRef<number | null>(null);
  const silenceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopReason = useRef<StopReason>("manual");
  const heard = useRef(false);
  const busy = useRef(false);
  const callbacks = useRef({ onTranscript, onFailure });

  useEffect(() => {
    callbacks.current = { onTranscript, onFailure };
  }, [onTranscript, onFailure]);

  const finish = useCallback((reason: StopReason) => {
    stopReason.current = reason;
    if (recorder.current?.state === "recording") recorder.current.stop();
  }, []);

  const stopMetering = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    if (silenceTimer.current) clearTimeout(silenceTimer.current);
    frame.current = null;
    silenceTimer.current = null;
    level.set(0);
  }, [level]);

  const release = useCallback(() => {
    input.current?.stream.getTracks().forEach((track) => track.stop());
    void input.current?.context.close().catch(() => undefined);
    input.current = null;
  }, []);

  const acquire = useCallback(async (): Promise<Input> => {
    if (isLive(input.current)) return input.current;
    release();
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: false,
        autoGainControl: true,
        channelCount: 1,
      },
    });
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    context.createMediaStreamSource(stream).connect(analyser);
    input.current = { stream, context, analyser };
    return input.current;
  }, [release]);

  const meter = useCallback(
    (analyser: AnalyserNode) => {
      const buffer = new Float32Array(analyser.fftSize);
      const startedAt = performance.now();
      let noiseFloor = 0;

      const tick = () => {
        const current = readLevel(analyser, buffer);
        const elapsed = performance.now() - startedAt;
        level.set(current);

        if (elapsed < assistantLimits.calibrateMs) noiseFloor = Math.max(noiseFloor, current);
        const threshold = Math.max(assistantLimits.silenceLevel, noiseFloor * 1.6 + 0.02);
        const speaking = current > threshold && elapsed >= assistantLimits.calibrateMs;
        if (speaking) heard.current = true;

        if (elapsed > assistantLimits.maxRecordingMs) return finish("limit");
        if (autoStop && !heard.current && elapsed > assistantLimits.noSpeechMs) {
          return finish("no-speech");
        }
        if (autoStop && heard.current && !speaking) {
          silenceTimer.current ??= setTimeout(() => finish("silence"), assistantLimits.silenceMs);
        } else if (speaking && silenceTimer.current) {
          clearTimeout(silenceTimer.current);
          silenceTimer.current = null;
        }
        frame.current = requestAnimationFrame(tick);
        return undefined;
      };
      frame.current = requestAnimationFrame(tick);
    },
    [autoStop, finish, level],
  );

  const handleStop = useCallback(
    async (mimeType: string) => {
      stopMetering();
      const blob = new Blob(chunks.current, { type: mimeType || "audio/webm" });
      chunks.current = [];
      const reason = stopReason.current;
      if (reason === "cancel") return;
      if (reason === "no-speech" || (!heard.current && reason !== "manual") || blob.size === 0) {
        busy.current = false;
        setState("idle");
        if (reason !== "manual") callbacks.current.onFailure?.("silent");
        return;
      }
      setState("transcribing");
      const result = await transcribeClip(blob);
      busy.current = false;
      if ("failure" in result) {
        setState(result.failure === "error" ? "error" : "idle");
        callbacks.current.onFailure?.(result.failure);
        return;
      }
      setState("idle");
      if (result.text) callbacks.current.onTranscript(result.text);
      else callbacks.current.onFailure?.("silent");
    },
    [stopMetering],
  );

  const start = useCallback(async () => {
    if (!supported || busy.current) return;
    busy.current = true;
    setState("starting");
    try {
      const { stream, context, analyser } = await acquire();
      if (context.state === "suspended") await context.resume();
      if (!busy.current) return;
      const media = new MediaRecorder(stream, {
        audioBitsPerSecond: assistantLimits.recordingBitrate,
      });
      chunks.current = [];
      heard.current = false;
      stopReason.current = "manual";
      media.addEventListener("dataavailable", (event) => {
        if (event.data.size > 0) chunks.current = [...chunks.current, event.data];
      });
      media.addEventListener("stop", () => void handleStop(media.mimeType), { once: true });
      recorder.current = media;
      media.start(250);
      setState("recording");
      meter(analyser);
    } catch {
      busy.current = false;
      release();
      setState("error");
      callbacks.current.onFailure?.("error");
    }
  }, [acquire, handleStop, meter, release, supported]);

  const stop = useCallback(() => finish("manual"), [finish]);

  const cancel = useCallback(() => {
    busy.current = false;
    stopReason.current = "cancel";
    heard.current = false;
    if (recorder.current?.state === "recording") recorder.current.stop();
    recorder.current = null;
    chunks.current = [];
    stopMetering();
    release();
    setState("idle");
  }, [release, stopMetering]);

  useEffect(() => cancel, [cancel]);

  return { state, level, supported, start, stop, cancel };
}
