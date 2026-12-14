export interface Role {
  id: string;
  period: { start: string; end: string; label: string };
  company: string;
  title: string;
  promotion?: string;
  domains: readonly string[];
  summary: string;
  highlights: readonly string[];
  openSource?: { project: string; href: string; summary: string };
  current: boolean;
}

export const roles: readonly Role[] = [
  {
    id: "kevych",
    period: { start: "2024-01", end: "", label: "Jan 2024 – Present" },
    company: "Kevych Solutions",
    title: "Senior Full-Stack Engineer",
    promotion: "Promoted from Full-Stack Engineer in Sep 2025",
    domains: ["Telecom", "Mobility", "IoT", "Healthcare", "ERP"],
    summary:
      "Architected a telecom provisioning platform for ~1M users and led backend work across mobility, IoT and analytics, plus React and Next.js admin and self-service dashboards. Owns production operations (microservices, CI/CD, monitoring), defines architecture standards and mentors 3 backend engineers.",
    highlights: [
      "Architected the telecom provisioning platform behind ~1M users: eSIM, phone numbers, call routing and VPN, with SIP/VoIP providers integrated for real-time call handling.",
      "Led the event-driven re-architecture of a legacy taxi backend without stopping production, adding a WebSocket layer for live ride tracking and moving the team from firefighting to shipping.",
      "Delivered real-time remote control for ~1,000 connected devices on MQTT and AWS IoT Core.",
      "Own production operations: microservices on Google Cloud and AWS, CI/CD pipelines, and monitoring and alerting with Prometheus, Grafana and Sentry.",
      "Set the architecture standards every new project starts from, across telecom, IoT, healthcare, transportation and ERP, and mentor the backend engineers who build on them.",
    ],
    openSource: {
      project: "GrowthBook PHP SDK",
      href: "https://github.com/growthbook/growthbook-php",
      summary:
        "Contributor to the official SDK: built remote evaluation, ETag caching, a tracking plugin system, sticky-bucketing storage and the immutable 2.0 API.",
    },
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
    highlights: [
      "Built the backend and mobile components of an AI computer-vision product that reads competitor fuel prices from roadside signs, giving retailers real-time market visibility.",
      "Shipped real-time competitor price monitoring with direct POS price updates from mobile, plus iOS and Android subscriptions via RevenueCat.",
      "Stabilized a legacy codebase in production: fixed critical bugs and refactored mobile and backend modules.",
    ],
    current: false,
  },
];
