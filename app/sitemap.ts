import type { MetadataRoute } from "next";
import { getAllProjects } from "@/lib/content";
import { site } from "@/lib/metadata";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/archive/", ...getAllProjects().map(p => `/work/${p.id}/`)]
    .map(path => ({ url: new URL(path, site).href }));
}
