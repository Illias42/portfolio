"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";

import { assistantMotion, siteConfig } from "@/shared/config";
import { ArrowIcon } from "@/shared/ui/arrow-icon";

import { assistantFlags, voiceCopy } from "../config/assistant";
import type { SpeechEngine } from "../model/use-speech-queue";
import { useVoiceChat } from "../model/use-voice-chat";
import { CloseIcon, MicIcon, StopIcon } from "./icons";
import { VoiceHorizon } from "./voice-horizon";

import styles from "./voice.module.css";

const engines: readonly SpeechEngine[] = ["elevenlabs", "browser"];
const email = siteConfig.email.replace("mailto:", "");
const fade = { duration: assistantMotion.fade, ease: assistantMotion.ease };

export function VoiceOverlay({ onClose }: { onClose: () => void }) {
  const [engine, setEngine] = useState<SpeechEngine>(
    assistantFlags.elevenLabsDisabled ? "browser" : "elevenlabs",
  );
  const voice = useVoiceChat({ engine });
  const { reset } = voice;
  const blocked = voice.state === "quota" || voice.state === "disabled" || !voice.supported;
  const label = voice.supported ? voiceCopy.states[voice.state] : voiceCopy.unsupported;
  const recording = voice.state === "recording";
  const waiting =
    voice.state === "starting" || voice.state === "transcribing" || voice.state === "thinking";

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      reset();
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, reset]);

  const close = () => {
    reset();
    onClose();
  };

  return (
    <motion.dialog
      open
      className={styles.overlay}
      aria-label={voiceCopy.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: assistantMotion.panel, ease: assistantMotion.ease }}
    >
      <header className={styles.header}>
        <h2 className={styles.label}>{voiceCopy.title}</h2>
        <span className={styles.headerRule} aria-hidden="true" />
        <button type="button" className={styles.close} onClick={close} aria-label={voiceCopy.close}>
          <CloseIcon />
        </button>
      </header>

      <motion.div
        className={styles.stage}
        initial={{ opacity: 0, y: assistantMotion.lift }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: assistantMotion.panel, ease: assistantMotion.ease }}
      >
        <VoiceHorizon state={voice.state} level={voice.level} />

        <div className={styles.copy} aria-live="polite">
          {voice.transcript && (
            <div className={styles.exchange}>
              <p className={styles.caption}>{voiceCopy.you}</p>
              <p className={styles.transcript}>{voice.transcript}</p>
              {voice.reply && <p className={styles.reply}>{voice.reply}</p>}
            </div>
          )}
        </div>

        {blocked ? (
          <div className={styles.blocked}>
            <p className={styles.caption}>{label}</p>
            <a className={styles.mail} href={siteConfig.email}>
              {email}
              <ArrowIcon className={styles.mailArrow} />
            </a>
          </div>
        ) : (
          <button
            type="button"
            className={styles.control}
            data-state={voice.state}
            onClick={voice.toggle}
            aria-label={recording ? voiceCopy.micStop : voiceCopy.micStart}
            aria-pressed={recording}
            aria-busy={waiting}
          >
            <motion.span
              className={styles.controlCircle}
              animate={{ opacity: waiting ? [1, 0.45, 1] : 1 }}
              transition={
                waiting ? { duration: assistantMotion.wave.thinking, repeat: Infinity } : fade
              }
            >
              {recording ? <StopIcon /> : <MicIcon />}
            </motion.span>
            <motion.span
              key={label}
              className={styles.controlLabel}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={fade}
            >
              {label}
            </motion.span>
          </button>
        )}
      </motion.div>

      {!assistantFlags.elevenLabsDisabled && voice.supported && (
        <fieldset className={styles.engines}>
          <legend className={styles.srOnly}>{voiceCopy.engine}</legend>
          <div className={styles.engineRow}>
            <span className={styles.engineCaption} aria-hidden="true">
              {voiceCopy.engine}
            </span>
            {engines.map((option, i) => (
              <span key={option} className={styles.engineItem}>
                {i > 0 && (
                  <span className={styles.slash} aria-hidden="true">
                    /
                  </span>
                )}
                <label className={styles.engine}>
                  <input
                    type="radio"
                    name="answer-voice"
                    className={styles.srOnly}
                    checked={engine === option}
                    onChange={() => setEngine(option)}
                  />
                  {voiceCopy.engines[option].label}
                </label>
              </span>
            ))}
          </div>
          <p className={styles.engineHint}>{voiceCopy.engines[engine].hint}</p>
        </fieldset>
      )}
    </motion.dialog>
  );
}
