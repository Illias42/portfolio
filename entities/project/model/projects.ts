import type { Project, ProjectSlug } from "./types";

export const projects: readonly Project[] = [
  {
    slug: "telecom",
    number: "01",
    sector: "Telecom",
    period: "2024—NOW",
    headline: ["Infrastructure", "behind ~1M users."],
    summary:
      "Architected eSIM, number, call and VPN provisioning for ~1M users, plus the self-service dashboard and API.",
    tech: ["Node.js", "NestJS", "Next.js", "SIP/VoIP", "PostgreSQL", "Redis"],
    role: "Senior Full-Stack Engineer",
    company: "Kevych Solutions",
    visual: "telecom",
    next: "mobility",
  },
  {
    slug: "mobility",
    number: "02",
    sector: "Mobility",
    period: "2024—NOW",
    headline: ["From firefighting", "to shipping."],
    summary:
      "Led an event-driven refactor of a legacy taxi backend, adding WebSockets for live ride tracking.",
    tech: ["Node.js", "NestJS", "WebSockets"],
    role: "Senior Full-Stack Engineer",
    company: "Kevych Solutions",
    visual: "mobility",
    next: "connected-devices",
  },
  {
    slug: "connected-devices",
    number: "03",
    sector: "Connected devices",
    period: "2024—NOW",
    headline: ["Backend commands,", "physical devices."],
    summary: "Real-time remote control of ~1,000 connected devices over MQTT and AWS IoT Core.",
    tech: ["MQTT", "AWS IoT Core", "Node.js"],
    role: "Senior Full-Stack Engineer",
    company: "Kevych Solutions",
    visual: "quartz",
    next: "computer-vision",
  },
  {
    slug: "computer-vision",
    number: "04",
    sector: "Computer vision",
    period: "2021—2024",
    headline: ["Prices, read off", "the roadside."],
    summary:
      "Backend and mobile features for an AI-powered computer-vision product that reads competitor fuel prices off signs.",
    tech: ["React Native", "Node.js", "NestJS"],
    role: "Full-Stack Engineer",
    company: "Appexoft",
    visual: "optics",
    next: "telecom",
  },
];

export const projectSlugs: readonly ProjectSlug[] = projects.map((project) => project.slug);

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
