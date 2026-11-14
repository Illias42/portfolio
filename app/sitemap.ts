import type { MetadataRoute } from "next";

import { casePath, projects } from "@/entities/project";
import { absoluteUrl } from "@/shared/config";

const lastModified = new Date("2026-11-14");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: absoluteUrl("/"),
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
      images: [absoluteUrl("/opengraph-image")],
    },
    ...projects.map((project) => ({
      url: absoluteUrl(casePath(project)),
      lastModified,
      changeFrequency: "yearly" as const,
      priority: 0.8,
      images: [absoluteUrl(`${casePath(project)}/opengraph-image`)],
    })),
  ];
}
