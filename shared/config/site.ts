const PRODUCTION_SITE_URL = "https://illiakryvoshchenkov.dev";

export const siteConfig = {
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? PRODUCTION_SITE_URL).replace(/\/$/, ""),
  name: "Illia Kryvoshchenkov",
  shortName: "Illia K.",
  jobTitle: "Backend Engineer",
  title: "Illia Kryvoshchenkov | Backend Engineer (Node.js, TypeScript) in Berlin",
  description:
    "Backend engineer in Berlin with 5+ years of Node.js and TypeScript: APIs, provider integrations and real-time systems, plus React and React Native.",
  locale: "en_GB",
  location: { locality: "Berlin", country: "DE" },
  keywords: [
    "Illia Kryvoshchenkov",
    "Backend Engineer",
    "Backend Engineer Berlin",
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
  ],
  email: "mailto:illyakrivoshchenkov@gmail.com",
  linkedin: "https://www.linkedin.com/in/illia-kryvoshchenkov/",
  github: "https://github.com/Illias42",
  cv: "/documents/Illia_Kryvoshchenkov_Full_Stack_Engineer.pdf",
};

export function absoluteUrl(path: string): string {
  return new URL(path, `${siteConfig.url}/`).toString();
}
