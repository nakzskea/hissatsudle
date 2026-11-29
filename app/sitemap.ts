import type { MetadataRoute } from "next";
import { SITE } from "@/lib/data";

const PAGES = ["", "/hissatsudoku", "/techniques", "/about", "/privacy", "/thanks"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({
    url: `${SITE}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" || path === "/hissatsudoku" ? "daily" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
