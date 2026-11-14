import "server-only";
import { createGroq } from "@ai-sdk/groq";
import { createOpenAI } from "@ai-sdk/openai";
import { transcribe } from "ai";

import { assistantEnv } from "./env";
import { transcriptionPrompt } from "./knowledge";

type TranscribeOptions = Parameters<typeof transcribe>[0];

interface Transcriber {
  id: string;
  model: TranscribeOptions["model"];
  providerOptions: NonNullable<TranscribeOptions["providerOptions"]>;
}

function transcribers(): Transcriber[] {
  const hints = { prompt: transcriptionPrompt(), temperature: 0 };
  const { openaiKey, groqKey, models } = assistantEnv;
  const openai: Transcriber[] = openaiKey
    ? [
        {
          id: `openai/${models.transcribeOpenAI}`,
          model: createOpenAI({ apiKey: openaiKey }).transcription(models.transcribeOpenAI),
          providerOptions: { openai: hints },
        },
      ]
    : [];
  const groq: Transcriber[] = groqKey
    ? [
        {
          id: `groq/${models.transcribe}`,
          model: createGroq({ apiKey: groqKey }).transcription(models.transcribe),
          providerOptions: { groq: hints },
        },
      ]
    : [];
  return assistantEnv.transcribeProvider === "groq" ? [...groq, ...openai] : [...openai, ...groq];
}

export function canTranscribe(): boolean {
  return Boolean(assistantEnv.openaiKey ?? assistantEnv.groqKey);
}

async function tryInOrder(
  [engine, ...rest]: readonly Transcriber[],
  audio: Uint8Array,
): Promise<string> {
  if (!engine) throw new Error("No speech-to-text engine configured");
  try {
    const { text } = await transcribe({
      model: engine.model,
      audio,
      providerOptions: engine.providerOptions,
    });
    return text.trim();
  } catch (error) {
    if (rest.length === 0) throw error;
    console.warn(`Transcription with ${engine.id} failed, trying ${rest[0]?.id}.`, error);
    return tryInOrder(rest, audio);
  }
}

export function transcribeAudio(audio: Uint8Array): Promise<string> {
  return tryInOrder(transcribers(), audio);
}
