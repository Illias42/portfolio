import "server-only";

const DEFAULT_VOICE_ID = "21m00Tcm4TlvDq8ikWAM";

function flag(name: string): boolean {
  return process.env[name] === "true";
}

export const assistantEnv = {
  openaiKey: process.env.OPENAI_API_KEY,
  groqKey: process.env.GROQ_API_KEY,
  elevenLabsKey: process.env.ELEVENLABS_API_KEY,
  elevenLabsVoiceId: process.env.ELEVENLABS_VOICE_ID ?? DEFAULT_VOICE_ID,
  models: {
    chat: process.env.CHAT_MODEL ?? "gpt-4.1-mini",
    voice: process.env.VOICE_MODEL ?? "openai/gpt-oss-20b",
    voiceFallbacks: ["openai/gpt-oss-20b", "openai/gpt-oss-120b", "qwen/qwen3.8-27b"],
    transcribe: process.env.TRANSCRIBE_MODEL ?? "whisper-large-v3",
    transcribeOpenAI: process.env.OPENAI_TRANSCRIBE_MODEL ?? "gpt-4o-transcribe",
    speech: process.env.ELEVENLABS_MODEL ?? "eleven_turbo_v2_5",
  },
  transcribeProvider: process.env.TRANSCRIBE_PROVIDER === "groq" ? "groq" : "openai",
  chatDisabled: flag("CHAT_DISABLED"),
  voiceChatDisabled: flag("VOICE_CHAT_DISABLED"),
  elevenLabsDisabled: flag("VOICE_ELEVENLABS_DISABLED"),
} as const;
