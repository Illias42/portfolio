import "server-only";
import { createOpenAI } from "@ai-sdk/openai";
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  safeValidateUIMessages,
  streamText,
  toUIMessageStream,
} from "ai";
import { z } from "zod";

import { assistantLimits } from "../config/assistant";
import { assistantEnv } from "./env";
import { jsonError, rateLimit, readJson } from "./http";
import { chatInstructions } from "./prompts";
import { assistantTools, type AssistantMessage } from "./tools";

const bodySchema = z.object({
  messages: z.array(z.unknown()).min(1).max(assistantLimits.maxMessages),
});

function withinLength(messages: readonly AssistantMessage[]): boolean {
  return messages.every((message) =>
    message.parts.every(
      (part) => part.type !== "text" || part.text.length <= assistantLimits.maxMessageChars,
    ),
  );
}

export async function handleChat(req: Request): Promise<Response> {
  if (assistantEnv.chatDisabled || !assistantEnv.openaiKey) return jsonError(503, "disabled");
  const limited = rateLimit(req);
  if (limited) return limited;

  const body = bodySchema.safeParse(await readJson(req));
  if (!body.success) return jsonError(400, "invalid_request");
  const validated = await safeValidateUIMessages<AssistantMessage>({
    messages: body.data.messages,
    tools: assistantTools,
  });
  if (!validated.success || !withinLength(validated.data)) {
    return jsonError(400, "invalid_request");
  }

  const openai = createOpenAI({ apiKey: assistantEnv.openaiKey });
  const result = streamText({
    model: openai(assistantEnv.models.chat),
    instructions: chatInstructions,
    messages: await convertToModelMessages(validated.data, { tools: assistantTools }),
    tools: assistantTools,
    maxOutputTokens: assistantLimits.chatOutputTokens,
    stopWhen: isStepCount(assistantLimits.chatMaxSteps),
    onError: ({ error }) => console.error("Assistant chat failed:", error),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
