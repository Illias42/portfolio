export interface Education {
  school: string;
  degree: string;
  period: string;
}

export const profile = {
  summary:
    "Senior Full-Stack Engineer with 5+ years building production systems in TypeScript, strongest on the backend: Node.js and NestJS microservices, provider integrations and real-time systems, CI/CD pipelines and production monitoring, plus the React and Next.js apps on top of them. Architected a telecom provisioning platform serving ~1M users and built backend and mobile features for an AI-powered computer-vision mobile product. Defines architecture standards, owns production operations and mentors backend engineers.",
  location: "Berlin, Germany",
  availability: "Available for new opportunities",
  workAuthorization: "Full right to work in Germany, no visa sponsorship needed",
  focus: ["Senior Backend", "Full-Stack", "Platform Engineering"],
  languages: ["English (C1)", "German (A2, learning)", "Ukrainian (native)", "Russian (bilingual)"],
  education: [
    {
      school: "Lviv Polytechnic National University, Ukraine (Anabin H+)",
      degree: "Bachelor of Computer Engineering",
      period: "2020–2024",
    },
  ] satisfies readonly Education[],
} as const;
