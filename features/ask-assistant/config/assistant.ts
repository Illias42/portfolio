export const assistantLimits = {
  rateWindowMs: 60 * 60 * 1000,
  rateMaxRequests: 40,
  maxMessages: 24,
  maxMessageChars: 1500,
  maxAudioBytes: 5 * 1024 * 1024,
  maxSpeechChars: 600,
  chatOutputTokens: 500,
  voiceOutputTokens: 160,
  chatMaxSteps: 5,
  silenceMs: 1600,
  silenceLevel: 0.05,
  calibrateMs: 350,
  noSpeechMs: 8000,
  maxRecordingMs: 30_000,
  recordingBitrate: 128_000,
} as const;

export const assistantFlags = {
  chatDisabled: process.env.NEXT_PUBLIC_CHAT_DISABLED === "true",
  voiceDisabled: process.env.NEXT_PUBLIC_VOICE_DISABLED === "true",
  voiceLlmDisabled: process.env.NEXT_PUBLIC_VOICE_LLM_DISABLED === "true",
  elevenLabsDisabled: process.env.NEXT_PUBLIC_VOICE_ELEVENLABS_DISABLED === "true",
} as const;

export const assistantEndpoints = {
  chat: "/api/chat",
  voiceChat: "/api/voice/chat",
  transcribe: "/api/voice/transcribe",
  speech: "/api/voice/tts",
} as const;

export const chatCopy = {
  launcher: "Ask about my work",
  eyebrow: "Questions",
  title: "Questions about Illia's work",
  welcome: ["Ask about", "Illia's work."],
  welcomeSub: "Experience, stack, case studies, availability.",
  quickPrompts: [
    "What is his core stack?",
    "Tell me about the telecom platform",
    "Is he open to new roles?",
    "Download his CV",
  ],
  placeholder: "Type a question",
  send: "Ask",
  close: "Close",
  disclosure: "Answers are AI-generated from this site's content.",
  error: "Something went wrong. Please try again.",
  rateLimited: "Too many questions for now. Please try again later.",
  dismiss: "Dismiss",
  lookingUp: "Reading the case studies",
  downloadCv: "Download CV",
  openCase: "Open case study",
  question: "Question",
  answer: "Answer",
} as const;

export const voiceCopy = {
  open: "Talk to the voice assistant",
  title: "Voice",
  close: "Close voice assistant",
  engine: "Answer voice",
  engines: {
    elevenlabs: { label: "Natural", hint: "Studio-quality voice" },
    browser: { label: "Basic", hint: "Your device's built-in voice" },
  },
  micStart: "Ask by voice",
  micStop: "Stop recording",
  unsupported: "Voice isn't available in this browser — reach Illia directly",
  you: "You asked",
  states: {
    idle: "Tap to speak",
    starting: "Opening microphone",
    unheard: "Didn't catch that — tap to speak again",
    recording: "Listening — tap to stop",
    transcribing: "Processing",
    thinking: "Thinking",
    speaking: "Speaking — tap to interrupt",
    error: "Something went wrong — tap to try again",
    quota: "The AI limit is reached for now — reach Illia directly",
    disabled: "Voice is offline right now — reach Illia directly",
  },
} as const;
