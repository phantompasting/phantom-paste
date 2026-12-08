/**
 * Self-building sitemap — lastmod is derived from each page file's last git
 * commit date, so Google sees accurate freshness signals without manual bumping.
 *
 * Pattern ported from 3floorguys.com/scripts/generate-sitemap.mjs:
 *   git log -1 --format=%aI -- <file>  →  ISO date  →  Date object
 *
 * Fallback chain: git log → fs.statSync mtime → SITE_LAUNCH constant.
 * This runs server-side at `next build` time (Next.js App Router route), so
 * execSync is safe here — it never runs in the browser.
 *
 * MAINTENANCE: When adding a new page, add its entry to ROUTES_META below.
 * That's the only file you need to touch.
 */

import type { MetadataRoute } from "next";
import { execSync } from "child_process";
import { existsSync, statSync } from "fs";
import { join } from "path";
import { PUBLISHED_POSTS } from "@/lib/blogRegistry";

// Force static generation at BUILD time. Without this, Next.js 15 + the
// Netlify plugin can wrap the sitemap as a serverless function per request —
// which crashes because execSync("git log ...") needs a git binary that isn't
// in the function runtime. "force-static" guarantees the sitemap is baked
// during `next build` (where git + fs are available) and served as a flat
// file thereafter. Sitemap still auto-updates on every deploy because Netlify
// re-runs `next build` on every git push.
export const dynamic = "force-static";
export const revalidate = false;

const BASE = "https://www.phantompasting.com";
const REPO_ROOT = process.cwd();

// ── Route registry ────────────────────────────────────────────────────────────
// Single source of truth. Add new pages here — sitemap + IndexNow both pull
// from this list (see scripts/indexnow-submit.mjs).
//
// `file` is the page's source file relative to repo root. Git log uses it to
// find the last commit that touched this page. Pass an array when the page's
// content lives in other files too (e.g. /gallery reads lib/gallery-data.ts),
// so an update to any of them bumps lastmod.
type ChangeFreq = MetadataRoute.Sitemap[number]["changeFrequency"];

interface RouteMeta {
  path: string;
  file: string | string[];
  priority: number;
  changeFreq: ChangeFreq;
}

export const ROUTES_META: RouteMeta[] = [
  // ── Homepage ──────────────────────────────────────────────────────────────
  { path: "/",                               file: "app/page.tsx",                                         priority: 1.0,  changeFreq: "weekly"  },

  // ── Services ──────────────────────────────────────────────────────────────
  { path: "/services",                       file: "app/services/page.tsx",                                priority: 0.9,  changeFreq: "monthly" },
  { path: "/services/wheat-pasting",         file: "app/services/wheat-pasting/page.tsx",                  priority: 0.95, changeFreq: "monthly" },
  { path: "/services/chalk-spray-stencils",  file: "app/services/chalk-spray-stencils/page.tsx",           priority: 0.9,  changeFreq: "monthly" },
  { path: "/services/snipes",                file: "app/services/snipes/page.tsx",                         priority: 0.9,  changeFreq: "monthly" },
  { path: "/services/street-flyering",       file: "app/services/street-flyering/page.tsx",                priority: 0.9,  changeFreq: "monthly" },
  { path: "/services/street-flyering/los-angeles", file: "app/services/street-flyering/los-angeles/page.tsx",     priority: 0.85, changeFreq: "monthly" },
  { path: "/services/full-impact-campaigns", file: "app/services/full-impact-campaigns/page.tsx",          priority: 0.9,  changeFreq: "monthly" },
  { path: "/services/art-murals",            file: "app/services/art-murals/page.tsx",                     priority: 0.9,  changeFreq: "monthly" },
  { path: "/guerrilla-marketing",            file: "app/guerrilla-marketing/page.tsx",                     priority: 0.95, changeFreq: "monthly" },

  // ── Core pages ────────────────────────────────────────────────────────────
  { path: "/about",                          file: "app/about/page.tsx",                                   priority: 0.65, changeFreq: "monthly" },
  { path: "/standards",                      file: "app/standards/page.tsx",                               priority: 0.75, changeFreq: "monthly" },
  { path: "/contact",                        file: "app/contact/page.tsx",                                 priority: 0.8,  changeFreq: "monthly" },
  { path: "/gallery",                        file: ["app/gallery/page.tsx", "lib/gallery-data.ts"],        priority: 0.7,  changeFreq: "monthly" },
  { path: "/pricing",                        file: "app/pricing/page.tsx",                                 priority: 0.9,  changeFreq: "monthly" },

  // ── Compare / Competitor comparisons ──────────────────────────────────────
  { path: "/compare",                                       file: "app/compare/page.tsx",                                          priority: 0.8,  changeFreq: "monthly" },
  { path: "/compare/phantom-pasting-vs-alt-terrain",        file: "app/compare/phantom-pasting-vs-alt-terrain/page.tsx",            priority: 0.7,  changeFreq: "monthly" },
  { path: "/compare/phantom-pasting-vs-wheatpaste-posters", file: "app/compare/phantom-pasting-vs-wheatpaste-posters/page.tsx",     priority: 0.7,  changeFreq: "monthly" },

  // ── Work / Case Studies ───────────────────────────────────────────────────
  { path: "/work",                           file: "app/work/page.tsx",                                    priority: 0.75, changeFreq: "monthly" },
  { path: "/work/nokia-bell-labs-helix-new-jersey", file: "app/work/nokia-bell-labs-helix-new-jersey/page.tsx", priority: 0.85, changeFreq: "never" },
  { path: "/work/fashionpass-los-angeles",   file: "app/work/fashionpass-los-angeles/page.tsx",            priority: 0.8,  changeFreq: "never"   },
  { path: "/work/fifa-world-cup-atlanta",    file: "app/work/fifa-world-cup-atlanta/page.tsx",             priority: 0.8,  changeFreq: "never"   },
  { path: "/work/incrediwear-street-campaign", file: "app/work/incrediwear-street-campaign/page.tsx",      priority: 0.8,  changeFreq: "never"   },
  { path: "/work/biodance-los-angeles",      file: "app/work/biodance-los-angeles/page.tsx",               priority: 0.8,  changeFreq: "never"   },

  // ── Artists (featured roster) ─────────────────────────────────────────────
  { path: "/artists/steven-sued",            file: "app/artists/steven-sued/page.tsx",                     priority: 0.7,  changeFreq: "monthly" },

  // ── Locations (hub + Tier 1 cities) ──────────────────────────────────────
  { path: "/locations",                      file: "app/locations/page.tsx",                               priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/new-york",             file: "app/locations/new-york/page.tsx",                      priority: 0.9,  changeFreq: "monthly" },
  { path: "/locations/los-angeles",          file: "app/locations/los-angeles/page.tsx",                   priority: 0.9,  changeFreq: "monthly" },
  { path: "/locations/miami",                file: "app/locations/miami/page.tsx",                         priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/chicago",              file: "app/locations/chicago/page.tsx",                       priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/atlanta",              file: "app/locations/atlanta/page.tsx",                       priority: 0.85, changeFreq: "monthly" },

  // ── Locations (statewide pages) ──────────────────────────────────────────
  // State-level coverage for multi-city search intent ("wheat pasting georgia",
  // "wheat pasting california") that city pages can't address. Each captures
  // statewide queries we couldn't surface for before.
  { path: "/locations/california",           file: "app/locations/california/page.tsx",                    priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/new-york-state",       file: "app/locations/new-york-state/page.tsx",                priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/texas",                file: "app/locations/texas/page.tsx",                         priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/florida",              file: "app/locations/florida/page.tsx",                       priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/georgia",              file: "app/locations/georgia/page.tsx",                       priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/illinois",             file: "app/locations/illinois/page.tsx",                      priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/arizona",              file: "app/locations/arizona/page.tsx",                       priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/washington",           file: "app/locations/washington/page.tsx",                    priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/oregon",               file: "app/locations/oregon/page.tsx",                        priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/colorado",             file: "app/locations/colorado/page.tsx",                      priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/nevada",               file: "app/locations/nevada/page.tsx",                        priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/massachusetts",        file: "app/locations/massachusetts/page.tsx",                 priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/philadelphia",         file: "app/locations/philadelphia/page.tsx",                  priority: 0.9,  changeFreq: "monthly" },
  { path: "/locations/pennsylvania",         file: "app/locations/pennsylvania/page.tsx",                  priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/ohio",                 file: "app/locations/ohio/page.tsx",                          priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/north-carolina",       file: "app/locations/north-carolina/page.tsx",                priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/michigan",             file: "app/locations/michigan/page.tsx",                      priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/new-jersey",           file: "app/locations/new-jersey/page.tsx",                    priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/virginia",             file: "app/locations/virginia/page.tsx",                      priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/indiana",              file: "app/locations/indiana/page.tsx",                       priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/missouri",             file: "app/locations/missouri/page.tsx",                      priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/maryland",             file: "app/locations/maryland/page.tsx",                      priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/wisconsin",            file: "app/locations/wisconsin/page.tsx",                     priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/minnesota",            file: "app/locations/minnesota/page.tsx",                     priority: 0.85, changeFreq: "monthly" },

  // ── Locations (Tier 2 city pages, added 2026-04-25) ─────────────────────
  // Same priority as Tier 1 cities — each is an active market we serve and
  // want to surface for "wheat pasting [city]" / "guerrilla marketing [city]"
  // / "OOH agency [city]" queries.
  { path: "/locations/nashville",            file: "app/locations/nashville/page.tsx",                     priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/austin",               file: "app/locations/austin/page.tsx",                        priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/denver",               file: "app/locations/denver/page.tsx",                        priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/seattle",              file: "app/locations/seattle/page.tsx",                       priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/portland",             file: "app/locations/portland/page.tsx",                      priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/phoenix",              file: "app/locations/phoenix/page.tsx",                       priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/boston",               file: "app/locations/boston/page.tsx",                        priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/washington-dc",        file: "app/locations/washington-dc/page.tsx",                 priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/san-francisco",        file: "app/locations/san-francisco/page.tsx",                 priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/las-vegas",            file: "app/locations/las-vegas/page.tsx",                     priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/houston",              file: "app/locations/houston/page.tsx",                       priority: 0.85, changeFreq: "monthly" },
  { path: "/locations/dallas",               file: "app/locations/dallas/page.tsx",                        priority: 0.85, changeFreq: "monthly" },

  // ── Blog (add posts here as they go live) ─────────────────────────────────
  // Dynamic [slug] route — each post's lastmod comes from its /content/blog/<slug>.tsx
  // file, so editing a post body naturally updates the sitemap on next build.
  { path: "/blog",                                         file: "app/blog/page.tsx",                                       priority: 0.8,  changeFreq: "weekly"  },
  { path: "/blog/online-ads-vs-street-ads",                file: "content/blog/online-ads-vs-street-ads.tsx",               priority: 0.8,  changeFreq: "weekly"  },
  { path: "/blog/wild-posting-vs-wheat-pasting",           file: "content/blog/wild-posting-vs-wheat-pasting.tsx",          priority: 0.8,  changeFreq: "weekly"  },
  { path: "/blog/mural-advertising-neighborhoods",         file: "content/blog/mural-advertising-neighborhoods.tsx",        priority: 0.8,  changeFreq: "weekly"  },
  { path: "/blog/mural-advertising",                       file: "content/blog/mural-advertising.tsx",                      priority: 0.8,  changeFreq: "weekly"  },
  { path: "/blog/wheat-pasting-seattle",                   file: "content/blog/wheat-pasting-seattle.tsx",                  priority: 0.8,  changeFreq: "weekly"  },
  { path: "/blog/post-no-bills",                           file: "content/blog/post-no-bills.tsx",                          priority: 0.8,  changeFreq: "weekly"  },
  { path: "/blog/wheat-pasting-lower-east-side",           file: "content/blog/wheat-pasting-lower-east-side.tsx",          priority: 0.8,  changeFreq: "weekly"  },
  { path: "/blog/wheat-pasting-williamsburg",              file: "content/blog/wheat-pasting-williamsburg.tsx",             priority: 0.8,  changeFreq: "weekly"  },
  { path: "/blog/wheat-pasting-bronx",                     file: "content/blog/wheat-pasting-bronx.tsx",                    priority: 0.8,  changeFreq: "weekly"  },
  { path: "/blog/guerrilla-marketing-nashville",           file: "content/blog/guerrilla-marketing-nashville.tsx",          priority: 0.8,  changeFreq: "weekly"  },
  { path: "/blog/guerrilla-marketing-for-startups",        file: "content/blog/guerrilla-marketing-for-startups.tsx",       priority: 0.8,  changeFreq: "weekly"  },
  { path: "/blog/knickerbocker-hoax-guerrilla-marketing",  file: "content/blog/knickerbocker-hoax-guerrilla-marketing.tsx",  priority: 0.8,  changeFreq: "weekly"  },
  { path: "/blog/are-windshield-flyers-legal",             file: "content/blog/are-windshield-flyers-legal.tsx",            priority: 0.8,  changeFreq: "monthly" },
  { path: "/blog/guerrilla-marketing-for-business",        file: "content/blog/guerrilla-marketing-for-business.tsx",       priority: 0.8,  changeFreq: "monthly" },
  { path: "/blog/how-to-make-wheat-paste",                 file: "content/blog/how-to-make-wheat-paste.tsx",                priority: 0.75, changeFreq: "monthly" },
  { path: "/blog/is-wheat-pasting-legal",                  file: "content/blog/is-wheat-pasting-legal.tsx",                 priority: 0.75, changeFreq: "monthly" },
  { path: "/blog/wheat-pasting-campaign",                  file: "content/blog/wheat-pasting-campaign.tsx",                 priority: 0.75, changeFreq: "monthly" },
  { path: "/blog/wheat-paste-recipes",                     file: "content/blog/wheat-paste-recipes.tsx",                    priority: 0.75, changeFreq: "monthly" },
  { path: "/blog/snipe-posters-vs-wheat-paste-vs-floor-decals", file: "content/blog/snipe-posters-vs-wheat-paste-vs-floor-decals.tsx", priority: 0.75, changeFreq: "monthly" },
  { path: "/blog/street-postering-tools",                  file: "content/blog/street-postering-tools.tsx",                 priority: 0.75, changeFreq: "monthly" },
  { path: "/blog/flyposting-explained",                    file: "content/blog/flyposting-explained.tsx",                   priority: 0.75, changeFreq: "monthly" },
  { path: "/blog/what-is-wheat-pasting",                   file: "content/blog/what-is-wheat-pasting.tsx",                  priority: 0.8,  changeFreq: "monthly" },
  { path: "/blog/wheat-pasting-cost",                      file: "content/blog/wheat-pasting-cost.tsx",                     priority: 0.8,  changeFreq: "monthly" },
  { path: "/blog/wheat-pasting-vs-billboards",             file: "content/blog/wheat-pasting-vs-billboards.tsx",            priority: 0.75, changeFreq: "monthly" },
  { path: "/blog/wheat-pasting-for-fashion-brands",        file: "content/blog/wheat-pasting-for-fashion-brands.tsx",       priority: 0.75, changeFreq: "monthly" },
  { path: "/blog/guerrilla-marketing-for-music",           file: "content/blog/guerrilla-marketing-for-music.tsx",          priority: 0.75, changeFreq: "monthly" },
  { path: "/blog/wheat-pasting-los-angeles",               file: "content/blog/wheat-pasting-los-angeles.tsx",              priority: 0.8,  changeFreq: "monthly" },
  { path: "/blog/wheat-pasting-new-york",                  file: "content/blog/wheat-pasting-new-york.tsx",                 priority: 0.8,  changeFreq: "monthly" },
  { path: "/blog/wheat-pasting-phoenix",                   file: "content/blog/wheat-pasting-phoenix.tsx",                  priority: 0.75, changeFreq: "monthly" },
  { path: "/blog/wheat-pasting-melrose",                   file: "content/blog/wheat-pasting-melrose.tsx",                  priority: 0.8,  changeFreq: "monthly" },
  { path: "/blog/wheat-pasting-dtla-arts-district",        file: "content/blog/wheat-pasting-dtla-arts-district.tsx",       priority: 0.8,  changeFreq: "monthly" },
  { path: "/blog/wheat-pasting-silver-lake-echo-park",     file: "content/blog/wheat-pasting-silver-lake-echo-park.tsx",    priority: 0.8,  changeFreq: "monthly" },
  { path: "/blog/guerrilla-marketing-never-out-of-style",  file: "content/blog/guerrilla-marketing-never-out-of-style.tsx", priority: 0.8,  changeFreq: "monthly" },
  { path: "/blog/nyc-fashion-week-guerrilla-marketing",    file: "content/blog/nyc-fashion-week-guerrilla-marketing.tsx",   priority: 0.8,  changeFreq: "monthly" },
  { path: "/blog/wheat-pasting-philadelphia-new-jersey",  file: "content/blog/wheat-pasting-philadelphia-new-jersey.tsx",  priority: 0.8,  changeFreq: "monthly" },
  { path: "/blog/wheat-pasting-for-musicians",            file: "content/blog/wheat-pasting-for-musicians.tsx",            priority: 0.8,  changeFreq: "monthly" },
  { path: "/blog/wheat-pasting-hollywood",                 file: "content/blog/wheat-pasting-hollywood.tsx",                priority: 0.8,  changeFreq: "monthly" },
  { path: "/blog/gta-iv-vice-city-marketing-wheat-paste",   file: "content/blog/gta-iv-vice-city-marketing-wheat-paste.tsx",  priority: 0.8,  changeFreq: "monthly" },
  { path: "/blog/how-denver-welcomed-sarah-gorden",         file: "content/blog/how-denver-welcomed-sarah-gorden.tsx",        priority: 0.8,  changeFreq: "monthly" },
  { path: "/blog/instagram-ooh-advertising",                file: "content/blog/instagram-ooh-advertising.tsx",               priority: 0.8,  changeFreq: "monthly" },
];

// ── lastmod helper ────────────────────────────────────────────────────────────

/**
 * Return the Date of the last git commit that touched any of `relFiles`.
 * Falls back to the newest file mtime, then SITE_LAUNCH.
 */
function getLastMod(relFiles: string | string[]): Date {
  const files = Array.isArray(relFiles) ? relFiles : [relFiles];

  // 1. git log — authoritative in CI (Netlify sets git history correctly)
  try {
    const iso = execSync(`git log -1 --format=%aI -- ${files.map((f) => `"${f}"`).join(" ")}`, {
      cwd: REPO_ROOT,
      encoding: "utf-8",
      timeout: 5000,
    }).trim();
    if (iso) return new Date(iso);
  } catch {
    // git not available or file has no commits yet — fall through
  }

  // 2. fs mtime — reliable on dev machines
  try {
    const mtimes = files
      .map((f) => join(REPO_ROOT, f))
      .filter((abs) => existsSync(abs))
      .map((abs) => statSync(abs).mtime.getTime());
    if (mtimes.length) return new Date(Math.max(...mtimes));
  } catch {
    // fall through
  }

  // 3. Last resort
  return new Date("2026-03-20");
}

// ── Sitemap export ────────────────────────────────────────────────────────────

// Slugs of posts currently shipped (status: "published"). Any ROUTES_META entry
// whose path is `/blog/<slug>` where <slug> is NOT in this set is filtered out —
// keeps drafts out of the public sitemap without requiring a manual sitemap edit
// every time we flip a post's status.
const PUBLISHED_BLOG_SLUGS = new Set(PUBLISHED_POSTS.map((p) => p.slug));

function isLivePath(path: string): boolean {
  const blogMatch = path.match(/^\/blog\/([^/]+)$/);
  if (!blogMatch) return true; // non-blog routes always ship
  const slug = blogMatch[1];
  return slug ? PUBLISHED_BLOG_SLUGS.has(slug) : false;
}

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES_META.filter(({ path }) => isLivePath(path)).map(
    ({ path, file, priority, changeFreq }) => ({
      url: `${BASE}${path}`,
      lastModified: getLastMod(file),
      changeFrequency: changeFreq,
      priority,
    })
  );
}
