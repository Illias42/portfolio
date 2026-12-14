const PRODUCTION_SITE_URL = "https://illiakryvoshchenkov.dev";

export const siteConfig = {
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? PRODUCTION_SITE_URL).replace(/\/$/, ""),
  name: "Illia Kryvoshchenkov",
  shortName: "Illia K.",
  jobTitle: "Senior Backend Engineer",
  title: "Illia Kryvoshchenkov | Senior Backend Engineer (Node.js, TypeScript) in Berlin",
  description:
    "Senior backend engineer in Berlin with 5+ years of Node.js and TypeScript: microservices, provider integrations and real-time systems, from CI/CD pipelines to production monitoring. Plus React and React Native.",
  locale: "en_GB",
  location: { locality: "Berlin", country: "DE" },
  keywords: [
    "Illia Kryvoshchenkov",
    "Senior Backend Engineer",
    "Backend Engineer Berlin",
    "Microservices",
    "Node.js Developer Berlin",
    "TypeScript",
    "Node.js",
    "NestJS",
    "PostgreSQL",
    "React",
    "Next.js",
    "React Native",
    "Telecom",
    "IoT",
  ],
  knowsAbout: [
    "TypeScript",
    "Node.js",
    "NestJS",
    "React",
    "Next.js",
    "React Native",
    "PostgreSQL",
    "Redis",
    "Google Cloud",
    "AWS",
    "SIP/VoIP",
    "MQTT",
    "WebSockets",
    "Microservices",
    "CI/CD",
    "Monitoring",
    "Prometheus",
    "Grafana",
    "Sentry",
    "Datadog",
  ],
  email: "mailto:illyakrivoshchenkov@gmail.com",
  linkedin: "https://www.linkedin.com/in/illia-kryvoshchenkov/",
  github: "https://github.com/Illias42",
  cv: "/documents/Illia_Kryvoshchenkov_Full_Stack_Engineer.pdf",
};

export function absoluteUrl(path: string): string {
  return new URL(path, `${siteConfig.url}/`).toString();
}
