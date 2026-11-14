import "server-only";
import { createGroq } from "@ai-sdk/groq";
import { generateText } from "ai";
import { z } from "zod";

import { assistantLimits } from "../config/assistant";
import { assistantEnv } from "./env";
import { jsonError, rateLimit, readJson, upstreamStatus } from "./http";
import { voiceInstructions } from "./prompts";
import { canTranscribe, transcribeAudio } from "./transcription";

const replySchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(assistantLimits.maxMessageChars),
      }),
    )
    .min(1)
    .max(assistantLimits.maxMessages),
});

const speechSchema = z.object({
  text: z.string().trim().min(1).max(assistantLimits.maxSpeechChars),
});

function groqProvider() {
  return assistantEnv.groqKey ? createGroq({ apiKey: assistantEnv.groqKey }) : null;
}

function upstreamFailure(scope: string, error: unknown): Response {
  if (upstreamStatus(error) === 429) return jsonError(429, "quota_exceeded");
  console.error(`Assistant ${scope} failed:`, error);
  return jsonError(502, "service_error");
}

type Groq = NonNullable<ReturnType<typeof groqProvider>>;
type VoiceTurns = z.infer<typeof replySchema>["messages"];

function isUnusableModel(error: unknown): boolean {
  const status = upstreamStatus(error);
  if (status === 404 || status === 403) return true;
  return (
    status === 400 && error instanceof Error && /model|classification|blocked/i.test(error.message)
  );
}

async function replyWithFirstAvailable(
  groq: Groq,
  [model, ...rest]: readonly string[],
  messages: VoiceTurns,
): Promise<string> {
  if (!model) throw new Error("No usable voice model configured");
  try {
    const reasoning = model.startsWith("openai/gpt-oss") || model.startsWith("qwen/");
    const { text } = await generateText({
      model: groq(model),
      instructions: voiceInstructions(),
      messages,
      maxOutputTokens: assistantLimits.voiceOutputTokens * (reasoning ? 4 : 1),
      ...(reasoning && { providerOptions: { groq: { reasoningEffort: "low" } } }),
    });
    return text.trim();
  } catch (error) {
    if (!isUnusableModel(error)) throw error;
    if (rest.length === 0) {
      console.error(
        "No Groq chat model is usable. Enable one at https://console.groq.com/settings/project/limits or set VOICE_MODEL.",
      );
      throw error;
    }
    console.warn(`Voice model "${model}" is unavailable, trying "${rest[0]}".`);
    return replyWithFirstAvailable(groq, rest, messages);
  }
}

export async function handleVoiceReply(req: Request): Promise<Response> {
  const groq = groqProvider();
  if (assistantEnv.voiceChatDisabled || !groq) return jsonError(503, "disabled");
  const limited = rateLimit(req);
  if (limited) return limited;

  const body = replySchema.safeParse(await readJson(req));
  if (!body.success) return jsonError(400, "invalid_request");

  const models = [...new Set([assistantEnv.models.voice, ...assistantEnv.models.voiceFallbacks])];
  try {
    const text = await replyWithFirstAvailable(groq, models, body.data.messages);
    return Response.json({ text });
  } catch (error) {
    return upstreamFailure("voice reply", error);
  }
}

export async function handleTranscribe(req: Request): Promise<Response> {
  if (!canTranscribe()) return jsonError(503, "disabled");
  const limited = rateLimit(req);
  if (limited) return limited;

  let audio: FormDataEntryValue | null = null;
  try {
    audio = (await req.formData()).get("audio");
  } catch {
    return jsonError(400, "invalid_request");
  }
  if (
    !(audio instanceof File) ||
    audio.size === 0 ||
    audio.size > assistantLimits.maxAudioBytes ||
    !audio.type.startsWith("audio/")
  ) {
    return jsonError(400, "invalid_request");
  }

  try {
    const text = await transcribeAudio(new Uint8Array(await audio.arrayBuffer()));
    return Response.json({ text });
  } catch (error) {
    return upstreamFailure("transcription", error);
  }
}

export async function handleSpeech(req: Request): Promise<Response> {
  const apiKey = assistantEnv.elevenLabsKey;
  if (assistantEnv.elevenLabsDisabled || !apiKey) return jsonError(503, "disabled");
  const limited = rateLimit(req);
  if (limited) return limited;

  const body = speechSchema.safeParse(await readJson(req));
  if (!body.success) return jsonError(400, "invalid_request");

  const voiceId = encodeURIComponent(assistantEnv.elevenLabsVoiceId);
  const upstream = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: { "xi-api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        text: body.data.text,
        model_id: assistantEnv.models.speech,
        voice_settings: { stability: 0.5, similarity_boost: 0.8 },
      }),
    },
  ).catch((error: unknown) => error);

  if (!(upstream instanceof Response)) return upstreamFailure("speech", upstream);
  if (!upstream.ok || !upstream.body) {
    if (upstream.status === 429 || upstream.status === 401) return jsonError(429, "quota_exceeded");
    return upstreamFailure("speech", await upstream.text());
  }
  return new Response(upstream.body, {
    headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" },
  });
}
