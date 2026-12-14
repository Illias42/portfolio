import { capabilityGroups, profile, roles } from "@/entities/profile";
import { casePath, getCaseStudy, getProject, projects, type CaseSection } from "@/entities/project";
import { absoluteUrl, siteConfig } from "@/shared/config";

const email = siteConfig.email.replace("mailto:", "");

export function getProfileFacts() {
  return {
    name: siteConfig.name,
    role: siteConfig.jobTitle,
    location: profile.location,
    availability: profile.availability,
    workAuthorization: profile.workAuthorization,
    openTo: profile.focus,
    summary: profile.summary,
    languages: profile.languages,
  };
}

export function getSkillFacts() {
  return capabilityGroups.map((group) => ({ category: group.title, items: group.items }));
}

export function getExperienceFacts() {
  return roles.map((role) => ({
    company: role.company,
    title: role.title,
    promotion: role.promotion,
    period: role.period.label,
    current: role.current,
    domains: role.domains,
    summary: role.summary,
    openSource: role.openSource,
  }));
}

export function getProjectFacts() {
  return projects.map((project) => ({
    slug: project.slug,
    sector: project.sector,
    title: project.headline.join(" "),
    period: project.period,
    company: project.company,
    role: project.role,
    summary: project.summary,
    tech: project.tech,
    url: absoluteUrl(casePath(project)),
  }));
}

export function getCaseFacts(slug: string) {
  const project = getProject(slug);
  if (!project) return { error: `Unknown project "${slug}".` };
  const study = getCaseStudy(slug);
  return {
    sector: project.sector,
    title: project.headline.join(" "),
    summary: study?.summary ?? project.summary,
    url: absoluteUrl(casePath(project)),
    sections: study?.sections ?? [],
  };
}

export function getEducationFacts() {
  return profile.education;
}

export function getContactFacts() {
  return {
    email,
    linkedin: siteConfig.linkedin,
    github: siteConfig.github,
    cv: absoluteUrl(siteConfig.cv),
    location: profile.location,
    availability: profile.availability,
    workAuthorization: profile.workAuthorization,
  };
}

function caseLead(sections: readonly CaseSection[]): string | undefined {
  return sections.find((section) => section.lead)?.lead;
}

/** Plain-markdown portfolio digest: the voice model's context and the body of `/llms.txt`. */
export function portfolioDigest(): string {
  const contact = getContactFacts();
  const lines = [
    `# ${siteConfig.name} — ${siteConfig.jobTitle}`,
    "",
    `> ${siteConfig.description}`,
    "",
    profile.summary,
    "",
    `- Location: ${profile.location}`,
    `- Availability: ${profile.availability} (${profile.focus.join(", ")})`,
    `- Work authorization: ${profile.workAuthorization}`,
    `- Languages: ${profile.languages.join(", ")}`,
    "",
    "## Experience",
    "",
    ...roles.map(
      (role) =>
        `- ${role.title}, ${role.company} (${role.period.label}) — ${role.domains.join(", ")}. ${role.promotion ? `${role.promotion}. ` : ""}${role.summary}${role.openSource ? ` Open source: ${role.openSource.project} (${role.openSource.href}) — ${role.openSource.summary}` : ""}`,
    ),
    "",
    "## Case studies",
    "",
    ...projects.map((project) => {
      const lead = caseLead(getCaseStudy(project.slug)?.sections ?? []);
      const detail = lead ? ` ${lead}` : "";
      return `- [${project.sector}: ${project.headline.join(" ")}](${absoluteUrl(casePath(project))}): ${project.summary}${detail} Stack: ${project.tech.join(", ")}.`;
    }),
    "",
    "## Capabilities",
    "",
    ...capabilityGroups.map((group) => `- ${group.title}: ${group.items.join(", ")}`),
    "",
    "## Education",
    "",
    ...profile.education.map((entry) => `- ${entry.degree}, ${entry.school} (${entry.period})`),
    "",
    "## Contact",
    "",
    `- Email: ${contact.email}`,
    `- [LinkedIn](${contact.linkedin})`,
    `- [GitHub](${contact.github})`,
    `- [CV (PDF)](${contact.cv})`,
  ];
  return lines.join("\n");
}

const PROMPT_TERMS = 60;

/**
 * Vocabulary for speech-to-text. Whisper only reads the last ~224 tokens of a prompt,
 * so the terms are capped and the name comes last.
 */
export function transcriptionPrompt(): string {
  const terms = new Set([
    ...roles.map((role) => role.company),
    ...projects.flatMap((project) => project.tech),
    ...capabilityGroups.flatMap((group) => group.items),
  ]);
  const vocabulary = [...terms].slice(0, PROMPT_TERMS).join(", ");
  return `Vocabulary: ${vocabulary}, eSIM, CV. A visitor asks about ${siteConfig.name} (Illia), a ${siteConfig.jobTitle} in Berlin.`;
}
