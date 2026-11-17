export interface Education {
  school: string;
  degree: string;
  period: string;
}

export const profile = {
  summary:
    "Full-Stack Engineer with 5+ years building production systems in TypeScript, strongest on the backend: Node.js and NestJS services, provider integrations and real-time systems, plus the React and Next.js apps on top of them. Architected a telecom provisioning platform serving ~1M users and built backend and mobile features for an AI-powered computer-vision mobile product. Mentors backend engineers and shapes architecture standards.",
  location: "Berlin, Germany",
  availability: "Available for new opportunities",
  focus: ["Full-Stack", "Backend", "Product Engineering"],
  languages: ["Ukrainian (native)", "English (C1)", "German (A2, learning)"],
  education: [
    {
      school: "Lviv Polytechnic National University, Ukraine (Anabin H+)",
      degree: "Bachelor of Computer Engineering",
      period: "2020–2024",
    },
  ] satisfies readonly Education[],
} as const;
