/**
 * Blog post registry — single source of truth for every blog post's metadata,
 * consumed by:
 *   - `/app/blog/page.tsx` (hub page, CollectionPage + ItemList schema)
 *   - `/app/blog/[slug]/page.tsx` (dynamic post route, generateStaticParams)
 *   - `/app/sitemap.ts` (auto-registered; drafts filtered out of sitemap)
 *   - `/components/BlogLink.tsx` (smart cross-post links; drafts render as
 *     <strong> instead of a broken <Link>)
 *   - `/components/BlogPostLayout.tsx` related-posts rail (drafts skipped)
 *
 * Each post's long-form body component lives at
 *   `/content/blog/<slug>.tsx`
 * and is dynamically imported by the [slug] route at render time.
 *
 * ═════════════════════════════════════════════════════════════════════════════
 *                     BLOG-PUBLISH RUNBOOK  (2-step)
 * ═════════════════════════════════════════════════════════════════════════════
 * Goal: ship a new post without triggering Semrush "4xx errors",
 * "broken internal links", or "orphan page" warnings.
 *
 * STEP 1 — Draft the post
 *   a. Create `/content/blog/<slug>.tsx` exporting `tldr()` + default body
 *      component. Use <BlogLink slug="..."> instead of <Link href="/blog/...">
 *      for every cross-post reference. Draft slugs referenced from published
 *      prose auto-render as <strong> — no 4xx.
 *   b. Add a BlogPostMeta entry here with status: "draft". Post is invisible
 *      to sitemap, /blog hub, and related rails.
 *
 * STEP 2 — Publish the post
 *   a. Flip its status: "draft" → "published" in this file.
 *   b. Add one bullet to `/public/llms.txt` under "## Blog".
 *   c. Add one entry to `/app/sitemap-images.xml/route.ts` if the hero image
 *      isn't already in the sitemap.
 *   d. `npm run build` and confirm: new URL appears in /sitemap.xml, old
 *      BlogLink references in already-published posts now render as anchors.
 *
 * That's it. No other files need edits. The footer "Wheat Pasting Guide" link,
 * the /blog hub featured card, the sitemap generator, and the related-posts
 * rails all pull from PUBLISHED_POSTS automatically.
 *
 * MAINTENANCE RULE: Every cross-post reference in a blog body MUST use
 * <BlogLink slug="..."> — never a raw <Link href="/blog/...">. That rule is
 * what makes draft-before-publish safe.
 * ═════════════════════════════════════════════════════════════════════════════
 */
import { MATEO_VARGAS } from "./blogAuthor";

export type BlogSilo = "the-craft" | "strategy-roi" | "local-legal";

export const SILO_LABELS: Record<BlogSilo, { label: string; tagline: string }> = {
  "the-craft": { label: "The Craft", tagline: "How we do it" },
  "strategy-roi": { label: "Strategy & ROI", tagline: "Why brands choose it" },
  "local-legal": { label: "Local & Legal", tagline: "City by city, law by law" },
};

export interface BlogFaq {
  q: string;
  a: string;
}

export interface BlogPostMeta {
  /** URL slug — matches the file name in `/content/blog/` */
  slug: string;
  title: string;
  /** 50–60 characters, primary keyword in first 40 */
  metaTitle: string;
  /** 140–155 characters, primary keyword once */
  metaDescription: string;
  /** 1–2 sentence card excerpt shown on hub + related strips */
  excerpt: string;
  silo: BlogSilo;
  /** ISO date of first publish */
  publishedAt: string;
  /** ISO date of last meaningful content edit */
  updatedAt: string;
  /** Relative path under `/public`, used for og:image + hero. Optional — when
   *  omitted, the post renders with no hero banner and og/schema images fall
   *  back to the site default. */
  heroImage?: string;
  /** Alt text for the hero image (only needed when heroImage is set). */
  heroAlt?: string;
  /** Author — currently always Mateo Vargas, scaffolded for future contributors */
  authorSlug: string;
  /** Tags for future topic pages + emitted as `keywords` in Article JSON-LD. */
  tags: string[];
  /**
   * Word count of the prose body — emitted in Article schema's `wordCount`
   * field. Google reads this as a substantive-content signal; AI Overview
   * engines use it as one factor in passage-citation ranking. Computed by
   * `scripts/wordcount-blog.mjs` once at content-edit time, not at render.
   */
  wordCount?: number;
  /**
   * Optional schema kind. Defaults to `"article"`. Set to `"howto"` for
   * step-by-step guides ("how to make wheat paste", "wheat paste recipes")
   * so BlogPostLayout emits HowTo JSON-LD alongside Article — Google rewards
   * HowTo with rich-result eligibility on those queries.
   */
  schemaKind?: "article" | "howto";
  /** FAQs rendered at bottom of post + emitted as FAQPage JSON-LD */
  faqs: BlogFaq[];
  /** Related-post slugs rendered at end of post body */
  relatedSlugs: string[];
  /** Controls whether the post ships (sitemap + hub + [slug] route) */
  status: "published" | "draft";
  /**
   * Optional substring of `title` to render with the shiny-gold shimmer in the
   * H1. Matched case-insensitively against the title; first match wins. Leave
   * undefined to render the title plain.
   *
   * Kept optional so posts can opt in selectively — the effect is a brand
   * signature, not default chrome. Overuse flattens the impact.
   */
  titleHighlight?: string;
}

/**
 * Registry — ordered by publish date, newest first.
 * Drafts stay in this list with `status: "draft"` so they're visible in code
 * but invisible to the public route + sitemap.
 */
export const BLOG_POSTS: BlogPostMeta[] = [
  {
    slug: "instagram-ooh-advertising",
    title:
      'Even the Biggest Advertisers\' Tool, "Instagram," Is Doing OOH Advertising and Wheat Paste',
    titleHighlight: "Instagram",
    metaTitle: "Even Instagram Is Doing OOH Advertising and Wheat Paste",
    metaDescription:
      "Instagram is doing OOH advertising and wheat paste in Miami. Phantom Pasting did not run that campaign. Our Turtle Beach posters sit beside Instagram's.",
    excerpt:
      "Instagram is doing out-of-home advertising and wheat paste in Miami, and Phantom Pasting did not run that campaign. During our Turtle Beach campaign, we put some of our posters on the same wall, next to Instagram's.",
    silo: "strategy-roi",
    publishedAt: "2026-12-08",
    updatedAt: "2026-12-08",
    heroImage: "/blog/instagram-ooh-miami-construction-fence.webp",
    heroAlt:
      "Miami construction fence with Instagram posters and Turtle Beach posters at the right end",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["instagram", "ooh", "wheat-paste", "miami", "turtle-beach", "out-of-home"],
    wordCount: 544,
    faqs: [
      {
        q: "Did Phantom Pasting run the Instagram campaign?",
        a: "No. Phantom Pasting did not run the Instagram campaign. During our Turtle Beach campaign, we put some of our posters on the same wall, next to Instagram's.",
      },
      {
        q: "Is Instagram doing out-of-home advertising?",
        a: "Yes. Instagram's own posters are up on walls in Miami, which is out-of-home advertising and the same street format used for wheat paste.",
      },
      {
        q: "Why would the biggest advertisers' tool use the street?",
        a: "Because a wall reaches people who are walking through a neighborhood, not scrolling a feed. Physical posters stay up, get seen in person, and often get photographed.",
      },
    ],
    relatedSlugs: [
      "online-ads-vs-street-ads",
      "guerrilla-marketing-for-business",
      "wheat-pasting-vs-billboards",
    ],
    status: "published",
  },
  {
    slug: "how-denver-welcomed-sarah-gorden",
    title: "How Denver Welcomed Sarah Gorden",
    titleHighlight: "Sarah Gorden",
    metaTitle: "How Denver Welcomed Sarah Gorden",
    metaDescription:
      "Denver Summit FC welcomed Sarah Gorden with wheat paste grids across the city. Why a physical wall cuts through the noise of a sports signing.",
    excerpt:
      "Denver Summit FC signed Sarah Gorden and the welcome went up on the walls. Wheat paste grids put the signing at eye level, where a feed post cannot stay.",
    silo: "strategy-roi",
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    heroImage: "/blog/how-denver-welcomed-sarah-gorden-hero.webp",
    heroAlt:
      "Checkerboard wheat paste wall in Denver welcoming Sarah Gorden to Denver Summit FC, her portrait alternating with Welcome to Denver posters on brick",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["denver", "sarah-gorden", "nwsl", "wheat-paste", "sports", "denver-summit-fc"],
    wordCount: 1312,
    faqs: [
      {
        q: "Who is Sarah Gorden?",
        a: "Sarah Gorden is a veteran NWSL centerback and a Chicagoland native, the first DePaul athlete drafted to the league, in 2016. She played for the Chicago Stars / Red Stars through 2021, captained Angel City the last two seasons, and in 2026 was a Defender of the Year finalist, a Best XI Second Team pick, and a two-time Iron Woman who reached 150 NWSL appearances and helped anchor 10 shutouts.",
      },
      {
        q: "What did Denver Summit FC announce about Sarah Gorden?",
        a: "On Monday, November 30, 2026, Denver Summit FC signed her as a free agent on a three-year deal through the 2029 NWSL season. She will wear No. 23 and report in January. She joins a backline with reigning NWSL Defender of the Year Janine Sonis and five-time Iron Woman Kaleigh Kurtz. Curt Johnson is the general manager and Nick Cushing is the head coach.",
      },
      {
        q: "Why wheat paste a player signing instead of only posting it online?",
        a: "A feed post is gone by the next scroll. A wheat paste grid stays on the walk, at eye level, for as long as the paste holds. People pass it more than once, on foot, which is the frequency a sports launch needs after the announcement day is over.",
      },
      {
        q: "How does a multi-poster wheat paste grid work?",
        a: "Two or more designs repeat across a wall so the block reads as one piece from the corner and as a face and a line up close. The paste goes on the wall, the sheet goes on the paste, and the brush works from the center out. High-foot-traffic corridors are where that repetition gets read.",
      },
      {
        q: "Is wild posting different from wheat pasting?",
        a: "On the wall, no. Wild posting is the media-buying name for the same paste-and-paper format. Wheat pasting is the technique: flour-and-water paste, paper, and a brush. Phantom Pasting names the service wheat pasting.",
      },
    ],
    relatedSlugs: ["wheat-pasting-campaign", "what-is-wheat-pasting", "wheat-pasting-seattle"],
    status: "published",
  },
  {
    slug: "gta-iv-vice-city-marketing-wheat-paste",
    title: "GTA IV (Vice City) Marketing: Why Companies Piggyback on a Video Game and the Hype Behind It",
    titleHighlight: "GTA IV (Vice City)",
    metaTitle: "GTA IV (Vice City): Why Brands Piggyback",
    metaDescription:
      "GTA IV (Vice City) wheat paste marketing: wild posting lets a gaming headphone brand ride Vice City, and people tear the posters trying to keep them.",
    excerpt:
      "A big game release teaches the picture before a poster goes up. Wheat paste lets a brand with a real tie to the niche, like gaming headphones, borrow the Vice City theme. People tried to take the posters home. The paste tore them, so we put new ones up.",
    silo: "strategy-roi",
    publishedAt: "2026-11-26",
    updatedAt: "2026-11-26",
    heroImage: "/blog/gta-vice-city-wheat-paste-posters-ripped.webp",
    heroAlt: "Torn wheat paste posters for a gaming headphone brand, ripped where people tried to pull them off the wall to keep",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["gta", "vice-city", "gta-marketing", "wheat-paste", "wild-posting"],
    wordCount: 961,
    faqs: [
      {
        q: "Is wheat paste themed on GTA IV (Vice City) an official Rockstar Games campaign?",
        a: "No. The example in this post is a gaming headphone brand using the Vice City theme. Rockstar Games did not commission the posters, and the walls were not official game ads.",
      },
      {
        q: "Why does GTA marketing work as wheat paste?",
        a: "A big game release already taught people the picture. Wild posting puts a brand that belongs in that world, like gaming headphones, at eye level, where someone can actually stop and touch it. The theme does the explaining. The wall does the reminding.",
      },
      {
        q: "What is the difference between wild posting and wheat paste?",
        a: "Nothing on the wall. Wild posting is the name on a lot of briefs. Wheat paste is the medium: paper, glue, and a brush. Same posters.",
      },
      {
        q: "Why did the posters tear when people tried to take them?",
        a: "They wanted the posters as memorabilia. Wheat paste holds the paper to the wall harder than the paper holds together, so the posters tore in half instead of coming off clean. We reinstalled fresh posters over the torn ones.",
      },
      {
        q: "Does a ripped wheat paste poster ruin the campaign?",
        a: "It can do the opposite. A tear is a mark that somebody stopped and tried to keep the poster. We still reinstall, because a brand should not leave the wall half gone, but the rip itself is attention.",
      },
    ],
    relatedSlugs: ["wild-posting-vs-wheat-pasting", "wheat-pasting-campaign", "guerrilla-marketing-never-out-of-style"],
    status: "published",
  },
  {
    slug: "wheat-pasting-philadelphia-new-jersey",
    title: "Wheat Pasting in Philadelphia and New Jersey: The I-95 Corridor Field Guide",
    titleHighlight: "Philadelphia and New Jersey",
    metaTitle: "Wheat Pasting Philadelphia + New Jersey",
    metaDescription:
      "Wheat pasting in Philadelphia and New Jersey: the neighborhoods that matter, what a run costs, permits, timing, and how we put 60 jumbo posters up at The Helix in one day.",
    excerpt:
      "Philly and Jersey are one market split by a river. The Philadelphia and New Jersey neighborhoods worth pasting, what it costs, how permission works, and the one-day Nokia Bell Labs install at The Helix in New Brunswick.",
    silo: "local-legal",
    publishedAt: "2026-10-22",
    updatedAt: "2026-10-22",
    heroImage: "/blog/heroes/nokia-bell-labs-wheat-paste-installer-helix-new-brunswick-nj-hero.webp",
    heroAlt: "Phantom Pasting installer pasting 48x72 inch Nokia Bell Labs posters on the construction fence at The Helix in New Brunswick, New Jersey",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["philadelphia", "new-jersey", "pennsylvania", "jersey-city", "new-brunswick", "city-guide", "wheat-pasting", "jumbo-posters"],
    wordCount: 1312,
    faqs: [
      {
        q: "Is there a wheat pasting company in Philadelphia?",
        a: "Yes. Phantom Pasting runs wheat paste poster campaigns in Philadelphia, including Fishtown, Northern Liberties, South Street, University City, and North Broad, with the same East Coast crew that covers New Jersey and New York. Every run includes printing, install, and a time-stamped photo report.",
      },
      {
        q: "How much does wheat pasting cost in Philadelphia or New Jersey?",
        a: "About $4,000 for 50 posters, $5,800 for 100, and around $10,000 for 200, all 24x36 with printing and install included. Jumbo 48x72 posters run roughly 2.5 to 3 times a 24x36 per poster. Running both states on one trip shares the travel cost.",
      },
      {
        q: "Can one campaign cover Philadelphia, New Jersey, and New York?",
        a: "Yes. The corridor is about 90 miles, so one crew works it south to north on one brief, one agreement, and one photo report. Tours and film releases book it this way most often.",
      },
      {
        q: "Can you install on a New Jersey construction site that requires insurance?",
        a: "Yes. In October 2026 we installed 60 jumbo 48x72 posters for Nokia Bell Labs on the construction fence at The Helix in New Brunswick, with a certificate of insurance naming the property owner and manager accepted before we arrived. The whole run went up in one day.",
      },
      {
        q: "Is wheat pasting legal in Philadelphia and New Jersey?",
        a: "On surfaces where the owner or controlling party has agreed, yes. Stay off public property such as utility poles, traffic signs, and city buildings. Philadelphia's historic districts are stricter, and New Jersey towns set their own sign rules, so the wall plan is agreed in writing before install.",
      },
    ],
    relatedSlugs: ["wheat-pasting-new-york", "wheat-pasting-cost", "is-wheat-pasting-legal", "wheat-pasting-campaign"],
    status: "published",
  },
  {
    slug: "wheat-pasting-for-musicians",
    title: "Wheat Pasting for Musicians and Artists: Put Your Name on a Wall",
    titleHighlight: "Musicians and Artists",
    metaTitle: "Wheat Pasting for Musicians and Artists",
    metaDescription:
      "Phantom Pasting for Musicians and Artists: how a 25 to 50 poster run timed to a release or show reaches listeners no algorithm will, what it costs, and what goes on the poster.",
    excerpt:
      "The wall is the one channel where nobody between you and the listener takes a cut. How independent musicians and artists run a poster campaign, from Calvin Priice's New York single release: the package, the poster brief, the timing, and the three ways it goes wrong.",
    silo: "strategy-roi",
    publishedAt: "2026-09-29",
    updatedAt: "2026-09-29",
    heroImage: "/blog/heroes/calvin-priice-wheat-paste-four-poster-set-green-barricade-harlem-nyc-hero.webp",
    heroAlt: "Four Calvin Priice single-release posters wheat-pasted as a set on a green construction barricade in Harlem, New York",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["musicians", "artists", "music-marketing", "independent-artists", "wild-posting", "wheat-pasting", "new-york", "release-promo"],
    wordCount: 1385,
    faqs: [
      {
        q: "How many posters does an independent musician need for a single release?",
        a: "Usually 25 to 50. Twenty-five covers the ten blocks around one neighborhood where your listeners go out. Fifty covers two or three neighborhoods and gets the same person seeing your name more than once, which is when it sticks. A hundred is for a tour or album where you want a whole city covered.",
      },
      {
        q: "How much does wheat pasting cost for an artist?",
        a: "A 25-poster run in Los Angeles starts under two thousand dollars with printing included, and 50 posters runs around $2,800. Travel cities like New York and Nashville price a little higher. That's less than most artists spend on a single music video, and the posters stay up for weeks.",
      },
      {
        q: "What should go on a music poster for wheat pasting?",
        a: "Your name big at the top, one strong image, and one thing to do, either a QR code to the song or a date and venue. It's read from twelve feet away by someone walking, so it has to work like a billboard, not like album art. Print at 24 by 36 inches.",
      },
      {
        q: "When should posters go up before a release or show?",
        a: "Two to four days before, never the day of. The point is people have seen your name on the street before the song shows up in their feed, so the feed becomes the second impression instead of the first.",
      },
      {
        q: "Is wild posting for musicians the same as wheat pasting?",
        a: "Yes. Wild posting, wheat pasting, flyposting, and postering all describe the same street poster format. Wild posting is the agency term, wheat pasting is the crew term. Ask for a poster run and say how many and where.",
      },
    ],
    relatedSlugs: ["guerrilla-marketing-for-music", "wheat-pasting-cost", "wheat-pasting-new-york", "wheat-pasting-campaign"],
    status: "published",
  },
  {
    slug: "nyc-fashion-week-guerrilla-marketing",
    title: "NYC Fashion Week and Guerrilla Marketing: The Week Every Wall Gets Fought Over",
    titleHighlight: "Fashion Week",
    metaTitle: "NYC Fashion Week Guerrilla Marketing",
    metaDescription:
      "The runway is invitation only. The wall is not. Why fashion week is the most crowded week of the year for street advertising, how the competition really works, and why the campaigns that win run New York and Los Angeles the same week.",
    excerpt:
      "For seven days in September every label wants the same walls in SoHo, the Lower East Side, and Williamsburg, and paper that would hold for three weeks in July gets covered in three days. What the competition actually looks like from the install side, and why the smart campaigns run New York and LA the same week.",
    silo: "strategy-roi",
    publishedAt: "2026-09-13",
    updatedAt: "2026-09-29",
    heroImage: "/blog/nyc-fashion-week-asher-levine-echo-park-hero.webp",
    heroAlt: "Four Asher Levine fashion campaign posters wheat-pasted in a row on a white sticker-covered wall in Echo Park, Los Angeles",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["fashion-week", "nyfw", "fashion", "guerrilla-marketing", "new-york", "los-angeles", "wheat-pasting", "multi-city"],
    wordCount: 1358,
    faqs: [
      {
        q: "Does guerrilla marketing work during New York Fashion Week?",
        a: "Yes, but the rules change. Wall prices stay the same while poster shelf life drops from three or four weeks to about four to six days, because every brand is pasting the same blocks. Campaigns that work plan two installs during the week instead of one.",
      },
      {
        q: "Which New York neighborhoods get the most fashion week street advertising?",
        a: "SoHo along Lafayette and Broadway, the Lower East Side on Bowery, Rivington, and Ludlow, Williamsburg along Bedford Avenue, and the construction fences near the Meatpacking District show venues. Those blocks fill first and turn over fastest.",
      },
      {
        q: "Why run a fashion week campaign in Los Angeles if the shows are in New York?",
        a: "Because the customers watching the shows on their phones are in LA. Running the same creative in Los Angeles the same week gives the audience a second, physical hit after the first digital one, and LA walls hold for weeks while New York walls are gone in days.",
      },
      {
        q: "How much does a fashion week wheat paste campaign cost?",
        a: "The per-poster pricing is the same as any other week. The difference is you should budget for two waves in New York, which roughly doubles the New York poster count for the same coverage. A second city runs on normal timing and is the cheaper half of the campaign.",
      },
      {
        q: "Are the barricades around fashion week venues legal to paste?",
        a: "Most of them carry a Post No Bills stencil, which means the owner has not authorized posters and the fine goes to the brand named on the paper. A professional crew reads the barricade before pasting it and skips the ones that are marked.",
      },
    ],
    relatedSlugs: ["wheat-pasting-for-fashion-brands", "wheat-pasting-lower-east-side", "wheat-pasting-williamsburg", "wheat-pasting-los-angeles"],
    status: "published",
  },
  {
    slug: "online-ads-vs-street-ads",
    title: "Online Ads vs Street Ads: The Case for Impressions Bots Can't Fake",
    titleHighlight: "Online Ads",
    metaTitle: "Online Ads vs Street Ads: What Bots Do to Your Budget",
    metaDescription:
      "About half of internet traffic is bots and ad fraud costs advertisers tens of billions a year. The honest pros and cons of online ads versus real-world street advertising, from an install crew.",
    excerpt:
      "Roughly half of internet traffic isn't human, and a display ad counts as \"viewed\" at half its pixels for one second. A pasted poster physically exists in front of real people. The honest pro-and-con of online ads versus real-world ads — including where digital genuinely wins.",
    silo: "strategy-roi",
    publishedAt: "2026-08-10",
    updatedAt: "2026-08-10",
    heroImage: "/blog/heroes/biodance-making-a-splash-poster-wall-the-grove-los-angeles-hero.webp",
    heroAlt: "Wheat-pasted poster wall on a busy Los Angeles street, seen by real foot traffic",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["strategy", "digital-vs-physical", "ad-fraud", "online-advertising", "street-advertising"],
    wordCount: 980,
    faqs: [
      {
        q: "How much online ad spend is lost to bots and fraud?",
        a: "Industry estimates put global digital ad fraud losses in the tens of billions of dollars per year, and most measurements find that roughly half of all internet traffic is non-human — scrapers, click farms, and fraud bots that consume ad impressions no person ever sees.",
      },
      {
        q: "Do people actually look at online ads?",
        a: "Less than the dashboards imply. Average display click-through rates sit around a tenth of a percent, roughly a third of internet users run ad blockers, and the industry's own viewability standard counts an ad as \"viewed\" when half its pixels are on screen for one second.",
      },
      {
        q: "Are street ads measurable like digital ads?",
        a: "Not click-for-click. Street campaigns measure through QR codes, promo codes, branded search lift, foot-traffic changes, and photo documentation of every placement. The trade-off: measurement is indirect, but every impression is a real human on a real sidewalk.",
      },
      {
        q: "Which is cheaper, online ads or street ads?",
        a: "Digital can start with any budget, which street media can't match. But comparing real human impressions, a wheat-paste campaign runs roughly $33 to $55 per installed poster, each working a high-traffic wall around the clock for weeks — with zero spend lost to bots or blocked placements.",
      },
      {
        q: "Should brands drop online ads for street advertising?",
        a: "No — they do different jobs. Digital wins at targeting and direct response; street media wins at real-world presence, trust, and unblockable reach. The brands we install for run both: posters build the neighborhood presence, digital retargets the demand the walls create.",
      },
    ],
    relatedSlugs: ["wheat-pasting-vs-billboards", "guerrilla-marketing-for-business", "wheat-pasting-cost"],
    status: "published",
  },
  {
    slug: "wild-posting-vs-wheat-pasting",
    title: "Wild Posting vs Wheat Pasting: Two Names, One Craft",
    titleHighlight: "Wild Posting",
    metaTitle: "Wild Posting vs Wheat Pasting: Is There a Difference?",
    metaDescription:
      "Wild posting and wheat pasting are the same street-poster format. \"Wheat pasting\" names the technique, \"wild posting\" is the agency term. Who says which, what campaigns cost, and how to compare vendors.",
    excerpt:
      "Wild posting and wheat pasting are the same format: posters pasted to urban walls. \"Wheat pasting\" names the technique — the paste on the brush. \"Wild posting\" is what agencies and media buyers call the same campaigns. Where each word came from, and what actually matters when you're buying.",
    silo: "the-craft",
    publishedAt: "2026-08-10",
    updatedAt: "2026-08-10",
    heroImage: "/blog/heroes/lower-east-side-wheat-paste-layered-wall-ludlow-nyc-hero.webp",
    heroAlt: "Layered wild posting wall of wheat-pasted posters on Ludlow Street, Lower East Side, New York",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["wild-posting", "wheat-pasting", "terminology", "definition"],
    wordCount: 900,
    faqs: [
      {
        q: "What is wild posting?",
        a: "Wild posting is street-poster advertising: campaigns of posters pasted to authorized urban walls and construction barricades. It's the term agencies and media buyers use for the format that install crews call wheat pasting — the technique is identical.",
      },
      {
        q: "Is wild posting the same as wheat pasting?",
        a: "Yes. Wheat pasting names the technique (the flour-and-water paste that adheres the poster); wild posting is the media-buying trade term for the same campaigns. A wild posting agency and a wheat pasting company are selling the same service.",
      },
      {
        q: "Why is it called wild posting?",
        a: "Standardized outdoor advertising — billboards, transit, bus shelters — is bought off a rate card with fixed inventory. Pasted posters live outside that grid, \"in the wild,\" and the name stuck as agencies productized street posters for brand campaigns.",
      },
      {
        q: "Is wild posting legal?",
        a: "Authorized wild posting — posters on private walls and barricades where the owner has granted permission — is legal. Unauthorized posting is an illegal-posting offense in most US cities, and fines typically land on the brand named on the poster, not the installer.",
      },
      {
        q: "How much does a wild posting campaign cost?",
        a: "The same as wheat pasting, because it is the same service: a standard single-city campaign with 150–250 posters across 12–15 walls runs $5,000–$13,500 all-in, or roughly $33–$55 per poster installed depending on market, stock, wall mix, and documentation tier.",
      },
    ],
    relatedSlugs: ["flyposting-explained", "what-is-wheat-pasting", "wheat-pasting-cost"],
    status: "published",
  },
  {
    slug: "mural-advertising-neighborhoods",
    title: "Where Mural Advertising Works: Wynwood to Williamsburg",
    titleHighlight: "Mural Advertising",
    metaTitle: "Mural Advertising Neighborhoods | Wynwood, St. Pete, Silver Lake, Williamsburg",
    metaDescription:
      "The six districts where commissioned murals pay right now — Wynwood, St. Petersburg, Silver Lake, Echo Park, Williamsburg, and the South Bronx — from a crew that already works four of them on paper.",
    excerpt:
      "Mural advertising works where the neighborhood already reads walls as culture. Six districts lead that demand right now: Wynwood and St. Petersburg in Florida, Silver Lake and Echo Park on the West Coast, Williamsburg and the South Bronx in New York.",
    silo: "strategy-roi",
    publishedAt: "2026-07-07",
    updatedAt: "2026-07-07",
    heroImage: "/blog/heroes/steven-sued-mural-electric-snail-hero.webp",
    heroAlt: "Large-format hand-painted line-work mural by Steven Sued across a warehouse wall",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["murals", "mural-advertising", "wynwood", "st-petersburg", "silver-lake", "echo-park", "williamsburg", "south-bronx"],
    wordCount: 900,
    faqs: [
      {
        q: "Where does mural advertising work best?",
        a: "In districts where painted walls are already the neighborhood's visual language: Wynwood in Miami, St. Petersburg's Central Avenue corridor, Silver Lake and Echo Park in LA, and Williamsburg and the South Bronx in New York are the six strongest commission markets right now — arts identity, walkable corridors, and businesses that compete on atmosphere.",
      },
      {
        q: "Can I commission a mural in Wynwood?",
        a: "Yes — Wynwood is the American mural district, and a commissioned wall there is table stakes for a storefront business. Phantom's managed mural service handles the artist match, contract, prep, and payment; we've worked Wynwood's corridors on the wheat-paste side for years.",
      },
      {
        q: "Why is St. Petersburg a rising mural market?",
        a: "A decade of mural growth along Central Avenue, an annual mural festival adding new walls every year, and mural tours built into how the city markets itself — with wall costs still far below Miami's. It's the value play for a Florida business that wants a painted landmark.",
      },
      {
        q: "Can a mural and a wheat paste campaign run together?",
        a: "That's the strongest configuration in mural-ready neighborhoods: a commissioned mural as the permanent anchor at your location, with wheat paste amplification through the surrounding blocks timed to a launch. In Silver Lake, Echo Park, Williamsburg, and the Bronx we run both from the same operation.",
      },
    ],
    relatedSlugs: ["mural-advertising", "wheat-pasting-silver-lake-echo-park", "wheat-pasting-williamsburg"],
    status: "published",
  },
  {
    slug: "mural-advertising",
    title: "Mural Advertising: What a Hand-Painted Wall Does That Paper Can't",
    titleHighlight: "Mural Advertising",
    metaTitle: "Mural Advertising | Wallscapes & Hand-Painted Walls for Business",
    metaDescription:
      "Mural advertising explained by a crew that runs both paint and paper — what wallscapes and hand-painted walls cost, what they do that printed media can't, and when to combine a mural with a paste campaign.",
    excerpt:
      "Mural advertising is the oldest format on the street making the loudest comeback in it. It costs more per wall than paper and earns more per wall than anything else — months of dwell time, a photo backdrop the neighborhood adopts, and an install that is itself content.",
    silo: "strategy-roi",
    publishedAt: "2026-07-06",
    updatedAt: "2026-07-06",
    heroImage: "/blog/heroes/steven-sued-mural-boo-hero.webp",
    heroAlt: "Hand-painted street-facing mural by Steven Sued on a brick building corner",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["murals", "mural-advertising", "wallscapes", "hand-painted", "strategy", "steven-sued"],
    wordCount: 830,
    faqs: [
      {
        q: "What is mural advertising?",
        a: "Brand messaging delivered as hand-painted wall art — the modern descendant of the hand-painted billboard. Also called wallscapes or painted-wall advertising. It earns the longest dwell time of any street format, gets photographed and shared, and works one location for months or years instead of weeks.",
      },
      {
        q: "How much does mural advertising cost?",
        a: "Commissioned interior accent walls start in the low four figures; large exterior walls and high-detail work scale from there. A mural costs more per wall than a paste campaign but amortizes over months or years of continuous presence with no media renewal — for a business with a physical location, it behaves more like a renovation than an ad buy.",
      },
      {
        q: "What's the difference between a wallscape and a mural?",
        a: "Vocabulary more than craft. 'Wallscape' and 'hand-painted billboard' are the industry's names for the large-format, brand-forward commercial end; 'mural' leans art-forward. Same skill set underneath: an artist, a wall, owner authorization, and paint. We scope and manage both.",
      },
      {
        q: "Should a brand choose a mural or a wheat paste campaign?",
        a: "Depends on the job. Launching city-wide next month is a paste campaign — reach and speed across many walls. Anchoring a flagship, restaurant, or office is paint — permanence and placemaking on one wall. The strongest plays combine them: a mural at the location, paste amplification in the neighborhoods around it.",
      },
    ],
    relatedSlugs: ["wheat-pasting-vs-billboards", "guerrilla-marketing-for-business", "wheat-pasting-campaign"],
    status: "published",
  },
  {
    slug: "wheat-pasting-seattle",
    title: "Wheat Pasting in Seattle: A FIFA World Cup Campaign in the Rain",
    titleHighlight: "Seattle",
    metaTitle: "Wheat Pasting Seattle | Wild Posting That Holds in the Rain",
    metaDescription:
      "A FIFA World Cup 26 wheat paste install in Pioneer Square, in the rain — what it proves about Seattle wild posting, which neighborhoods work, and how posters survive the wet season.",
    excerpt:
      "We pasted FIFA World Cup 26 posters onto a Pioneer Square barricade in March, in the rain, a few blocks from where the matches will be played. That install is the whole argument for wheat pasting in Seattle: the rain is a technique problem, not a reason to skip the best-value walls on the West Coast.",
    silo: "local-legal",
    publishedAt: "2026-07-06",
    updatedAt: "2026-07-06",
    heroImage: "/blog/heroes/fifa-world-cup-wheat-paste-install-pioneer-square-seattle-hero.webp",
    heroAlt: "Phantom Pasting installer brushing down a FIFA World Cup 26 poster on a Pioneer Square construction barricade in Seattle",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["seattle", "pioneer-square", "pacific-northwest", "fifa-world-cup", "wheat-pasting", "wild-posting", "city-guide"],
    wordCount: 850,
    faqs: [
      {
        q: "Do you offer wheat pasting in Seattle?",
        a: "Yes — Seattle is one of our most-active Pacific Northwest markets. Wheat pasting, wild posting, and street postering are the same service here: paper posters across Pioneer Square, Capitol Hill's Pike-Pine corridor, Ballard, Fremont, and the U District, on a mix of owner-approved walls, barricades, and non-permitted spots such as old construction sites. Crews work the city year-round.",
      },
      {
        q: "Does wheat pasting work in Seattle's rain?",
        a: "Yes, with the right technique. Light rain — Seattle's default — is workable with a PVA-reinforced paste mix, which we run on every October-through-May install; a genuine downpour means rescheduling. Long-term survival comes from wall selection: barricades under overhangs and covered arcades hold four to six weeks through the wet season. We installed a World Cup campaign in Pioneer Square mid-drizzle and the wall was tight and flat by morning.",
      },
      {
        q: "Which Seattle neighborhoods are best for wild posting?",
        a: "Pioneer Square for sports, event, and game-day corridors (it feeds the stadium district on foot); Capitol Hill's Pike-Pine corridor for the creative-class and music audience; Ballard Avenue and Fremont for walkable neighborhood retail; the U District for 50K+ students during the academic year.",
      },
      {
        q: "How much does a Seattle wheat paste poster campaign cost?",
        a: "Single-neighborhood test: $3,500-$5,500 for 60-90 posters with install and photo documentation. Full-city activation across 4-5 districts: $13K-$20K. Seattle + Portland Pacific Northwest corridor briefs run $20K-$35K on a coordinated crew rotation.",
      },
    ],
    relatedSlugs: ["wheat-pasting-campaign", "wheat-pasting-new-york", "wheat-pasting-phoenix"],
    status: "published",
  },
  {
    slug: "post-no-bills",
    title: "Post No Bills: What the Most Famous Stencil in New York Actually Means",
    titleHighlight: "Post No Bills",
    metaTitle: "Post No Bills Meaning | Why the Fine Lands on the Brand",
    metaDescription:
      "\"Post No Bills\" means the owner has not authorized posters on that wall or barricade. Where the 150-year-old stencil comes from, and why the NYC fine lands on the brand named on the poster, not the crew.",
    excerpt:
      "\"Post No Bills\" means exactly what it says: that barricade's owner has not authorized posters, and the fine for ignoring it lands on whoever's name is on the paper — the brand, not the crew. The 150-year-old sign, the law behind it, and how a professional operation reads it.",
    silo: "local-legal",
    publishedAt: "2026-07-05",
    updatedAt: "2026-08-10",
    heroImage: "/blog/heroes/post-no-bills-stencil-construction-barricade-soho-nyc-hero.webp",
    heroAlt: "Post No Bills stencil on a green construction barricade under a sidewalk shed near SoHo, New York",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["post-no-bills", "legal", "nyc", "new-york", "barricades", "wild-posting", "wheat-pasting"],
    wordCount: 860,
    faqs: [
      {
        q: "What does Post No Bills mean?",
        a: "\"Bills\" is the nineteenth-century word for posters — playbills, handbills, bill posters. \"Post No Bills\" is the property owner stating that no one has permission to paste posters on that surface. The stencil dates to the 1800s, when New York property owners started painting the refusal directly onto walls and fences.",
      },
      {
        q: "Is it \"Post No Bill\" or \"Post No Bills\"?",
        a: "\"Post No Bills\" is the standard wording, but the singular \"Post No Bill\" appears on plenty of older stencils and hand-painted signs. Both mean the same thing: \"bill\" is the old word for a poster, and either version is the owner refusing permission to post on that surface.",
      },
      {
        q: "Is it illegal to paste posters on a Post No Bills barricade?",
        a: "Yes. A construction barricade is private property, and NYC Administrative Code §10-119 makes unauthorized posting unlawful. The law includes a rebuttable presumption that whoever's name or brand appears on the poster is the violator — meaning fines land on the brand printed on the paper, not the installer, and they stack per poster.",
      },
      {
        q: "Why are there posters all over Post No Bills signs anyway?",
        a: "Renegade crews ignore the sign and accept the teardown-and-fines math. Professional operations don't: authorized barricades, standing wall-rights agreements, and DOB-permitted scaffold wraps supply plenty of legal surface. The posters layered over the sign are the work of crews whose clients usually don't know where their paper went up.",
      },
      {
        q: "How do I know if a wall or barricade is authorized for posters?",
        a: "Ask the operator for the wall list and who said yes — a professional answers in writing, and every wall in a legitimate rotation has an owner who knows the crew is coming. A stenciled Post No Bills, a no-trespassing placard, or fresh anti-graffiti paint means that surface is off the map, no exceptions.",
      },
    ],
    relatedSlugs: ["is-wheat-pasting-legal", "wheat-pasting-lower-east-side", "wheat-pasting-new-york"],
    status: "published",
  },
  {
    slug: "wheat-pasting-lower-east-side",
    title: "Wheat Pasting on the Lower East Side: Manhattan's Poster Wall",
    titleHighlight: "Lower East Side",
    metaTitle: "Wheat Pasting Lower East Side | LES Wild Posting",
    metaDescription:
      "Why the Lower East Side is where Manhattan paste campaigns start — Ludlow, Orchard, Rivington wall culture, nightlife foot traffic, and what LES wild posting costs.",
    excerpt:
      "The Lower East Side is the most poster-literate neighborhood in America — walls that have carried show flyers, gallery cards, and brand campaigns in unbroken layers since the punk era. Here's where the walls are, what they cost, and why the LES is the first neighborhood we quote for Manhattan.",
    silo: "local-legal",
    publishedAt: "2026-07-05",
    updatedAt: "2026-07-05",
    heroImage: "/blog/heroes/lower-east-side-wheat-paste-poster-wall-bowery-dusk-nyc-hero.webp",
    heroAlt: "Burberry wheat paste poster campaign on a lot fence at the Bowery edge of the Lower East Side at dusk",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["lower-east-side", "les", "manhattan", "new-york", "nyc", "wheat-pasting", "wild-posting", "city-guide"],
    wordCount: 840,
    faqs: [
      {
        q: "Do you offer wild posting on the Lower East Side?",
        a: "Yes — the LES is the first neighborhood we quote for Manhattan campaigns. Wild posting, wheat pasting, and flyposting are the same service here: paper posters across Ludlow, Orchard, Essex, Rivington, and Stanton, on a mix of owner-approved walls and non-permitted street spots. Installs run overnight. The proof-of-install report, with GPS-logged photos, lands within 7 business days.",
      },
      {
        q: "Why is the Lower East Side the best wild posting neighborhood in Manhattan?",
        a: "Fifty years of unbroken wall culture and an audience that reads posters as a reflex. The compact Ludlow-Orchard-Rivington grid concentrates nightlife foot traffic at reading pace from happy hour to 4 a.m., and the gallery circuit adds a second daytime audience on the same blocks. Luxury, beauty, and music brands all paste the same ten blocks for a reason.",
      },
      {
        q: "How much does a Lower East Side poster campaign cost?",
        a: "LES campaigns fall under our single-neighborhood NYC pricing: $4,500-$8,500 for 80-120 posters with overnight install and photo documentation. LES + Williamsburg is the most-booked two-neighborhood configuration — one crew night covers both sides of the river on combined pricing.",
      },
      {
        q: "How long do wheat paste posters last on the LES?",
        a: "Side-street walls under overhangs hold 8-10 weeks — among the longest-lasting in Manhattan. High-turnover corridors like Ludlow move faster; on those walls freshness matters more than longevity, and campaigns are timed accordingly. Summer humidity shortens all NYC paste windows slightly.",
      },
    ],
    relatedSlugs: ["wheat-pasting-new-york", "wheat-pasting-williamsburg", "wheat-pasting-bronx"],
    status: "published",
  },
  {
    slug: "wheat-pasting-bronx",
    title: "Wheat Pasting in the Bronx: The Borough That Invented the Poster Wall",
    titleHighlight: "Bronx",
    metaTitle: "Wheat Pasting Bronx",
    metaDescription:
      "The Bronx has read walls for fifty years — party flyers, club posters, hip-hop promo culture. Where to paste from The Hub to Fordham Road, and why brands that come north own the wall.",
    excerpt:
      "The Bronx has been postering itself for fifty years — party flyers and club posters layered under every scaffold since before hip-hop had a name. Most brands never paste north of 96th Street, which is exactly why the ones that do own the wall.",
    silo: "local-legal",
    publishedAt: "2026-07-02",
    updatedAt: "2026-07-02",
    heroImage: "/blog/heroes/mott-haven-wheat-paste-posters-scaffolding-south-bronx-hero.webp",
    heroAlt: "Club and event posters layered under sidewalk scaffolding near The Hub in the South Bronx, New York",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["bronx", "south-bronx", "mott-haven", "new-york", "nyc", "wheat-pasting", "wild-posting", "city-guide"],
    wordCount: 820,
    faqs: [
      {
        q: "Where in the Bronx gets the most foot traffic for a poster campaign?",
        a: "The Hub — 149th Street and Third Avenue — is the borough's Times Square, with the 2 and 5 trains feeding it all day. Fordham Road is the biggest retail corridor with some of the highest pedestrian counts in the city outside Manhattan, and 161st Street around Yankee Stadium surges on the eighty-plus home game days a year.",
      },
      {
        q: "Why paste the Bronx instead of Manhattan or Brooklyn?",
        a: "Less competition and more culture. Most brands never paste north of 96th Street, so a wall at The Hub or on Fordham Road isn't fighting forty other posters for attention. Wall rates run below Manhattan and prime Brooklyn, and the borough has read posters as culture since the party-flyer era that birthed hip-hop.",
      },
      {
        q: "Is wheat pasting legal in the Bronx?",
        a: "NYC enforces unlawful posting on public property. Our Bronx runs mix owner-approved walls and coordinated construction barricades with non-permitted spots such as abandoned buildings and old construction sites. Enforcement pressure is lower than Midtown. Permission-only is available if you ask.",
      },
      {
        q: "What's the Mott Haven opportunity for brands?",
        a: "Mott Haven is doing what Williamsburg did twenty years ago — waterfront rezoning, new residential towers, galleries and coffee shops moving in below 149th Street. New construction means a steady supply of fresh plywood barricades, and early-mover brands get walls the neighborhood hasn't seen claimed before.",
      },
    ],
    relatedSlugs: ["wheat-pasting-new-york", "wheat-pasting-williamsburg", "guerrilla-marketing-for-music"],
    status: "published",
  },
  {
    slug: "wheat-pasting-williamsburg",
    title: "Wheat Pasting in Williamsburg: Brooklyn's Best Poster Real Estate",
    titleHighlight: "Williamsburg",
    metaTitle: "Wheat Pasting Williamsburg",
    metaDescription:
      "Why Williamsburg is where NYC brands paste first — Bedford Ave foot traffic, a phone-out creative crowd, and construction barricades that make Brooklyn's best poster real estate.",
    excerpt:
      "Williamsburg is where we paste NYC first — Bedford Avenue foot traffic, an audience that came to Brooklyn to be seen, and a neighborhood under permanent construction that turns plywood barricades into the best poster real estate in the city.",
    silo: "local-legal",
    publishedAt: "2026-07-01",
    updatedAt: "2026-07-01",
    heroImage: "/blog/heroes/williamsburg-wheat-paste-poster-wall-brooklyn-hero.webp",
    heroAlt: "Wheat paste poster wall on a Williamsburg brick building in Brooklyn, New York",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["williamsburg", "brooklyn", "new-york", "nyc", "wheat-pasting", "wild-posting", "city-guide"],
    wordCount: 790,
    faqs: [
      {
        q: "Where in Williamsburg gets the most foot traffic for a poster campaign?",
        a: "Bedford Avenue between the L train stop and Metropolitan is the dense retail-and-nightlife core — walkable, phone-out, the walls that get photographed and reposted. The blocks toward Kent Avenue and the Domino Park waterfront add bigger walls, murals, and construction barricades. Two zones, two audiences, one neighborhood.",
      },
      {
        q: "Why paste Williamsburg for a New York launch?",
        a: "It concentrates the young creative, fashion, and music audience a brand wants to reach first, at walking pace. And constant construction means a steady supply of fresh plywood barricades — blank walls the developers build for you. It's the neighborhood where NYC paste campaigns start.",
      },
      {
        q: "Is wheat pasting legal in Williamsburg and Brooklyn?",
        a: "On owner-authorized walls and permitted construction barricades, yes. NYC enforces unlawful posting on public property. Our Williamsburg runs mix those surfaces with non-permitted spots such as abandoned buildings and old construction sites. Permission-only is available if you ask.",
      },
      {
        q: "How long do wheat paste posters last in Brooklyn?",
        a: "It depends on the wall and the season. Shaded brick on a side street holds for weeks; a sun-and-salt-air waterfront barricade is a shorter, louder play. Brooklyn winters and East River summer humidity both affect paste, so we adjust the recipe and timing accordingly.",
      },
    ],
    relatedSlugs: ["wheat-pasting-new-york", "wheat-pasting-los-angeles", "guerrilla-marketing-for-music"],
    status: "published",
  },
  {
    slug: "guerrilla-marketing-nashville",
    title: "Guerrilla Marketing in Nashville: A Walking City Built for Street Campaigns",
    titleHighlight: "Nashville",
    metaTitle: "Guerrilla Marketing Nashville",
    metaDescription:
      "Why Nashville's downtown foot traffic and music scene make it one of the best US cities for street campaigns — a Luke Borchelt stencil + snipe run, block by block.",
    excerpt:
      "Downtown Nashville is a walking city now — captive foot traffic, a music crowd that's already listening, and three audiences reachable on foot in one night. A 40-stencil, 40-snipe run for Luke Borchelt's “Water Town.”",
    silo: "local-legal",
    publishedAt: "2026-06-27",
    updatedAt: "2026-06-27",
    heroImage: "/blog/heroes/luke-borchelt-water-town-sticker-snipe-bridgestone-arena-nashville-hero.webp",
    heroAlt: "Water Town by Luke Borchelt sticker snipe on a pole by Bridgestone Arena with a crowd crossing in downtown Nashville",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["nashville", "tennessee", "music", "guerrilla-marketing", "stencils", "snipes", "city-guide"],
    wordCount: 660,
    faqs: [
      {
        q: "Does street marketing actually work in Nashville?",
        a: "It's one of the best US cities for it. Downtown is dense and walkable — Broadway, the bar district, and the blocks around Bridgestone Arena put a few hundred people on foot per light cycle, mostly visitors who came for music and are looking for the next thing. Stencils at their feet and snipes at eye level get read, not scrolled past.",
      },
      {
        q: "Where in Nashville gets the most foot traffic for a campaign?",
        a: "Broadway between 1st and 5th is the densest stretch, plus the blocks around Bridgestone Arena, Church Street, and Demonbreun. For runners and walkers, the Cumberland River Greenway and the John Seigenthaler pedestrian bridge add a different daytime crowd. We route stencils and snipes to hit several of these in a single night.",
      },
      {
        q: "Why use stencils and snipes for a music release instead of just digital?",
        a: "A song lives or dies on first-week listens. Stencils and snipes physically place the artist in front of the exact crowd that's already in a listening mood, with a QR code straight to the stream — for a fraction of a digital push, and in spots a billboard can't reach. We documented every placement with a GPS pin and a daylight photo.",
      },
      {
        q: "How long do chalk stencils last in Nashville?",
        a: "Chalk spray is temporary by design — usually days to a couple of weeks depending on weather and foot traffic. Nashville's summer humidity can soften a run, so we pull a test stencil and check it the next day before committing the whole route.",
      },
    ],
    relatedSlugs: ["guerrilla-marketing-for-music", "wheat-pasting-new-york", "guerrilla-marketing-never-out-of-style"],
    status: "published",
  },
  {
    slug: "wheat-pasting-hollywood",
    title: "Wheat Pasting in Hollywood: Two Audiences, One Awards Season",
    titleHighlight: "Hollywood",
    metaTitle: "Wheat Pasting Hollywood",
    metaDescription:
      "How we run Hollywood — venue corridors vs. Hollywood Blvd tourists, awards-season pricing, preservation-zone permits, and the film-shoot mistake that costs walls.",
    excerpt:
      "Hollywood never stopped postering — the venue corridors have been papered for decades. Where the audiences split, what awards season does to wall prices, and the one mistake that costs brands a wall mid-campaign.",
    silo: "local-legal",
    publishedAt: "2026-06-12",
    updatedAt: "2026-06-12",
    heroImage: "/blog/heroes/show-flyer-pole-snipes-hollywood-los-angeles-hero.webp",
    heroAlt: "Utility pole layered with show flyers and snipes on a sunny Hollywood side street",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["hollywood", "los-angeles", "la", "music", "awards-season", "city-guide"],
    wordCount: 1105,
    faqs: [
      {
        q: "Does street postering work in Hollywood or is it just tourists?",
        a: "Both, and that's the point. Hollywood Blvd delivers tourist volume that photographs everything in sight, while the Sunset and venue corridors reach the locals who actually line up for shows. The neighborhood's poles and walls have absorbed promoter paper for decades because it keeps working.",
      },
      {
        q: "How much do Hollywood wheat pasting walls cost?",
        a: "Standard walls run $150–$300 a slot, with Blvd-adjacent premium placements above that. During awards season (January through the Oscars), premium walls jump past $450 and the best inventory books out in December.",
      },
      {
        q: "What's different about wheat pasting during awards season?",
        a: "It's Hollywood's fashion week. Studios and streamers book walls for for-your-consideration campaigns, prices climb, scaffold wraps need DBS permits with 2–4 week lead times, and film-shoot lockdowns can outrank poster placements — we check the film-permit calendar before locking any wall.",
      },
      {
        q: "Is wheat pasting legal in Hollywood?",
        a: "On owner-authorized walls, yes — same as the rest of LA. The wrinkle is that parts of Hollywood sit inside historic preservation zones where permits add lead time, and the boundaries run through the middle of blocks. We map placements against the zones during the scout.",
      },
      {
        q: "Should my campaign run Hollywood Blvd or the Sunset venue blocks?",
        a: "Depends who it's for. The Blvd buys sheer visibility and a backdrop that reads 'Hollywood' in every repost. Sunset and the venue blocks reach show-goers and the under-35 nightlife crowd — the right call for music drops and culture brands, usually at a lower cost per engaged eyeball.",
      },
    ],
    relatedSlugs: ["wheat-pasting-los-angeles", "wheat-pasting-melrose", "guerrilla-marketing-for-music"],
    status: "published",
  },
  {
    slug: "wheat-pasting-silver-lake-echo-park",
    title: "Wheat Pasting in Silver Lake & Echo Park: The East-Side Creative Belt",
    titleHighlight: "Silver Lake & Echo Park",
    metaTitle: "Wheat Pasting Silver Lake & Echo Park",
    metaDescription:
      "LA's east-side creative belt corridor by corridor — Sunset Junction to Echo Park Lake. Wall pricing, show-poster culture, stucco notes, and when the east side wins.",
    excerpt:
      "Silver Lake and Echo Park are LA's east-side creative belt — cheaper walls than Melrose, a denser under-30 audience, and a show-poster heritage that makes wheat paste read as native. The corridor breakdown, pricing, and creative rules.",
    silo: "local-legal",
    publishedAt: "2026-06-11",
    updatedAt: "2026-06-11",
    heroImage: "/blog/heroes/street-level-cafe-wheat-paste-posters-echo-park-los-angeles-hero.webp",
    heroAlt: "Wheat paste show posters layered on a boarded storefront beside Street Level Café on LA's east side",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["silver-lake", "echo-park", "los-angeles", "la", "east-side", "music", "city-guide"],
    wordCount: 1020,
    faqs: [
      {
        q: "Why run wheat pasting in Silver Lake and Echo Park?",
        a: "The east side has LA's densest under-30 creative audience and a show-poster culture that's papered Sunset Boulevard for decades, so paste reads as native rather than intrusive. Walls cost $120–$250 a slot — the best value-per-eyeball in the city for music and culture brands.",
      },
      {
        q: "Which east-side corridors work best?",
        a: "Sunset Junction in Silver Lake for coffee and boutique foot traffic, the Sunset spine through Echo Park (Echo Park Ave to Glendale) for venue and record-store culture, and Alvarado to Echo Park Lake for grid plays that mix pedestrian and drive-by reach.",
      },
      {
        q: "How much does an east-side campaign cost?",
        a: "Wall rights run $150–$250 at Sunset Junction, $120–$220 on the Echo Park spine, and $120–$180 toward the lake. A standard configuration pairing one east-side corridor with Melrose runs $5,500–$9,000 for 140–180 posters.",
      },
      {
        q: "What surfaces do Silver Lake and Echo Park walls have?",
        a: "Mostly stucco, which eats thin paste — we run 10–15% more flour and a heavier first coat for a 6–8 week hold. Boarded storefronts give smooth, fast grid installs, and pockets of painted brick around Sunset Junction hold 6–10 weeks.",
      },
      {
        q: "When should a campaign choose the east side over Melrose?",
        a: "When the audience is music-led, indie, or under 30 — Echo Park venue traffic buys tickets, and gig-poster culture means people actually read walls. Choose Melrose when the campaign needs streetwear signal and retail foot traffic; most LA runs pair both.",
      },
    ],
    relatedSlugs: ["wheat-pasting-los-angeles", "wheat-pasting-dtla-arts-district", "guerrilla-marketing-for-music"],
    status: "published",
  },
  {
    slug: "guerrilla-marketing-never-out-of-style",
    title: "Why Guerrilla Marketing Will Never Go Out of Style",
    titleHighlight: "Never",
    metaTitle: "Guerrilla Marketing Won't Go Out of Style",
    metaDescription:
      "Algorithms throttle reach, CPMs climb, AI answers swallow the click — but a wall has no middleman. Why real-world advertising works as hard as digital in 2026.",
    excerpt:
      "Digital visibility keeps getting intermediated — algorithms, rising ad costs, AI answers that swallow the click. A poster on a wall is the one format nothing sits between. Why the street is the last unskippable medium, with the math to back it.",
    silo: "strategy-roi",
    publishedAt: "2026-06-11",
    updatedAt: "2026-06-11",
    heroImage: "/blog/heroes/wheat-paste-poster-wall-sidewalk-pedestrians-los-angeles-hero.webp",
    heroAlt: "Pedestrians passing a wheat paste poster wall along a sunny Los Angeles sidewalk with palm trees",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["guerrilla-marketing", "strategy", "ooh", "digital-vs-physical", "visibility", "ai-search"],
    wordCount: 961,
    faqs: [
      {
        q: "Is guerrilla marketing still effective in 2026?",
        a: "More than ever. Every digital channel keeps adding intermediaries — algorithms, auctions, AI answer boxes — that raise the cost of reaching a human. A street campaign has no middleman: every person who walks past sees it at full size, and the wall keeps working for 4–10 weeks per install.",
      },
      {
        q: "Does real-world advertising work as well as digital ads?",
        a: "It works differently and compounds with digital. A wall delivers unskippable walking-pace attention, weeks of free frequency, and neighborhood-level targeting by revealed behavior — and the best street campaigns get photographed and reposted, feeding the very social channels brands pay for.",
      },
      {
        q: "How does AI search change street marketing?",
        a: "It strengthens the case. As AI answers swallow clicks that used to reach websites, unmediated attention becomes scarcer and more valuable. An AI can summarize a webpage; it can't summarize a wall a person walks past on the way to coffee.",
      },
      {
        q: "Can you measure a guerrilla marketing campaign?",
        a: "Yes — QR codes give per-wall scan attribution, geo-fenced promo codes tie redemptions to neighborhoods, photo documentation proves delivery, and branded-search and social-mention spikes show up reliably during install weeks on campaigns of any real size.",
      },
      {
        q: "Why hasn't wheat pasting gone out of style?",
        a: "Formats die when attention or economics break, and street media has lost neither: foot traffic in creative-class neighborhoods keeps growing while wall costs have stayed roughly flat for a decade. Every shift that weakens digital — ad fatigue, privacy rules, AI answers — pushes value back to the unmediated channel.",
      },
    ],
    relatedSlugs: ["guerrilla-marketing-for-business", "wheat-pasting-vs-billboards", "guerrilla-marketing-for-startups"],
    status: "published",
  },
  {
    slug: "wheat-pasting-dtla-arts-district",
    title: "Wheat Pasting in DTLA's Arts District: The Gallery-Wall Corridor",
    titleHighlight: "Arts District",
    metaTitle: "Wheat Pasting DTLA Arts District",
    metaDescription:
      "The densest gallery-wall corridor in LA — Arts District zones, wall-rights pricing, surfaces that hold, and when downtown beats Melrose for a paste campaign.",
    excerpt:
      "The DTLA Arts District is the densest gallery-wall corridor in Los Angeles — lower foot traffic than Melrose, higher per-capita influence. The working zones, wall pricing, and when downtown is the right anchor for an LA campaign.",
    silo: "local-legal",
    publishedAt: "2026-06-10",
    updatedAt: "2026-06-10",
    heroImage: "/blog/heroes/dont-fall-off-wheat-paste-street-view-la-hero.webp",
    heroAlt: "Don't Fall Off wheat paste poster wall — street view, downtown Los Angeles",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["dtla", "arts-district", "los-angeles", "la", "downtown", "city-guide"],
    wordCount: 1013,
    faqs: [
      {
        q: "Why run a wheat pasting campaign in the DTLA Arts District?",
        a: "It's the densest gallery-wall and mural corridor in LA, so paste lands in a context that already reads as art. The audience is smaller than Melrose but heavier in influence — gallery owners, stylists, editors, and press — which makes it the right anchor for art-led, fashion-led, and event-tied campaigns.",
      },
      {
        q: "How much do Arts District walls cost?",
        a: "Wall rights run $150–$350 per slot in the Arts District core, $120–$250 around Row DTLA and the Produce District, and $100–$200 on viaduct and underpass runs. Broadway's historic core runs $200–$400 plus permit lead time. A DTLA-anchored activation with one west-side corridor runs roughly $6,000–$11,000.",
      },
      {
        q: "Is wheat pasting legal in downtown LA?",
        a: "Yes on owner-authorized private-property walls, same as the rest of LA. The downtown-specific exceptions are the Broadway historic preservation zone, which can need DBS permits with 2–4 week lead times, and government-adjacent blocks near City Hall and the federal courthouse, which we route around entirely.",
      },
      {
        q: "What surfaces do DTLA walls have and how long do posters last?",
        a: "Old porous brick in the Arts District core holds 6–10 weeks with a two-coat application. Plywood construction barriers install fast and clean but come down with the scaffolding. Patched concrete on viaduct runs needs a heavier flour mix to avoid bubbling.",
      },
      {
        q: "Should I run DTLA instead of Melrose?",
        a: "Run DTLA when the campaign needs art-world context, press pickup, or large-format scale — downtown takes 12–16 unit grids naturally. Run Melrose when it needs retail foot traffic and streetwear signal. Most LA campaigns pair both: an Arts District anchor plus a west-side corridor.",
      },
    ],
    relatedSlugs: ["wheat-pasting-los-angeles", "wheat-pasting-melrose", "wheat-pasting-campaign"],
    status: "published",
  },
  {
    slug: "wheat-pasting-melrose",
    title: "Wheat Pasting on Melrose Avenue: A Wall-by-Wall Guide",
    titleHighlight: "Melrose",
    metaTitle: "Wheat Pasting Melrose Avenue (LA)",
    metaDescription:
      "Melrose Ave between Fairfax and La Brea is the highest-signal wheat pasting corridor in the US. Wall-by-wall slots, foot traffic, pricing, and how to book it.",
    excerpt:
      "Melrose Avenue between Fairfax and La Brea is the single highest-signal wheat pasting corridor in the US. Here's the wall-by-wall breakdown — slot counts, foot-traffic numbers, pricing, and how to book the corridor before your launch.",
    silo: "local-legal",
    publishedAt: "2026-06-08",
    updatedAt: "2026-06-08",
    heroImage: "/blog/heroes/biodance-making-a-splash-wheat-paste-storefront-night-los-angeles-hero.webp",
    heroAlt: "Biodance wheat paste posters on a storefront wall at night in Los Angeles beside graffiti",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["melrose", "los-angeles", "la", "fairfax", "streetwear", "city-guide"],
    wordCount: 1180,
    faqs: [
      {
        q: "Why is Melrose Avenue the best street for wheat pasting in LA?",
        a: "Melrose between Fairfax and La Brea carries the highest-intent foot traffic of any street-media corridor in the US — a walking, content-shooting audience pointed directly at retail walls. Supreme, Fear of God, Palace, and Aimé Leon Dore all ran major activations here, and the corridor has anchored streetwear for three decades.",
      },
      {
        q: "How much does a Melrose wheat pasting campaign cost?",
        a: "Wall rights run $250–$500+ per slot in the Fairfax–Spaulding hype core, $180–$300 in the boutique belt, and $150–$250 toward La Brea. A first 80-poster test across the core runs roughly $4,000–$6,000 including the proof-of-install report within 7 business days.",
      },
      {
        q: "How far in advance do I need to book Melrose walls?",
        a: "Plan on 10–14 business days from final art approval for a standard run; the best walls book weeks ahead around fashion week, awards season, and major drop calendars. We scout the corridor, hold walls against your creative, then print.",
      },
      {
        q: "Is wheat pasting legal on Melrose?",
        a: "Owner-authorized private walls are legal, and Melrose sits outside the historic-preservation zones that complicate parts of Hollywood and downtown. Our runs mix those walls with non-permitted spots such as abandoned buildings and old construction sites, unless you ask for a permission-only route. LAPD does not spend its time on clean commercial paper. Scaffold wraps are the exception and need DBS permits.",
      },
      {
        q: "Which part of Melrose should my brand run?",
        a: "Match the zone to the brand: the Fairfax–Spaulding hype core for streetwear drops, the Spaulding–Gardner boutique belt for lifestyle and DTC, and the Gardner–La Brea transition for grid plays and drive-by reach. Fit beats price — the wrong cheap wall hurts a launch more than the right premium one helps it.",
      },
    ],
    relatedSlugs: ["wheat-pasting-los-angeles", "wheat-pasting-campaign", "is-wheat-pasting-legal"],
    status: "published",
  },
  {
    slug: "guerrilla-marketing-for-startups",
    title: "Guerrilla Marketing for Tech & DTC Startups",
    titleHighlight: "Startups",
    metaTitle: "Guerrilla Marketing for Startups",
    metaDescription:
      "Rising CAC killing your growth? How tech and DTC startups use wheat paste, snipes, and QR-tagged street campaigns to launch and acquire users below digital CPMs.",
    excerpt:
      "Startups live and die on attention, and paid acquisition keeps getting more expensive. Wheat paste, snipes, and QR campaigns give a startup a physical, photographable presence in the exact neighborhoods where early adopters actually walk.",
    silo: "strategy-roi",
    publishedAt: "2026-06-06",
    updatedAt: "2026-06-06",
    heroImage: "/blog/heroes/dont-fall-off-wheat-paste-wall-closeup-hero.webp",
    heroAlt: "Don't Fall Off wheat paste poster wall takeover on a sunny Los Angeles street corner",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["startups", "dtc", "tech", "user-acquisition", "guerrilla-marketing", "strategy"],
    wordCount: 1290,
    faqs: [
      {
        q: "Why should a startup use guerrilla marketing instead of paid ads?",
        a: "Paid social and search CPMs climb every year while a paste wall in the right neighborhood reaches every person who walks past it for a fraction of the cost — and gets photographed and reposted by the exact early adopters you're targeting. Startups also have the sharp, weird single idea that street marketing rewards most.",
      },
      {
        q: "Can street marketing be measured like a digital campaign?",
        a: "Yes. Put a unique, UTM-tagged QR code on every wall and pole, track scans by location and time, and reconcile installs against spend the same way you would a Meta campaign. QR-tagged snipe campaigns deliver per-wall scan-to-install attribution that billboards can't.",
      },
      {
        q: "How much does a startup street campaign cost?",
        a: "Pre-seed launches run $2,500–$4,000 for one neighborhood of snipes plus QR stickers. A seed launch wall runs $3,500–$6,500. A Series A credibility play across 2–3 cities runs $12K–$28K, and growth-stage saturation across 4–6 cities runs $35K–$80K.",
      },
      {
        q: "Which cities matter most for startup campaigns?",
        a: "San Francisco (founder/investor density), Los Angeles (consumer, DTC, creator economy), New York (fintech, media, B2B), and Austin (relocation hub + SXSW) carry most startup street spend. The rule: paste where your user walks, not where rent is highest.",
      },
      {
        q: "What's the most common mistake startups make with street marketing?",
        a: "Pasting where rent is high instead of where users actually are — neighborhood signal beats foot-traffic volume every time. The runners-up: putting the whole pitch on one poster, using no QR (or pointing it at a cluttered homepage), and skipping photo documentation.",
      },
    ],
    relatedSlugs: ["guerrilla-marketing-for-business", "wheat-pasting-vs-billboards", "wheat-pasting-cost"],
    status: "published",
  },
  {
    slug: "knickerbocker-hoax-guerrilla-marketing",
    title: "The Knicks, the Finals, and the 1809 Hoax That Invented Guerrilla Marketing",
    metaTitle: "How the Knicks Got Their Name (1809 Hoax)",
    metaDescription:
      "The New York Knicks are in the 2026 NBA Finals — and their name comes from an 1809 marketing hoax that arguably invented guerrilla marketing. The wild story.",
    excerpt:
      "The Knicks are in the 2026 NBA Finals — and their name traces back to one of the first guerrilla marketing campaigns in history: Washington Irving's 1809 fake missing-person hoax. Here's the story, and why the same playbook still owns the streets.",
    silo: "strategy-roi",
    publishedAt: "2026-06-04",
    updatedAt: "2026-06-04",
    // heroImage intentionally omitted — custom photo coming; renders with no hero banner for now.
    authorSlug: MATEO_VARGAS.slug,
    tags: ["guerrilla-marketing", "history", "new-york", "knicks", "knickerbocker"],
    wordCount: 821,
    titleHighlight: "Invented Guerrilla Marketing",
    faqs: [
      {
        q: "Why are the New York Knicks called the Knicks?",
        a: "\"Knicks\" is short for \"Knickerbockers.\" The name traces to Diedrich Knickerbocker, a fictional Dutch historian invented by Washington Irving to promote his 1809 book A History of New York. \"Knickerbocker\" became shorthand for New York itself, and when the city got a pro basketball team in 1946 it took the name — the New York Knickerbockers, shortened to the Knicks.",
      },
      {
        q: "Did Washington Irving really fake a missing person to sell a book?",
        a: "Yes. In October 1809 he planted newspaper notices in the New York Evening Post claiming an elderly historian named Diedrich Knickerbocker had gone missing, then a follow-up that his unpaid landlord would sell a manuscript the man left behind. The public got invested; some officials reportedly offered a reward. It was a hoax — Knickerbocker never existed — and the book published weeks later was an instant hit.",
      },
      {
        q: "Is the Knickerbocker hoax the first guerrilla marketing campaign?",
        a: "It's one of the earliest and most-cited examples in American history. Guerrilla marketing means creating buzz through unconventional, physical, attention-grabbing tactics rather than paid ads — and Irving's 1809 stunt did exactly that: a public, irresistible story engineered to make a whole city talk, with no media budget.",
      },
      {
        q: "What was A History of New York about?",
        a: "It was a satirical, comic history of New York's Dutch colonial era, written under the Knickerbocker pseudonym and published December 6, 1809. Its success made Washington Irving — later author of Rip Van Winkle and The Legend of Sleepy Hollow — the most famous American writer of his time.",
      },
      {
        q: "What can modern brands learn from the Knickerbocker hoax?",
        a: "That physical, unmissable, talkable marketing beats interruption. Irving used a newspaper hoax; today brands use wheat paste, snipes, stencils, and street stunts. The medium changed, but the playbook — show up where attention already lives, in the real world, and give people something worth sharing — hasn't.",
      },
    ],
    relatedSlugs: ["guerrilla-marketing-for-business", "guerrilla-marketing-for-music", "wheat-pasting-new-york"],
    status: "published",
  },
  {
    slug: "are-windshield-flyers-legal",
    title: "Are Windshield Flyers Legal? A City-by-City Guide",
    metaTitle: "Are Windshield Flyers Legal? City Guide",
    metaDescription:
      "Are windshield flyers legal? It varies by city. What actually happens placing flyers on parked cars vs. hand-to-hand handbilling — from a street-team crew.",
    excerpt:
      "Windshield flyers and hand-to-hand handbilling live in two different legal worlds. Here's how flyering actually plays out — public sidewalks vs. private lots, anti-litter rules, and who's liable — from a crew that runs it across LA and beyond.",
    silo: "local-legal",
    publishedAt: "2026-06-01",
    updatedAt: "2026-06-01",
    heroImage: "/blog/are-windshield-flyers-legal.jpg",
    heroAlt: "Phantom Pasting flyer tucked under a windshield wiper on a parked car in Los Angeles",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["legal", "compliance", "flyering", "windshield-flyers", "handbilling"],
    wordCount: 1051,
    faqs: [
      {
        q: "Is it illegal to put flyers on car windshields?",
        a: "It depends on the city and the property. Many US cities have a 'handbill on vehicle' ordinance that prohibits placing commercial flyers on parked cars, and even where none exists, a loose flyer that blows off becomes litter the placer can be cited for. Private lots also require the owner's permission. Hand-to-hand distribution on public sidewalks is far more protected.",
      },
      {
        q: "Is putting flyers on cars considered littering?",
        a: "Often, yes — that's the most common legal hook cities use. A flyer that ends up on the ground triggers anti-litter enforcement, and the person who placed it is liable. Tucking flyers securely under the wiper (never loose on the glass) is both a compliance practice and a litter-prevention one.",
      },
      {
        q: "Is hand-to-hand flyering (handbilling) legal?",
        a: "Broadly, yes. Handing leaflets to willing people on a public sidewalk is protected First Amendment activity — the Supreme Court struck down outright handbill bans in the 1930s. Cities can still impose reasonable time, place, and manner rules (no blocking doorways, no aggressive solicitation) and hold distributors responsible for litter.",
      },
      {
        q: "Can you put flyers on cars in a private parking lot?",
        a: "Only with the property owner's permission. Shopping-center, mall, and managed lots are private property — the owner's rules govern, and most prohibit flyering without consent. 'No soliciting' or 'no handbills' signage is a hard stop, and there's no First Amendment protection on private property.",
      },
      {
        q: "Do you need a permit to distribute flyers?",
        a: "For casual hand-to-hand distribution on public sidewalks, usually not — but organized distribution in certain zones, events, or transit areas can require a permit, and rules vary by city. A professional crew checks each market's handbill and anti-litter code before running a route.",
      },
      {
        q: "Who is liable if a flyer campaign violates city code — the brand or the crew?",
        a: "In practice, the distribution crew or agency that placed the flyers. That's the value of hiring a professional team: the brand briefs the campaign and the agency carries the compliance responsibility, local-code knowledge, and insurance — keeping your logo off unauthorized windshields and absorbing the risk.",
      },
    ],
    relatedSlugs: ["is-wheat-pasting-legal", "flyposting-explained", "snipe-posters-vs-wheat-paste-vs-floor-decals"],
    status: "published",
  },
  {
    slug: "guerrilla-marketing-for-business",
    title: "Guerrilla Marketing for Business: If You're Not Doing It, Your Competitors Are",
    metaTitle: "Guerrilla Marketing for Business",
    metaDescription:
      "The brands with the biggest budgets are taking marketing to the street. Why guerrilla marketing favors bold small brands over big budgets — and how to use it.",
    excerpt:
      "The brands with the biggest budgets are spending more on stickers, stencils, and street stunts than billboards. Here's why guerrilla marketing rewards the bold over the big — and what it means if you're sitting it out.",
    silo: "strategy-roi",
    publishedAt: "2026-05-30",
    updatedAt: "2026-05-30",
    heroImage: "/blog/guerrilla-marketing-wheatpaste-wall-biodance-la.jpg",
    heroAlt:
      "Wheat-pasted poster wall from a guerrilla marketing campaign on a Los Angeles street",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["guerrilla-marketing", "small-business", "brand-strategy", "street-marketing", "strategy"],
    wordCount: 1014,
    faqs: [
      {
        q: "What is guerrilla marketing?",
        a: "Guerrilla marketing uses unconventional, low-cost, high-surprise tactics — stickers, stencils, wheat-paste walls, pop-ups, and street stunts — to earn attention in the real world instead of renting it through traditional ad channels.",
      },
      {
        q: "Why are big brands investing in guerrilla marketing?",
        a: "Audiences tune out conventional ads, so brands with effectively unlimited budgets — Coca-Cola, Red Bull, IKEA, Spotify — use guerrilla stunts because the cost-to-impact ratio and social amplification beat what another billboard or banner can deliver.",
      },
      {
        q: "Does guerrilla marketing work for small businesses?",
        a: "Yes — it's the rare arena where small operators out-punch giants, because the currency is ideas, not budget. One clever concept in the right location can make a local brand the one everyone's talking about without a seven-figure spend.",
      },
      {
        q: "How is guerrilla marketing different from traditional advertising?",
        a: "Traditional ads rent attention and interrupt people; guerrilla marketing earns attention by becoming the moment people stop to photograph and share. It feels human and physical rather than another interruption in a feed.",
      },
      {
        q: "How much does a guerrilla marketing campaign cost?",
        a: "It scales with format and city count. Street-level campaigns like wheat paste and stickers can start in the low four figures for a single neighborhood — far below comparable billboard or paid-social spend.",
      },
    ],
    relatedSlugs: ["wheat-pasting-vs-billboards", "wheat-pasting-campaign", "wheat-pasting-cost"],
    status: "published",
    titleHighlight: "Your Competitors Are",
  },
  {
    slug: "wheat-pasting-phoenix",
    title: "Wheat Pasting in Phoenix: What Desert Heat Does to Paste",
    metaTitle: "Wheat Pasting in Phoenix: Field Guide",
    metaDescription:
      "110°F paste behavior, popcorn cement walls, water sourcing, night install timing. Phoenix-specific wheat pasting install logic from a Field Operations Lead.",
    excerpt:
      "110°F summer heat, popcorn-cement walls, dry-air paste behavior, and water sourcing at 2 a.m. make Phoenix a market that rewards installers who've adapted their recipe and routing to the desert.",
    silo: "local-legal",
    publishedAt: "2026-04-21",
    updatedAt: "2026-04-21",
    heroImage: "/blog/heroes/fifa-world-cup-atlanta-wall-installation-hero.webp",
    heroAlt: "Wheat paste wall installation in a Sun Belt commercial corridor",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["phoenix", "arizona", "desert", "popcorn-cement", "city-guide"],
    wordCount: 1112,
    faqs: [
      {
        q: "Does wheat paste work in Phoenix summer heat?",
        a: "Yes, but only with adjustments. Install windows shift to 9 p.m.–2 a.m., buckets stay lidded, paste recipe runs slightly wetter, and walls get a pre-install spray-bottle mist to cool the surface.",
      },
      {
        q: "What's different about Phoenix walls?",
        a: "Most Phoenix commercial buildings use popcorn cement — a textured stucco that eats thin paste. Recipes need 10–15% more flour, or switch to a heavy-tack commercial formula that fills the wall's high points.",
      },
      {
        q: "Is wheat pasting legal in Phoenix?",
        a: "Yes on authorized private walls. Phoenix Code §23-52 covers unlawful posting but is almost never enforced on clean commercial campaigns. Scottsdale public right-of-way is stricter than Phoenix proper.",
      },
      {
        q: "What Phoenix neighborhoods work for paste?",
        a: "Roosevelt Row is the highest-signal corridor, followed by Grand Avenue, the Melrose District on 7th Ave, and downtown Tempe for ASU reach. Scottsdale Old Town for luxury activations.",
      },
      {
        q: "When should you avoid Phoenix paste campaigns?",
        a: "July and August daytime installs fail — 105°F+ heat flash-sets paste. Monsoon season (July–September) can wash posters off walls within 48 hours of install if storms hit. October–April is the reliable window.",
      },
    ],
    relatedSlugs: ["wheat-paste-recipes", "how-to-make-wheat-paste", "wheat-pasting-los-angeles"],
    status: "published",
  },
  {
    slug: "wheat-pasting-new-york",
    title: "Wheat Pasting in New York City: NYC Wall Culture Explained",
    metaTitle: "Wheat Pasting in NYC: Field Guide",
    metaDescription:
      "Lower East Side, Williamsburg, SoHo, Chinatown — full NYC wheat pasting wall map from a crew that works all five boroughs. Pricing, permits, install timing.",
    excerpt:
      "New York is the second major US paste market — denser than LA, more regulated, and the only US city where scaffold wraps are a primary format. NYC's wall economy concentrates in four neighborhoods.",
    silo: "local-legal",
    publishedAt: "2026-05-01",
    updatedAt: "2026-05-14",
    heroImage: "/blog/heroes/fifa-world-cup-street-gallery-pedestrian-viewing-hero.webp",
    heroAlt: "Wheat paste wall on an NYC street corridor with pedestrian foot traffic",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["new-york", "nyc", "manhattan", "brooklyn", "city-guide"],
    wordCount: 954,
    faqs: [
      {
        q: "Is wheat pasting legal in NYC?",
        a: "On authorized private-property walls, yes — with zero enforcement concern. Scaffold wraps require DOB permits and owner consent. NYC Administrative Code §10-119 covers public-property unlawful posting.",
      },
      {
        q: "Which NYC neighborhoods work best for wheat pasting?",
        a: "Lower East Side, SoHo (Lafayette + Mercer), Williamsburg (Bedford Avenue), and Chinatown/Dimes Square. Midtown is a scaffold-wrap market, not a standard paste play.",
      },
      {
        q: "How much does a NYC wheat pasting campaign cost?",
        a: "Single-neighborhood test: $4,200–$6,800 for 80–120 posters. Full Manhattan + Brooklyn activation with two crews: $14K–$22K. Scaffold wraps run $2K–$8K each on top.",
      },
      {
        q: "What's different about NYC installs?",
        a: "We split crews by borough — one on Manhattan, one on Brooklyn. Documentation windows are tight (7–9 a.m. Sunday for SoHo walls). Summer humidity shortens poster life to 3–4 weeks.",
      },
      {
        q: "Can you run scaffold wraps in NYC?",
        a: "Yes. Scaffold wraps are a premium Midtown format — $2K–$8K per wrap, DOB permit required, 3–4 week lead time. Different production path than paste: poster is printed directly on scaffold mesh.",
      },
    ],
    relatedSlugs: ["wheat-pasting-los-angeles", "is-wheat-pasting-legal", "wheat-pasting-cost"],
    status: "published",
  },
  {
    slug: "wheat-pasting-los-angeles",
    title: "Wheat Pasting in Los Angeles: Neighborhoods, Walls, and Why LA Works",
    // metaTitle stays under 42 chars so the rendered SERP title (with the
    // " | Phantom Pasting" template suffix = 18c) lands at 56 chars total,
    // well under Google's ~60-char truncation threshold.
    metaTitle: "Wheat Pasting Los Angeles: Field Guide",
    metaDescription:
      "Melrose, Silver Lake, Fairfax, DTLA — where LA wheat pasting walls live, how we pick them, and why LA outperforms most US markets for street-level media.",
    excerpt:
      "Los Angeles is the single most important wheat pasting market in the United States. Dense creative-class neighborhoods, industry HQ, and 300+ sunny days a year built LA into a paste capital before anywhere else caught on.",
    silo: "local-legal",
    publishedAt: "2026-04-25",
    updatedAt: "2026-04-25",
    heroImage: "/blog/heroes/dont-fall-off-wheat-paste-urban-wall-pink-hero.webp",
    heroAlt: "Wheat paste wall on a Los Angeles street in a creative-class neighborhood",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["los-angeles", "la", "melrose", "fairfax", "city-guide"],
    wordCount: 977,
    faqs: [
      {
        q: "Which LA neighborhoods are best for wheat pasting?",
        a: "Melrose Avenue between Fairfax and La Brea is the highest-signal corridor in the US. Fairfax Avenue, Silver Lake, Echo Park, DTLA Arts District, and Abbot Kinney round out the primary LA paste map.",
      },
      {
        q: "How much does a LA wheat pasting campaign cost?",
        a: "Single-neighborhood test: $3,500–$6,500 for 80–120 posters. Four-neighborhood LA-only activation: $8,500–$15,000. LA flagship with paste + snipes: $15K–$22K. Scaffold + wall combos: $18K–$40K.",
      },
      {
        q: "Is wheat pasting legal in Los Angeles?",
        a: "Yes on authorized private-property walls. LAPD does not enforce unlawful posting on clean commercial campaigns. Historic preservation zones and government-adjacent blocks are the exceptions — scaffold wraps need DBS permits.",
      },
      {
        q: "Why does LA outperform other US markets for paste?",
        a: "Four reasons — pedestrianized corridors inside a driving city, music/fashion/film industry headquarters, paparazzi and influencer density, and weather that holds posters 6–10 weeks versus 3–5 elsewhere.",
      },
      {
        q: "What LA walls should a brand run first?",
        a: "A first-time LA test should run 80 posters on Melrose between Fairfax and Spaulding, 40 on Fairfax between Melrose and Rosewood, and 40 in Silver Lake on Sunset. $5,500 budget, highest-signal audience in the US.",
      },
    ],
    relatedSlugs: ["wheat-pasting-new-york", "wheat-pasting-campaign", "wheat-pasting-for-fashion-brands"],
    status: "published",
  },
  {
    slug: "guerrilla-marketing-for-music",
    title: "Guerrilla Marketing for Music Festivals and Album Launches",
    metaTitle: "Guerrilla Marketing for Music Brands",
    metaDescription:
      "From album drops to festival promo — how music brands use wheat paste, snipes, and stencils to build pre-launch heat. Real campaign economics for 2026.",
    excerpt:
      "Guerrilla marketing runs the music industry more than any other vertical. Album launches, tour announcements, festival lineups, and single drops all live or die on pre-release street heat.",
    silo: "strategy-roi",
    publishedAt: "2026-06-02",
    updatedAt: "2026-09-29",
    heroImage: "/blog/heroes/incrediwear-pole-wrap-guerrilla-advertising-night-hero.webp",
    heroAlt: "Guerrilla marketing pole wrap for a music-industry campaign",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["music", "album-launch", "festivals", "guerrilla-marketing", "strategy"],
    wordCount: 1157,
    faqs: [
      {
        q: "Why do music brands use wheat pasting more than other verticals?",
        a: "Music fans are a subculture before they're an audience — they photograph album posters, drive across cities to see them, and amplify through social at rates no other vertical matches. Wheat paste rewards that obsession with a physical artifact.",
      },
      {
        q: "How much does a music wheat pasting campaign cost?",
        a: "Indie single drops start at $2,200–$4,000 for one city. Major-label album campaigns across 5–7 cities run $45K–$85K. Festival lineup campaigns across 8–15 cities run $65K–$200K+.",
      },
      {
        q: "Which cities matter most for music OOH?",
        a: "Six carry most music OOH spend: Los Angeles, New York, Atlanta, Nashville, Austin, and Miami. Major-label activations hit all six; indie campaigns usually pick 2–3.",
      },
      {
        q: "How does a typical album paste campaign sequence?",
        a: "Week -4 typography-only teaser, week -2 imagery reveal on the same walls, release week full-city activation, week +2 single-art rotation. Four waves across 6 weeks.",
      },
      {
        q: "Should music campaigns use snipes and stencils alongside paste walls?",
        a: "Yes — paste walls carry the hero image, snipes carry impression count, stencils add authenticity signal. Campaigns that skip snipes leave 40–60% of the format's value unused.",
      },
    ],
    relatedSlugs: ["snipe-posters-vs-wheat-paste-vs-floor-decals", "wheat-pasting-cost", "guerrilla-marketing-for-business"],
    status: "published",
  },
  {
    slug: "wheat-pasting-for-fashion-brands",
    title: "Wheat Pasting for Fashion Brands: Why Streetwear Lives on Walls",
    metaTitle: "Wheat Pasting for Fashion Brands",
    metaDescription:
      "Supreme, Fear of God, FashionPass — fashion lives on walls. How wheat pasting converts street attention into cultural weight for streetwear and luxury.",
    excerpt:
      "Fashion brands live on walls for a reason — the format converts attention into cultural weight faster than any other media buy. Supreme built its brand on paste walls. Here's the streetwear playbook.",
    silo: "strategy-roi",
    publishedAt: "2026-06-02",
    updatedAt: "2026-06-02",
    heroImage: "/blog/heroes/fashionpass-wheat-paste-street-art-wall-la-hero.webp",
    heroAlt: "Fashion brand wheat paste campaign wall in Los Angeles",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["fashion", "streetwear", "supreme", "brand-strategy"],
    wordCount: 898,
    faqs: [
      {
        q: "Why do fashion brands use wheat pasting over digital ads?",
        a: "Fashion photography is already built for the format. A lookbook image at 24×36 on brick reads as an art print, not a promotion. Audiences photograph it, repost it, and the wall becomes social-feed content for weeks.",
      },
      {
        q: "What's the typical fashion wheat pasting playbook?",
        a: "Two waves — teaser wave with typography-only posters 7–10 days pre-drop, then reveal wave with full campaign imagery on the same walls on drop day. Content capture happens morning of drop.",
      },
      {
        q: "Which cities matter for fashion wheat pasting?",
        a: "Los Angeles (Melrose, Fairfax, Venice, DTLA), New York (SoHo, LES, Williamsburg, Chinatown), and Miami (Wynwood, Design District) are the anchor markets.",
      },
      {
        q: "What's a typical fashion wheat pasting budget?",
        a: "Indie capsule labels: $2,500–$4,500 for one city. Established streetwear: $10K–$18K for 2 cities with teaser + reveal. Global flagships: $45K–$90K across 5–7 cities. Luxury fashion-week tie-ins: $60K–$150K.",
      },
      {
        q: "What kills a fashion wheat paste campaign?",
        a: "Using the ecommerce hero image instead of a lookbook crop, running without a content capture plan, picking walls by price not neighborhood signal, and reusing lookbook typography without testing at 36-inch print size.",
      },
    ],
    relatedSlugs: ["guerrilla-marketing-for-music", "wheat-pasting-vs-billboards", "wheat-pasting-cost"],
    status: "published",
  },
  {
    slug: "wheat-pasting-vs-billboards",
    title: "Wheat Pasting vs Billboards: ROI Breakdown for Marketers",
    metaTitle: "Wheat Pasting vs Billboards: ROI Guide",
    metaDescription:
      "Side-by-side: cost per impression, attention quality, permit friction, install speed. Which OOH format wins for your goal — wheat pasting or billboards?",
    excerpt:
      "Billboards deliver scale and measurability; wheat pasting delivers cultural credibility and dramatically cheaper CPMs in the neighborhoods that matter. Neither is universally better — here's the honest side-by-side.",
    silo: "strategy-roi",
    publishedAt: "2026-05-05",
    updatedAt: "2026-05-05",
    heroImage: "/blog/heroes/fifa-world-cup-poster-installation-closeup-hero.webp",
    heroAlt: "Wheat paste poster installation close-up contrasted with traditional OOH media",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["billboards", "ooh", "comparison", "roi"],
    wordCount: 841,
    faqs: [
      {
        q: "Is wheat pasting cheaper than billboards?",
        a: "Per city, yes — $5,000–$13,500 for a full paste campaign versus $8,000–$40,000 for a comparable billboard flight. On CPM, wheat paste runs $0.10–$0.30 in-person versus $4–$15 for billboards.",
      },
      {
        q: "When do billboards beat wheat pasting?",
        a: "Mass-market products, car-commute audiences, measurement-heavy media planning, and markets with weak pedestrian density. Billboards scale to 100K+ daily impressions on a single placement; wheat paste doesn't.",
      },
      {
        q: "When does wheat pasting beat billboards?",
        a: "Streetwear, music, film, premium alcohol, and culture-driven DTC. Any brand whose audience is under 35 and concentrated in specific urban neighborhoods. Lead time is 10–14 business days from final art approval, against 4–8 weeks for traditional OOH.",
      },
      {
        q: "Can a brand use both formats?",
        a: "Yes — most sophisticated programs do. Billboards for scale and awareness, wheat paste for cultural credibility and social moments. A typical quarterly buy: $120K national billboard + $20K wheat paste across 4 cities.",
      },
      {
        q: "Does wheat pasting deliver measurable impressions?",
        a: "Not in the Geopath DMP sense that billboards do. Wheat paste delivers photo-documented installs and social amplification data — harder to reconcile into media-mix models but stronger signal for social-era brands.",
      },
    ],
    relatedSlugs: ["wheat-pasting-cost", "snipe-posters-vs-wheat-paste-vs-floor-decals", "what-is-wheat-pasting"],
    status: "published",
  },
  {
    slug: "wheat-pasting-cost",
    title: "How Much Does Wheat Pasting Cost in 2026?",
    metaTitle: "Wheat Pasting Cost: 2026 Pricing Guide",
    metaDescription:
      "Real wheat pasting pricing from 500+ campaigns. Per-poster cost, full-city rollout cost, variables that move the number. No guesswork, just field data.",
    excerpt:
      "Wheat pasting campaigns run $5,000–$13,500 per city for a standard 150–250 poster rollout, with per-poster costs settling at $33–$55 installed. Real pricing from 500+ campaigns, what moves the number, what doesn't.",
    silo: "strategy-roi",
    publishedAt: "2026-04-26",
    updatedAt: "2026-04-26",
    heroImage: "/blog/heroes/fashionpass-wheat-paste-campaign-poster-wall-hero.webp",
    heroAlt: "Completed wheat paste campaign wall showing scale of a standard commercial install",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["pricing", "budget", "cost", "media-planning"],
    wordCount: 794,
    faqs: [
      {
        q: "How much does a wheat pasting campaign cost?",
        a: "A standard single-city campaign with 150–250 posters across 12–15 walls runs $5,000–$13,500 all-in. Per-poster cost lands at $33–$55 installed depending on market, print quality, wall mix, and documentation tier.",
      },
      {
        q: "What drives wheat pasting cost the most?",
        a: "Five variables: city (LA and NYC are premium), poster count (economic floor is ~100), wall mix (premium walls cost real money), print quality (commercial vs pro-grade), and documentation tier (standard vs premium).",
      },
      {
        q: "Do multi-city campaigns get discounts?",
        a: "Yes — 2 cities unlock ~8% discount, 3 cities ~14%, 5+ cities ~22%. The savings come from print run economics and shared project management across the rollout.",
      },
      {
        q: "What should a wheat pasting quote include?",
        a: "Total poster count + size, number of walls + neighborhoods, number of unique creatives, print specs, install window + crew size, documentation scope, and permit/insurance coverage. Opaque lump-sum quotes signal cut corners.",
      },
      {
        q: "How does wheat pasting compare to digital OOH on cost?",
        a: "Wheat paste runs $0.10–$0.30 CPM in-person, roughly 25–80× cheaper than DOOH in the same market. Effective CPM drops further when you count organic social amplification.",
      },
    ],
    relatedSlugs: ["wheat-pasting-vs-billboards", "wheat-pasting-campaign", "what-is-wheat-pasting"],
    status: "published",
  },
  {
    slug: "what-is-wheat-pasting",
    title: "What Is Wheat Pasting? A Brand's Guide",
    metaTitle: "What Is Wheat Pasting? A Brand's Guide",
    metaDescription:
      "Wheat pasting for brands — what it is, why it works, how it beats digital OOH on attention and cost. Field notes from an active install crew, 500+ campaigns.",
    excerpt:
      "Wheat pasting is a 140-year-old street advertising format where large-format posters are adhered to urban walls with a flour-and-water paste. Here's what it is, why it works, and how it stacks up in 2026.",
    silo: "strategy-roi",
    publishedAt: "2026-04-21",
    updatedAt: "2026-04-21",
    heroImage: "/blog/heroes/fifa-world-cup-poster-wall-gallery-wide-hero.webp",
    heroAlt: "Large-format wheat paste wall takeover on an urban brick building",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["definition", "guide", "brand-101", "overview"],
    wordCount: 2145,
    faqs: [
      {
        q: "What is wheat pasting?",
        a: "Wheat pasting is the practice of adhering paper posters to urban walls using a paste made from wheat flour and water. The technique has been in continuous use since the late 1800s, now commonly used for commercial brand campaigns.",
      },
      {
        q: "Is wheat pasting the same as wild posting?",
        a: "Wild posting is a US-trademarked term for commercial wheat pasting on authorized private walls. Wheat pasting is the broader technique; wild posting is one trade name for its commercial form. Flyposting is the British equivalent.",
      },
      {
        q: "How long does a wheat paste poster stay up?",
        a: "4–8 weeks under typical outdoor conditions. Shaded wood or smooth brick under an overhang can hold 12+ weeks. Direct sun, rain, and humidity all shorten poster lifespan.",
      },
      {
        q: "Why do brands use wheat pasting in 2026?",
        a: "Three reasons — audiences photograph and repost paste walls unprompted (social amplification digital can't match), the format reads as cultural rather than commercial, and CPM runs $0.10–$0.30 versus $8–$20 for digital OOH in the same market.",
      },
      {
        q: "What industries use wheat pasting most?",
        a: "Three dominant verticals: fashion and streetwear (Supreme, Fear of God, Kith), music and entertainment (album drops, tour promo, festivals), and culture-adjacent DTC brands (Liquid Death, Oatly, Tushy).",
      },
    ],
    relatedSlugs: ["flyposting-explained", "wheat-pasting-cost", "wheat-pasting-vs-billboards"],
    status: "published",
  },
  {
    slug: "flyposting-explained",
    title: "Flyposting Explained: What It Is, How It Works, What It Costs",
    metaTitle: "Flyposting Explained: A Brand's Guide",
    metaDescription:
      "Flyposting defined — history, technique, and how it compares to wheat pasting and wild posting. Written from an active street-postering crew across NYC and LA.",
    excerpt:
      "Flyposting is the British term for what Americans call wheat pasting or wild posting — the practice of adhering posters to urban walls with paste. The technique is identical; the word changed crossing the Atlantic.",
    silo: "the-craft",
    publishedAt: "2026-05-02",
    updatedAt: "2026-05-02",
    heroImage: "/blog/heroes/fifa-world-cup-poster-wall-angle-view-hero.webp",
    heroAlt: "Flyposting wall on a dense urban street",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["flyposting", "definition", "uk", "terminology"],
    wordCount: 861,
    faqs: [
      {
        q: "What is flyposting?",
        a: "Flyposting is the British term for pasting posters onto urban surfaces — the same practice Americans call wheat pasting or wild posting. The technique is identical; the word changed crossing the Atlantic.",
      },
      {
        q: "Is flyposting legal?",
        a: "Authorized flyposting on private walls with owner permission is legal. Unauthorized flyposting on public property is treated as an illegal-posting offense in most jurisdictions — in the UK, councils pursue civil action under the Anti-social Behaviour Act 2003.",
      },
      {
        q: "What's the difference between flyposting and wild posting?",
        a: "Flyposting is the British term used across the UK, Ireland, Australia, and most of the Commonwealth. Wild posting is a US trademarked trade term for commercial flyposting on authorized private walls. Same technique, different geographies.",
      },
      {
        q: "How long has flyposting existed?",
        a: "Since the mid-1800s. The term emerged during the Victorian music-hall boom, when bill-stickers were hired to paste posters onto any available wall. By the 1890s, London regulated flyposting through designated hoardings — the direct ancestor of today's authorized wall-rights model.",
      },
      {
        q: "Why do brands still use flyposting in 2026?",
        a: "It delivers physical cultural weight digital surfaces can't replicate. Audiences photograph pasted posters on brick walls as neighborhood artifacts, not as ads. Streetwear, indie music, festivals, and DTC brands lean hardest into the format.",
      },
    ],
    relatedSlugs: ["what-is-wheat-pasting", "how-to-make-wheat-paste", "street-postering-tools"],
    status: "published",
  },
  {
    slug: "street-postering-tools",
    title: "Street Postering Tools: The Install Kit We Actually Carry",
    metaTitle: "Street Postering Tools: Install Kit",
    metaDescription:
      "Broom type, bucket count, paste prep, locked lids. Exactly what a 12-location overnight street postering campaign requires. No filler — field-tested only.",
    excerpt:
      "The install kit for a real street postering campaign — broom type, bucket count, paste prep, locked lids, documentation rig. Everything a 2-person crew carries for a 12-location overnight run.",
    silo: "the-craft",
    publishedAt: "2026-04-21",
    updatedAt: "2026-04-21",
    heroImage: "/blog/heroes/dont-fall-off-wheat-paste-building-bike-rack-hero.webp",
    heroAlt: "Street postering crew install on a commercial wall",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["tools", "install-kit", "equipment", "how-to"],
    wordCount: 843,
    faqs: [
      {
        q: "What's the single most important tool in a wheat paste kit?",
        a: "The soft-brush car-wash broom. Stiff-bristle janitorial brooms tear posters on first application. The car-wash broom holds paste in its bristles, spreads smoothly, and doesn't mark the poster surface.",
      },
      {
        q: "Why do wheat paste buckets need locking lids?",
        a: "One pothole can tip an open 10-gallon paste bucket into the truck bed, ruining 4 hours of rework and $400+ in print. Locked lids are non-negotiable after the first spill — every experienced crew learns this the hard way.",
      },
      {
        q: "How much paste does a 12-location campaign need?",
        a: "A 2-person, 12-wall, ~200-poster overnight campaign runs through 3 buckets of water, 1 full bag of commercial paste powder, and 1 pre-mixed bucket prepared at the warehouse for the first stop.",
      },
      {
        q: "What's the documentation rig for a campaign?",
        a: "Phone with shotgun mic for walk-through video, and a second camera or second phone shooting wall photos at daylight the morning after install. GPS tagging on every shot so location pins match the client deliverable.",
      },
      {
        q: "Do you need a permit or specialized truck?",
        a: "No permit for private-property wall installs in most US cities. A pickup or cargo van is standard — any vehicle that accepts 3 locked-lid buckets in the bed works.",
      },
    ],
    relatedSlugs: ["how-to-make-wheat-paste", "wheat-pasting-campaign", "wheat-paste-recipes"],
    status: "draft",
  },
  {
    slug: "snipe-posters-vs-wheat-paste-vs-floor-decals",
    title: "Snipe Posters vs Wheat Paste vs Floor Decals: Which Format Wins",
    metaTitle: "Snipes vs Wheat Paste vs Floor Decals",
    metaDescription:
      "Three street formats, three use cases. When to snipe, when to wheat paste, when to drop floor decals — installer-grade comparison from 500+ live campaigns.",
    excerpt:
      "Wheat paste, snipes, and floor decals aren't interchangeable. Each wins a different use case: walls for cultural weight, snipes for frequency, floor decals for attention at dwell points. Here's the installer-grade comparison.",
    silo: "the-craft",
    publishedAt: "2026-06-02",
    updatedAt: "2026-06-02",
    heroImage: "/blog/heroes/street-pole-sticker-campaign-urban-advertising-hero.webp",
    heroAlt: "Snipe poster campaign on urban street poles",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["snipes", "floor-decals", "formats", "comparison"],
    wordCount: 831,
    faqs: [
      {
        q: "What's the difference between wheat paste and snipe posters?",
        a: "Wheat paste is large-format (24×36+) posters on walls using flour-and-water paste. Snipes are smaller-format posters (11×17 typically) stapled or pasted to poles, signal boxes, and scaffolding. Wheat paste delivers cultural weight; snipes deliver frequency.",
      },
      {
        q: "When should a campaign use floor decals?",
        a: "At dwell points — crosswalks, transit stops, bar entrances, retail storefront thresholds. Pedestrians look at the floor while waiting. Floor decals capture attention where walls and snipes can't reach.",
      },
      {
        q: "Can you combine all three formats in one campaign?",
        a: "Yes, and most sophisticated campaigns do. Wheat paste on walls + snipes on nearby poles + floor decals at crosswalks delivers a 360° coverage pattern that any single format misses.",
      },
      {
        q: "Which format has the longest lifespan?",
        a: "Floor decals on smooth indoor concrete can hold 3–4 months. Wheat paste walls hold 4–8 weeks outdoors. Snipes vary — stapled snipes hold 2–4 weeks before city crews remove; pasted snipes hold 3–6 weeks.",
      },
      {
        q: "Which format is cheapest per impression?",
        a: "Snipes, on raw CPM — $0.05–$0.15 per in-person impression at scale. Wheat paste runs $0.10–$0.30. Floor decals run higher ($0.40–$0.80) but deliver longer dwell time per impression.",
      },
    ],
    relatedSlugs: ["wheat-pasting-vs-billboards", "what-is-wheat-pasting", "are-windshield-flyers-legal"],
    status: "published",
  },
  {
    slug: "wheat-paste-recipes",
    title: "Wheat Paste Recipes: Why One Formula Doesn't Work on Every Wall",
    metaTitle: "Wheat Paste Recipes: Wall-Type Guide",
    metaDescription:
      "Different walls need different wheat paste recipes. Brick, popcorn cement, stucco, plywood — the Field Operations Lead recipe per surface, with ratios.",
    excerpt:
      "One wheat paste recipe doesn't work on every wall. Brick takes the base recipe; popcorn cement needs thicker paste; stucco needs a pre-wet. The wall-type-specific breakdown from 500+ campaigns.",
    silo: "the-craft",
    publishedAt: "2026-04-21",
    updatedAt: "2026-04-21",
    heroImage: "/blog/heroes/dont-fall-off-wheat-paste-wall-closeup-hero.webp",
    heroAlt: "Close-up of wheat paste bonding to a textured wall surface",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["recipe", "wall-types", "technique", "how-to"],
    wordCount: 846,
    schemaKind: "howto",
    faqs: [
      {
        q: "Does wheat paste work on every wall type?",
        a: "No. The base 1:4 flour-to-water recipe works on brick and smooth concrete. Popcorn cement needs thicker paste (10–15% more flour). Stucco needs a pre-wet. Painted metal and glass don't hold wheat paste long-term — use decals instead.",
      },
      {
        q: "What wheat paste recipe works for Phoenix popcorn cement?",
        a: "Add 2–3 extra tablespoons of flour per cup of water, or switch to a heavy-tack commercial paste formula. The thicker paste fills the valleys between the wall's high points so the poster bonds flush rather than bridging over the texture.",
      },
      {
        q: "Can you use wheat paste in cold weather?",
        a: "Yes with adjustments. Paste sets slower below 45°F. Installers use warmer mixing water (not hot — hot water wrinkles posters), shorter open-paste intervals, and sometimes add a small amount of methylcellulose for cold-weather tack.",
      },
      {
        q: "What happens if the paste is too thin?",
        a: "Posters slide off before the paste sets. You'll find them 10 feet below the install point the next morning. The fix is always to add flour, not to reapply thin paste multiple times.",
      },
      {
        q: "How long does homemade wheat paste keep?",
        a: "3–4 days sealed in a cool place. A few hours once a bucket is opened in summer heat. Paste that smells sour or develops grey film should be scrapped.",
      },
    ],
    relatedSlugs: ["how-to-make-wheat-paste", "wheat-pasting-phoenix", "street-postering-tools"],
    status: "draft",
  },
  {
    slug: "how-to-make-wheat-paste",
    title: "How to Make Wheat Paste: Field Installer Guide",
    metaTitle: "How to Make Wheat Paste: Recipe Guide",
    metaDescription:
      "Real wheat paste recipe from 10+ years on active install crews. Flour-to-water ratio, wall-type tweaks, water sourcing, storage — no fluff, just field notes.",
    excerpt:
      "The base recipe is 1 part flour to 4 parts water — but what changes per campaign is everything else. Wall surface, temperature, water source, application tool. The installer's guide to paste that actually holds.",
    silo: "the-craft",
    publishedAt: "2026-05-08",
    updatedAt: "2026-05-08",
    heroImage: "/blog/heroes/fashionpass-wheat-paste-street-postering-wall-los-angeles-hero.webp",
    heroAlt: "Wheat paste poster installation on an urban wall",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["wheat-paste", "how-to", "recipe", "installation"],
    wordCount: 797,
    schemaKind: "howto",
    faqs: [
      {
        q: "Can I make wheat paste with just flour and water?",
        a: "Yes. The base recipe is 1 part flour to 4 parts water, cooked to pancake-batter consistency. Sugar and PVA glue are optional add-ons for tack and weather resistance.",
      },
      {
        q: "How long does wheat paste last on a wall?",
        a: "4–8 weeks outdoors depending on wall surface, weather, and sun exposure. Shaded wood or smooth brick under an overhang can hold 12+ weeks.",
      },
      {
        q: "Is wheat paste waterproof?",
        a: "Not by default. A small amount of PVA wood glue (about 1 tablespoon per cup of paste) adds water resistance. Our commercial formulations include built-in weatherproofing.",
      },
      {
        q: "Can wheat paste be removed cleanly?",
        a: "Yes. Warm water and a scraper pull it off most surfaces without damaging paint or brick. That's part of why cities tolerate wheat paste in ways they don't tolerate spray paint.",
      },
      {
        q: "How much paste do I need for a 24×36 poster?",
        a: "Roughly 2–3 fluid ounces. A gallon of prepared paste covers 40–60 posters at that size.",
      },
    ],
    relatedSlugs: ["is-wheat-pasting-legal", "wheat-pasting-campaign"],
    status: "published",
  },
  {
    slug: "is-wheat-pasting-legal",
    title: "Is Wheat Pasting Legal? What Installers Actually Experience",
    metaTitle: "Is Wheat Pasting Legal? Field Reality",
    metaDescription:
      "Wheat pasting laws vary by city. What actually happens on LA + NYC streets — police encounters, fines, owner-consent rules — from a 500-campaign crew.",
    excerpt:
      "Wheat pasting sits in a legal gray zone in most US cities. Here's what actually happens on the street — from 500+ campaigns across LA, NYC, Miami, Chicago, Atlanta, Phoenix, and Denver. Not what city code says in theory.",
    silo: "local-legal",
    publishedAt: "2026-04-28",
    updatedAt: "2026-05-14",
    heroImage: "/blog/heroes/fifa-world-cup-poster-wall-street-perspective-hero.webp",
    heroAlt: "Wheat paste poster wall in a dense urban street corridor",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["legal", "compliance", "permits", "city-laws"],
    wordCount: 2400,
    faqs: [
      {
        q: "Is wheat pasting considered graffiti?",
        a: "Legally, no. Graffiti statutes cover permanent or semi-permanent marking. Wheat paste washes off with warm water. Most municipal codes classify it separately as 'unlawful posting,' a lesser offense.",
      },
      {
        q: "Can you go to jail for wheat pasting?",
        a: "Extremely unlikely for a single campaign. Repeat offenders in strict jurisdictions (parts of NYC) can face misdemeanor charges. On authorized private walls with property owner consent, there's no criminal liability.",
      },
      {
        q: "Do you need a permit for wheat pasting?",
        a: "On private walls with owner permission: usually no. On scaffolding wraps, historic districts, or public property: yes — reputable agencies handle the paperwork.",
      },
      {
        q: "Is wheat pasting illegal in NYC?",
        a: "On owner-authorized private walls in NYC, there is effectively zero enforcement risk. NYC Administrative Code §10-119 covers unlawful posting on public property and is enforced selectively — primarily Midtown government-building corridors and crews leaving paper-mess complaint trails. Lower East Side, Williamsburg, Bushwick, and DUMBO operate with no enforcement on authorized walls.",
      },
      {
        q: "Where in LA is wheat pasting most regulated?",
        a: "Historic-preservation zones — chunks of Hollywood, parts of the DTLA Arts District, and any building under HPOZ (Historic Preservation Overlay Zone) designation — require DBS permits. Outside those zones, Melrose, Fairfax, Silver Lake, Echo Park, Highland Park, Venice, and most of DTLA carry effectively zero enforcement on owner-authorized walls.",
      },
      {
        q: "Who is liable if a campaign violates city code — the brand or the installer?",
        a: "The installer, in practice. The brand hires the agency; the agency is responsible for compliance. Reputable agencies carry insurance and absorb that risk.",
      },
      {
        q: "How do cities respond to wheat paste differently than graffiti?",
        a: "Faster cleanup, lower priority enforcement, lighter penalties. Paste is removable; spray paint isn't. Cities respond proportionally.",
      },
    ],
    relatedSlugs: ["wheat-pasting-campaign", "how-to-make-wheat-paste", "wheat-pasting-new-york"],
    status: "published",
  },
  {
    slug: "wheat-pasting-campaign",
    title: "How a Wheat Pasting Campaign Actually Works: 12 Locations, One Night",
    metaTitle: "How Wheat Pasting Campaigns Work",
    metaDescription:
      "Inside a real 12-location wheat pasting campaign install — prep, route planning, kit, paste mix, install timing, documentation. Nothing left to imagination.",
    excerpt:
      "A typical client campaign: 12–15 locations, 6–16 posters per wall, 4–8 designs, finished overnight. The math behind it — prep, route, paste, document — is what separates a campaign that holds 6 weeks from one that peels in 3 days.",
    silo: "local-legal",
    publishedAt: "2026-04-30",
    updatedAt: "2026-04-30",
    heroImage: "/blog/heroes/dont-fall-off-wheat-paste-street-view-la-hero.webp",
    heroAlt: "Overnight wheat paste installation crew at work on an urban wall",
    authorSlug: MATEO_VARGAS.slug,
    tags: ["campaign", "installation", "logistics", "tools"],
    wordCount: 798,
    faqs: [
      {
        q: "How long does a wheat pasting campaign take to install?",
        a: "A 12-location, ~200-poster campaign in one city takes 6–8 hours of active install time overnight, typically 10 p.m. to 4 a.m., with a 2–3 person crew per vehicle.",
      },
      {
        q: "Can one installer handle a full campaign?",
        a: "Possible on a small campaign (3–4 walls, under 50 posters). Most client campaigns scale beyond what a single installer can complete in one night without rushing — two-person crews are the minimum.",
      },
      {
        q: "How do you pick wall locations?",
        a: "Foot and vehicle traffic, neighborhood fit for the brand (fashion on Melrose, streetwear on Fairfax), wall surface quality, and owner consent. We maintain databases of walls we've worked before in each major city.",
      },
      {
        q: "What's the most common mistake in DIY wheat paste campaigns?",
        a: "Using the wrong broom. Stiff bristles tear posters. The soft-brush car-wash broom is the specific tool; everything else causes damage or slows the install.",
      },
      {
        q: "How long will the posters stay up?",
        a: "4–8 weeks under typical conditions. Direct sun and heavy rain shorten life; shaded wood or brick walls hold longer. We can refresh weekly for long-run campaigns.",
      },
    ],
    relatedSlugs: ["how-to-make-wheat-paste", "is-wheat-pasting-legal"],
    status: "published",
  },
];

/**
 * Filtered view — posts that ship publicly (sitemap, hub, [slug] route).
 * Sorted newest-first by publishedAt so the hub's "latest" hero, the rest
 * grid, and every BlogCard rail render in chronological order regardless
 * of the entry's position in the registry array.
 */
export const PUBLISHED_POSTS: BlogPostMeta[] = BLOG_POSTS.filter(
  (p) => p.status === "published"
).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

/** Lookup by slug. Returns undefined for drafts + unknown slugs. */
export function getPublishedPost(slug: string): BlogPostMeta | undefined {
  return PUBLISHED_POSTS.find((p) => p.slug === slug);
}

/** Posts grouped by silo — used by the hub page. */
export function postsBySilo(silo: BlogSilo): BlogPostMeta[] {
  return PUBLISHED_POSTS.filter((p) => p.silo === silo);
}
