export interface CapabilityGroup {
  id: string;
  title: string;
  items: readonly string[];
}

export const capabilityGroups: readonly CapabilityGroup[] = [
  {
    id: "backend",
    title: "Backend",
    items: ["TypeScript", "Node.js", "NestJS", "Express", "REST and OpenAPI", "GraphQL", "Jest"],
  },
  {
    id: "real-time",
    title: "Real-time and integrations",
    items: [
      "WebSockets",
      "MQTT",
      "AWS IoT Core",
      "SIP / VoIP (Asterisk)",
      "Stripe",
      "RevenueCat",
      "LLM APIs (Vercel AI SDK, OpenAI)",
    ],
  },
  {
    id: "data",
    title: "Data",
    items: ["PostgreSQL", "Redis", "MongoDB", "TypeORM", "BigQuery", "Firestore"],
  },
  {
    id: "cloud",
    title: "Cloud and DevOps",
    items: [
      "Google Cloud (Cloud Run)",
      "AWS (Lambda, S3, RDS)",
      "Docker",
      "Kubernetes",
      "GitHub Actions",
      "Cloudflare",
    ],
  },
  {
    id: "frontend",
    title: "Frontend and mobile",
    items: ["React", "Next.js", "React Native (Expo)", "Tailwind CSS", "TanStack Query"],
  },
  {
    id: "practice",
    title: "Engineering practice",
    items: ["Architecture standards", "Code review", "Mentoring", "Technical decisions"],
  },
];

export const capabilityFocus = [
  "Backend systems",
  "Real-time infrastructure",
  "Provider integrations",
] as const;
