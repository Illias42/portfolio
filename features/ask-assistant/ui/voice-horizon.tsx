"use client";

import { motion, useTransform, type MotionValue } from "motion/react";

import { assistantMotion } from "@/shared/config";

import type { VoiceState } from "../model/use-voice-chat";

import styles from "./voice.module.css";

const TICKS = 61;
const REST = 0.04;

const envelope = Array.from({ length: TICKS }, (_, i) => {
  const offset = (i - (TICKS - 1) / 2) / (TICKS * 0.22);
  return Math.exp(-offset * offset);
});
const texture = envelope.map((_, i) => 0.55 + 0.45 * Math.abs(Math.sin(i * 2.3)));

interface TickProps {
  index: number;
  state: VoiceState;
  level: MotionValue<number>;
}

function Tick({ index, state, level }: TickProps) {
  const reach = (envelope[index] ?? 0) * (texture[index] ?? 1);
  const live = useTransform(level, [0, 1], [REST, REST + reach * 1.6]);

  if (state === "recording") {
    return <motion.span className={styles.tick} style={{ scaleY: live }} />;
  }
  const speaking = state === "speaking";
  const thinking = state === "thinking" || state === "transcribing";
  if (!speaking && !thinking) {
    return <motion.span className={styles.tick} animate={{ scaleY: REST }} />;
  }
  const peak = REST + reach * (speaking ? 0.9 : 0.25);
  return (
    <motion.span
      className={styles.tick}
      animate={{ scaleY: [REST, peak, REST] }}
      transition={{
        duration: speaking ? assistantMotion.wave.speaking : assistantMotion.wave.thinking,
        repeat: Infinity,
        ease: "easeInOut",
        delay: index * assistantMotion.wave.stagger,
      }}
    />
  );
}

export function VoiceHorizon({ state, level }: { state: VoiceState; level: MotionValue<number> }) {
  const blocked = state === "error" || state === "quota" || state === "disabled";
  const risen = state === "speaking" || state === "recording";

  return (
    <div className={styles.horizonScene} data-blocked={blocked || undefined} aria-hidden="true">
      <div className={styles.sunClip}>
        <motion.span
          className={styles.sun}
          initial={{ y: "62%" }}
          animate={{ y: risen ? "34%" : "50%" }}
          transition={{ duration: assistantMotion.sunRise, ease: assistantMotion.ease }}
        />
      </div>
      <span className={styles.horizonLine} />
      <div className={styles.ticks}>
        {envelope.map((_, i) => (
          // oxlint-disable-next-line react/no-array-index-key
          <Tick key={i} index={i} state={state} level={level} />
        ))}
      </div>
      <div className={styles.reflection}>
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
