import { ArrowIcon } from "@/shared/ui/arrow-icon";

import { chatCopy } from "../config/assistant";

import styles from "./chat.module.css";

export function ChatWelcome({ onAsk }: { onAsk: (text: string) => void }) {
  const [first, second] = chatCopy.welcome;
  return (
    <div className={styles.welcome}>
      <p className={styles.statement}>
        {first} <span className={styles.soft}>{second}</span>
      </p>
      <p className={styles.welcomeSub}>{chatCopy.welcomeSub}</p>
      <ul className={styles.prompts}>
        {chatCopy.quickPrompts.map((prompt, i) => (
          <li key={prompt}>
            <button type="button" className={styles.prompt} onClick={() => onAsk(prompt)}>
              <span className={styles.promptNumber} aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className={styles.promptLabel}>{prompt}</span>
              <ArrowIcon direction="right" className={styles.promptArrow} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
