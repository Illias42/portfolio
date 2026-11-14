"use client";

import { AnimatePresence, motion } from "motion/react";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";

import { assistantMotion } from "@/shared/config";
import { ArrowIcon } from "@/shared/ui/arrow-icon";

import { assistantFlags, chatCopy, voiceCopy } from "../config/assistant";
import { MicIcon } from "./icons";

import styles from "./assistant-dock.module.css";

const loadChat = () => import("./chat-panel");
const loadVoice = () => import("./voice-overlay");

const ChatPanel = dynamic(() => loadChat().then((mod) => mod.ChatPanel), { ssr: false });
const VoiceOverlay = dynamic(() => loadVoice().then((mod) => mod.VoiceOverlay), { ssr: false });

type Surface = "chat" | "voice" | null;

export function AssistantDock() {
  const [surface, setSurface] = useState<Surface>(null);
  const [chatMounted, setChatMounted] = useState(false);
  const chatButton = useRef<HTMLButtonElement>(null);
  const voiceButton = useRef<HTMLButtonElement>(null);

  if (assistantFlags.chatDisabled && assistantFlags.voiceDisabled) return null;

  const openChat = () => {
    setChatMounted(true);
    setSurface("chat");
  };
  const close = (returnTo: React.RefObject<HTMLButtonElement | null>) => {
    setSurface(null);
    requestAnimationFrame(() => returnTo.current?.focus());
  };

  return (
    <>
      <AnimatePresence>
        {surface === null && (
          <motion.div
            className={styles.dock}
            initial={{ opacity: 0, y: assistantMotion.lift }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: assistantMotion.lift }}
            transition={{ duration: assistantMotion.fade, ease: assistantMotion.ease }}
          >
            {!assistantFlags.chatDisabled && (
              <button
                ref={chatButton}
                type="button"
                className={styles.ask}
                aria-haspopup="dialog"
                onClick={openChat}
                onPointerEnter={() => void loadChat()}
                onFocus={() => void loadChat()}
              >
                {chatCopy.launcher}
                <ArrowIcon className={styles.arrow} />
              </button>
            )}
            {!assistantFlags.voiceDisabled && (
              <button
                ref={voiceButton}
                type="button"
                className={styles.talk}
                aria-label={voiceCopy.open}
                aria-haspopup="dialog"
                onClick={() => setSurface("voice")}
                onPointerEnter={() => void loadVoice()}
                onFocus={() => void loadVoice()}
              >
                <MicIcon />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {chatMounted && <ChatPanel open={surface === "chat"} onClose={() => close(chatButton)} />}

      <AnimatePresence>
        {surface === "voice" && <VoiceOverlay onClose={() => close(voiceButton)} />}
      </AnimatePresence>
    </>
  );
}
