"use client";

import { useEffect, useRef, useState } from "react";

import { ArrowIcon } from "@/shared/ui/arrow-icon";

import { assistantFlags, assistantLimits, chatCopy, voiceCopy } from "../config/assistant";
import { useRecorder } from "../model/use-recorder";
import { MicIcon, StopIcon } from "./icons";

import styles from "./chat.module.css";

interface ChatComposerProps {
  busy: boolean;
  open: boolean;
  onAsk: (text: string, viaVoice?: boolean) => void;
}

export function ChatComposer({ busy, open, onAsk }: ChatComposerProps) {
  const [input, setInput] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const recorder = useRecorder({ autoStop: true, onTranscript: (text) => onAsk(text, true) });

  useEffect(() => {
    if (open) field.current?.focus();
    else recorder.cancel();
  }, [open, recorder]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (busy || !input.trim()) return field.current?.focus();
    onAsk(input);
    setInput("");
  };

  const recording = recorder.state === "recording";
  const transcribing = recorder.state === "transcribing";
  const showMic = recorder.supported && !assistantFlags.voiceDisabled;

  return (
    <footer className={styles.footer}>
      <form className={styles.composer} onSubmit={submit}>
        <input
          ref={field}
          className={styles.input}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={transcribing ? voiceCopy.states.transcribing : chatCopy.placeholder}
          aria-label={chatCopy.placeholder}
          maxLength={assistantLimits.maxMessageChars}
          enterKeyHint="send"
          autoComplete="off"
        />
        {showMic && (
          <button
            type="button"
            className={styles.mic}
            data-state={recorder.state}
            onClick={() => (recording ? recorder.stop() : void recorder.start())}
            disabled={busy || transcribing}
            aria-label={recording ? voiceCopy.micStop : voiceCopy.micStart}
            aria-pressed={recording}
          >
            {recording ? <StopIcon /> : <MicIcon />}
          </button>
        )}
        <button type="submit" className={styles.send} disabled={busy || !input.trim()}>
          {chatCopy.send}
          <ArrowIcon direction="right" className={styles.sendArrow} />
        </button>
      </form>
      <p className={styles.disclosure}>{chatCopy.disclosure}</p>
    </footer>
  );
}
