export interface Role {
  id: string;
  period: { start: string; end: string; label: string };
  company: string;
  title: string;
  domains: readonly string[];
  summary: string;
  openSource?: { project: string; href: string; summary: string };
  current: boolean;
}

export const roles: readonly Role[] = [
  {
    id: "kevych",
    period: { start: "2024-01", end: "", label: "Jan 2024 – Present" },
    company: "Kevych Solutions",
    title: "Full-Stack Engineer",
    domains: ["Telecom", "Mobility", "IoT", "Healthcare", "ERP"],
    summary:
      "Architected a telecom provisioning platform for ~1M users and built backend services for mobility, IoT and analytics, plus React and Next.js admin and self-service dashboards. Mentored 3 backend engineers and shaped architecture standards.",
    // openSource: {
    //   project: "GrowthBook PHP SDK",
    //   href: "https://github.com/growthbook/growthbook-php",
    //   summary:
    //     "Remote evaluation, ETag caching, a tracking plugin system, sticky bucketing storage and the immutable 2.0 API for the official SDK.",
    // },
    current: true,
  },
  {
    id: "appexoft",
    period: { start: "2021-07", end: "2024-01", label: "Jul 2021 – Jan 2024" },
    company: "Appexoft",
    title: "Full-Stack Engineer",
    domains: ["Computer vision", "Retail", "Mobile"],
    summary:
      "Built backend and React Native features for an AI-powered computer-vision product that reads competitor fuel prices, plus mobile POS price updates for retailers.",
    current: false,
  },
];
