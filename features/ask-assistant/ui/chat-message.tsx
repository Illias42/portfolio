"use client";

import { motion } from "motion/react";
import { memo } from "react";
import Markdown, { type Components } from "react-markdown";

import { assistantMotion } from "@/shared/config";
import { ArrowIcon } from "@/shared/ui/arrow-icon";

import type { AssistantMessage } from "../api/tools";
import { chatCopy } from "../config/assistant";

import styles from "./chat.module.css";

type Part = AssistantMessage["parts"][number];

const appear = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: assistantMotion.fade, ease: assistantMotion.ease },
};

export function messageText(message: AssistantMessage): string {
  return message.parts
    .flatMap((part) => (part.type === "text" ? [part.text] : []))
    .join(" ")
    .trim();
}

const markdown: Components = {
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
};

interface Action {
  id: string;
  href: string;
  label: string;
  download?: boolean;
}

function actionFor(part: Part): Action | null {
  if (part.type === "tool-downloadCV" && part.state === "output-available") {
    return {
      id: part.toolCallId,
      href: part.output.url,
      label: chatCopy.downloadCv,
      download: true,
    };
  }
  if (part.type === "tool-getContact" && part.state === "output-available") {
    const { email } = part.output;
    return { id: part.toolCallId, href: `mailto:${email}`, label: email };
  }
  if (part.type === "tool-getCaseStudy" && part.state === "output-available") {
    const { url } = part.output;
    return url ? { id: part.toolCallId, href: url, label: chatCopy.openCase } : null;
  }
  return null;
}

function ActionLink({ href, label, download }: Omit<Action, "id">) {
  const external = !download && !href.startsWith("mailto:");
  return (
    <a
      className={styles.action}
      href={href}
      {...(download && { download: "" })}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {label}
      <ArrowIcon direction={download ? "down" : "up-right"} className={styles.actionArrow} />
    </a>
  );
}

function isPendingTool(part: Part): boolean {
  return (
    part.type.startsWith("tool-") &&
    "state" in part &&
    (part.state === "input-streaming" || part.state === "input-available")
  );
}

export function ChatQuestion({ message, index }: { message: AssistantMessage; index: number }) {
  return (
    <motion.li className={styles.question} {...appear}>
      <span className={styles.number}>
        <span className={styles.srOnly}>{chatCopy.question} </span>
        {String(index).padStart(2, "0")}
      </span>
      <p className={styles.questionText}>{messageText(message)}</p>
    </motion.li>
  );
}

interface ChatAnswerProps {
  message: AssistantMessage;
  streaming: boolean;
}

export const ChatAnswer = memo(function ChatAnswer({ message, streaming }: ChatAnswerProps) {
  const text = messageText(message);
  const actions = message.parts.flatMap((part) => {
    const action = actionFor(part);
    return action ? [action] : [];
  });
  const looking = streaming && !text && message.parts.some(isPendingTool);

  return (
    <motion.li className={styles.answer} {...appear}>
      <span className={styles.srOnly}>{chatCopy.answer}: </span>
      {looking && <p className={styles.pendingText}>{chatCopy.lookingUp}</p>}
      {text && (
        <div className={styles.markdown}>
          <Markdown components={markdown}>{text}</Markdown>
        </div>
      )}
      {actions.length > 0 && (
        <div className={styles.actions}>
          {actions.map(({ id, ...action }) => (
            <ActionLink key={id} {...action} />
          ))}
        </div>
      )}
    </motion.li>
  );
});
