import { tool, type InferUITools, type UIMessage } from "ai";
import { z } from "zod";

import { projectSlugs } from "@/entities/project";
import { absoluteUrl, siteConfig } from "@/shared/config";

import {
  getCaseFacts,
  getContactFacts,
  getEducationFacts,
  getExperienceFacts,
  getProfileFacts,
  getProjectFacts,
  getSkillFacts,
} from "./knowledge";

const noInput = z.object({});

export const assistantTools = {
  getProfile: tool({
    description:
      "Illia's profile: role, location, availability, roles he is open to, summary and spoken languages. Use for introductions and 'who is he' questions.",
    inputSchema: noInput,
    execute: async () => getProfileFacts(),
  }),
  getSkills: tool({
    description:
      "Illia's capabilities grouped by area (AI, frontend, backend, mobile, platform, real-time).",
    inputSchema: noInput,
    execute: async () => getSkillFacts(),
  }),
  getExperience: tool({
    description: "Illia's work history: companies, titles, periods, domains and summaries.",
    inputSchema: noInput,
    execute: async () => getExperienceFacts(),
  }),
  getProjects: tool({
    description:
      "Overview of the four case studies on the site with sector, summary, stack and page URL. Call before getCaseStudy when the project is unclear.",
    inputSchema: noInput,
    execute: async () => getProjectFacts(),
  }),
  getCaseStudy: tool({
    description:
      "Full write-up of one case study: problem, system, decisions and outcome. Use for detailed or technical project questions.",
    inputSchema: z.object({
      slug: z.string().describe(`The project slug, one of: ${projectSlugs.join(", ")}`),
    }),
    execute: async ({ slug }) => getCaseFacts(slug),
  }),
  getEducation: tool({
    description: "Illia's education.",
    inputSchema: noInput,
    execute: async () => getEducationFacts(),
  }),
  getContact: tool({
    description:
      "How to reach Illia: email, LinkedIn, GitHub, CV link, location, availability. Use for contact or hiring questions.",
    inputSchema: noInput,
    execute: async () => getContactFacts(),
  }),
  downloadCV: tool({
    description:
      "Direct link to Illia's CV as a PDF. Use when the visitor asks for the CV or resume.",
    inputSchema: noInput,
    execute: async () => ({ url: absoluteUrl(siteConfig.cv) }),
  }),
};

export type AssistantMessage = UIMessage<never, never, InferUITools<typeof assistantTools>>;
