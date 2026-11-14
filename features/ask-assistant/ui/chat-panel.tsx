"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { assistantMotion } from "@/shared/config";

import type { AssistantMessage } from "../api/tools";
import { assistantEndpoints, assistantFlags, chatCopy } from "../config/assistant";
import { useSpeechQueue } from "../model/use-speech-queue";
import { ChatComposer } from "./chat-composer";
import { ChatAnswer, ChatQuestion, messageText } from "./chat-message";
import { ChatWelcome } from "./chat-welcome";
import { CloseIcon } from "./icons";

import styles from "./chat.module.css";

interface ChatPanelProps {
  open: boolean;
  onClose: () => void;
}

const panelVariants = {
  shown: { opacity: 1, y: 0, scale: 1, visibility: "visible" as const },
  hidden: {
    opacity: 0,
    y: assistantMotion.lift,
    scale: assistantMotion.panelScale,
    transitionEnd: { visibility: "hidden" as const },
  },
};

function Pending() {
  return (
    <div className={styles.pending}>
      <span>{chatCopy.lookingUp}</span>
      <span className={styles.progress} aria-hidden="true">
        <motion.span
          className={styles.progressBar}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: [0, 1, 1], opacity: [1, 1, 0] }}
          transition={{ duration: assistantMotion.progress, repeat: Infinity, ease: "easeInOut" }}
        />
      </span>
    </div>
  );
}

export function ChatPanel({ open, onClose }: ChatPanelProps) {
  const [transport] = useState(() => new DefaultChatTransport({ api: assistantEndpoints.chat }));
  const { messages, sendMessage, status, error, clearError } = useChat<AssistantMessage>({
    transport,
  });
  const speech = useSpeechQueue({
    engine: assistantFlags.elevenLabsDisabled ? "browser" : "elevenlabs",
  });
  const scroller = useRef<HTMLDivElement>(null);
  const speakReply = useRef(false);
  const spoken = useRef(0);

  const busy = status === "submitted" || status === "streaming";
  const last = messages.at(-1);

  const ask = (text: string, viaVoice = false) => {
    const question = text.trim();
    if (!question || busy) return;
    speech.stop();
    clearError();
    speakReply.current = viaVoice;
    spoken.current = 0;
    void sendMessage({ text: question });
  };

  useEffect(() => {
    const node = scroller.current;
    if (!node) return undefined;
    const observer = new MutationObserver(() => {
      node.scrollTop = node.scrollHeight;
    });
    observer.observe(node, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!speakReply.current || last?.role !== "assistant") return;
    const text = messageText(last);
    if (text.length > spoken.current) {
      speech.feed(text.slice(spoken.current));
      spoken.current = text.length;
    }
    if (status === "ready") {
      speech.flush();
      speakReply.current = false;
    }
  }, [last, status, speech]);

  useEffect(() => {
    if (!open) {
      speech.stop();
      return undefined;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, speech]);

  const errorText = error?.message.includes("rate_limit") ? chatCopy.rateLimited : chatCopy.error;
  const questionNumbers = new Map(
    messages.filter((message) => message.role === "user").map((message, i) => [message.id, i + 1]),
  );

  return (
    <motion.dialog
      open
      className={styles.panel}
      aria-label={chatCopy.title}
      inert={!open}
      initial="hidden"
      animate={open ? "shown" : "hidden"}
      variants={panelVariants}
      transition={{ duration: assistantMotion.panel, ease: assistantMotion.ease }}
    >
      <header className={styles.header}>
        <h2 className={styles.label}>{chatCopy.eyebrow}</h2>
        <span className={styles.headerRule} aria-hidden="true" />
        <button
          type="button"
          className={styles.close}
          onClick={onClose}
          aria-label={chatCopy.close}
        >
          <CloseIcon />
        </button>
      </header>

      <div ref={scroller} className={styles.scroll} aria-live="polite" aria-busy={busy}>
        {messages.length === 0 ? (
          <ChatWelcome onAsk={ask} />
        ) : (
          <ol className={styles.log}>
            {messages.map((message) =>
              message.role === "user" ? (
                <ChatQuestion
                  key={message.id}
                  message={message}
                  index={questionNumbers.get(message.id) ?? 0}
                />
              ) : (
                <ChatAnswer
                  key={message.id}
                  message={message}
                  streaming={busy && message.id === last?.id}
                />
              ),
            )}
          </ol>
        )}
        {busy && last?.role === "user" && <Pending />}
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            className={styles.error}
            role="alert"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: assistantMotion.fade }}
          >
            <span>{errorText}</span>
            <button type="button" className={styles.dismiss} onClick={clearError}>
              {chatCopy.dismiss}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <ChatComposer busy={busy} open={open} onAsk={ask} />
    </motion.dialog>
  );
}
