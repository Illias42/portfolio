export interface Education {
  school: string;
  degree: string;
  period: string;
}

export const profile = {
  summary:
    "Full-Stack Engineer with 5+ years shipping production Node.js, NestJS, and React/React Native systems. Architected a telecom provisioning platform serving ~1M users and built an AI-powered computer-vision mobile product. Owns services end to end across telecom, IoT, healthcare, transportation, and ERP domains, and mentors backend engineers on architecture standards.",
  location: "Sangerhausen, Germany (willing to relocate)",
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
