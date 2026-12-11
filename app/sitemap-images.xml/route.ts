/**
 * Image sitemap — served at /sitemap-images.xml
 *
 * Uses the Google image-sitemap extension to give Googlebot explicit image
 * metadata for all campaign photography. Per-page attribution (each image
 * linked to the page it appears on) is the Google-preferred format — it
 * gives context for ranking in Google Images and provides a stronger signal
 * than standalone image URLs.
 *
 * Pattern: adapts 3floorguys/scripts/generate-sitemap.mjs image logic for
 * Next.js App Router route handler (runs server-side at build time).
 *
 * MAINTENANCE: When adding new images to /public/gallery/, add their metadata
 * to IMAGE_META below and add them to the relevant PAGE_IMAGES entry.
 */

import { existsSync, readdirSync } from "fs";
import { join } from "path";
import { NextResponse } from "next/server";

// Force static generation — pre-rendered at build, served from Netlify CDN.
export const dynamic = "force-static";
export const revalidate = false;

const BASE = "https://www.phantompasting.com";

// ── Image metadata ────────────────────────────────────────────────────────────
// title: short descriptive label (shown in Google Images search results)
// caption: longer alt-style text for image context
const IMAGE_META: Record<string, { title: string; caption: string }> = {
  // ── Turtle Beach Miami Install Pt. 2 — Wynwood + Downtown Miami, FL ──
  "turtle-beach-join-the-hunt-wheat-paste-poster-wall-construction-fence-nw-28th-st-wynwood-miami.webp": {
    title: "Turtle Beach Join the Hunt Poster Wall — Wynwood, Miami",
    caption: "Eight Turtle Beach Join the Hunt wheat paste posters in a two-row grid on a construction fence on NW 28th Street in Wynwood, Miami — by Phantom Pasting",
  },
  "turtle-beach-join-the-hunt-wheat-paste-poster-wall-skyline-ne-1st-ave-downtown-miami.webp": {
    title: "Turtle Beach Join the Hunt Poster Wall — Downtown Miami",
    caption: "Ten Turtle Beach Join the Hunt wheat paste posters in a two-row grid on a dark wall below high-rise towers on NE 1st Avenue in Downtown Miami — by Phantom Pasting",
  },
  "turtle-beach-join-the-hunt-wheat-paste-posters-pole-wrap-mural-n-miami-ave-wynwood-miami.webp": {
    title: "Turtle Beach Join the Hunt Pole Wrap — Wynwood, Miami",
    caption: "Four Turtle Beach Join the Hunt wheat paste posters wrapped around a pole beside a cartoon mural on North Miami Avenue in Wynwood, Miami — by Phantom Pasting",
  },
  "turtle-beach-join-the-hunt-wheat-paste-poster-light-pole-nw-24th-st-wynwood-miami.webp": {
    title: "Turtle Beach Join the Hunt Pole Poster — Wynwood, Miami",
    caption: "Single Turtle Beach Join the Hunt wheat paste poster on a gray light pole on NW 24th Street in Wynwood, Miami — by Phantom Pasting",
  },
  // ── Denver, CO — Denver Summit FC welcome for Sarah Gorden ──
  "denver-sarah-gorden-wheat-pasting-1.webp": {
    title: "Sarah Gorden Wheat Paste Wall — Denver",
    caption: "Checkerboard wheat paste wall in Denver welcoming Sarah Gorden to Denver Summit FC, her portrait alternating with Welcome to Denver posters on brick — by Phantom Pasting",
  },
  "denver-sarah-gorden-wheat-pasting-2.webp": {
    title: "Sarah Gorden Storefront Wheat Paste Grid — Denver",
    caption: "Long wheat paste grid of Sarah Gorden and Welcome to Denver posters on a Denver storefront wall for Denver Summit FC — by Phantom Pasting",
  },
  "denver-sarah-gorden-wheat-pasting-3.webp": {
    title: "Sarah Gorden Sidewalk Wheat Paste Grid — Denver",
    caption: "Sarah Gorden Welcome to Denver wheat paste posters in a grid above a Denver sidewalk for Denver Summit FC — by Phantom Pasting",
  },
  "denver-sarah-gorden-wheat-pasting-4.webp": {
    title: "Sarah Gorden Stucco Wheat Paste Grid — Denver",
    caption: "Stepped wheat paste grid of Sarah Gorden and Welcome to Denver posters following a stucco wall in Denver — by Phantom Pasting",
  },
  "how-denver-welcomed-sarah-gorden-hero.webp": {
    title: "How Denver Welcomed Sarah Gorden",
    caption: "Wheat paste wall in Denver welcoming Sarah Gorden to Denver Summit FC, her portrait alternating with Welcome to Denver posters on brick — by Phantom Pasting",
  },
  // ── Cleveland, OH — The Odeon concert lineup ──
  "cleveland-odeon-wheat-pasting-1.webp": {
    title: "The Odeon Lineup Wheat Paste Posters — Cleveland",
    caption: "The Odeon 2027 concert lineup wheat paste posters in a color grid on plywood hoarding in Cleveland — by Phantom Pasting",
  },
  "cleveland-odeon-wheat-pasting-2.webp": {
    title: "The Odeon Lineup Poster Row — Cleveland",
    caption: "The Odeon concert lineup wheat paste posters in a row of yellow, purple, orange, and pink sheets on a painted brick wall in Cleveland — by Phantom Pasting",
  },
  "cleveland-odeon-wheat-pasting-3.webp": {
    title: "The Odeon Lineup Window Grid — Cleveland",
    caption: "The Odeon 2027 lineup wheat paste posters in a color grid on a Cleveland storefront window — by Phantom Pasting",
  },
  "cleveland-odeon-wheat-pasting-4.webp": {
    title: "The Odeon Lineup on Plywood — Cleveland",
    caption: "The Odeon concert lineup wheat paste posters on plywood boards beside a Cleveland storefront — by Phantom Pasting",
  },
  "cleveland-wheat-pasting-install-1-poster.webp": {
    title: "Brushing an Odeon Lineup Poster — Cleveland",
    caption: "Wash brush smoothing an Odeon concert lineup wheat paste poster on a Cleveland wall — by Phantom Pasting",
  },
  "cleveland-wheat-pasting-install-2-poster.webp": {
    title: "Odeon Lineup Posters in a Row — Cleveland",
    caption: "Yellow, pink, and orange Odeon concert lineup wheat paste posters side by side on a Cleveland wall — by Phantom Pasting",
  },
  "cleveland-wheat-pasting-install-3-poster.webp": {
    title: "Brushing a Yellow Odeon Lineup Poster — Cleveland",
    caption: "Wash brush smoothing a yellow Odeon 2027 concert lineup wheat paste poster on a Cleveland wall — by Phantom Pasting",
  },
  // ── Turtle Beach — Wynwood, Miami, FL ──
  "turtle-beach-wheat-paste-poster-wall-two-row-grid-nw-28th-st-wynwood-miami.webp": {
    title: "Turtle Beach Wheat Paste Poster Wall — Wynwood, Miami",
    caption: "Two-row wall of Turtle Beach wheat paste posters in a repeating three-design sequence on a construction fence on NW 28th Street in Wynwood, Miami — by Phantom Pasting",
  },
  "turtle-beach-wheat-paste-poster-wall-archway-n-miami-ave-wynwood-miami.webp": {
    title: "Turtle Beach Poster Wall on N Miami Ave — Wynwood, Miami",
    caption: "Turtle Beach wheat paste poster wall in a two-row grid on plywood hoarding beside a white archway on North Miami Avenue in Wynwood, Miami — by Phantom Pasting",
  },
  "turtle-beach-wheat-paste-poster-grid-gray-wall-n-miami-ave-wynwood-miami.webp": {
    title: "Turtle Beach Wheat Paste Poster Grid — Wynwood, Miami",
    caption: "Grid of Turtle Beach Look Familiar wheat paste posters on a gray stucco wall on North Miami Avenue near 28th Street in Wynwood, Miami — by Phantom Pasting",
  },
  "turtle-beach-wheat-paste-posters-storefront-n-miami-ave-wynwood-miami.webp": {
    title: "Turtle Beach Wheat Paste Posters on a Storefront — Wynwood, Miami",
    caption: "Six Turtle Beach wheat paste posters in a two-row block on a graffiti-covered storefront wall on North Miami Avenue in Wynwood, Miami — by Phantom Pasting",
  },
  // Blog-only. Instagram's own Miami posters are not a Phantom Pasting
  // install. The Turtle Beach sheets on the same wall are.
  "instagram-panel-beside-turtle-beach-miami.webp": {
    title: "Instagram Panel Beside Turtle Beach Posters — Miami",
    caption: "Instagram's black panel beside four Turtle Beach wheat paste posters in Miami. Phantom Pasting installed the Turtle Beach posters and did not run the Instagram campaign.",
  },
  "instagram-ooh-miami-construction-fence.webp": {
    title: "Instagram and Turtle Beach Posters on a Miami Fence",
    caption: "Miami construction fence with Instagram posters and Turtle Beach wheat paste posters at the right end. Phantom Pasting installed the Turtle Beach posters and did not run the Instagram campaign.",
  },
  // Blog-only. No street address and no install date in the filename.
  // These live in /public/blog, not the gallery.
  "gta-vice-city-wheat-paste-posters-ripped.webp": {
    title: "Wheat Paste Posters Torn Off a Wall",
    caption: "Torn wheat paste posters for a gaming headphone brand themed on Vice City, ripped where people tried to pull them off the wall to keep — by Phantom Pasting",
  },
  "gta-vice-city-wheat-paste-posters-reinstalled.webp": {
    title: "Wheat Paste Posters Reinstalled After They Were Torn",
    caption: "Gaming headphone wheat paste posters themed on Vice City, reinstalled after the torn sheets were replaced — by Phantom Pasting",
  },
  // Reference photos of Vice City marketing. Not Phantom Pasting installs.
  "vice-city-streetwear-rideshare.webp": {
    title: "Vice City Sweatshirts and Branded Cars at Night",
    caption: "Two people in matching black Vice City sweatshirts on a sidewalk at night, faces turned away, with Vice City-branded rideshare cars behind them",
  },
  "vice-city-car-wrap.webp": {
    title: "Vice City Script Wrapped on a Car Door",
    caption: "Close-up of a black car door wrapped with the pink and white Vice City script logo",
  },
  // ── Flatirons College — Lafayette, CO ──
  "flatirons-college-wheat-paste-poster-wall-interior-hallway-lafayette-co.webp": {
    title: "Flatirons College Interior Poster Wall — Lafayette, CO",
    caption: "Flatirons College wheat paste poster wall in a straight grid of 24x36 inch posters along an interior hallway ramp in Lafayette, Colorado — by Phantom Pasting",
  },
  "flatirons-college-wheat-paste-poster-mural-long-hallway-lafayette-co.webp": {
    title: "Flatirons College Poster Mural — Lafayette, CO",
    caption: "Full-length view of the Flatirons College wheat paste poster mural running the length of an interior hallway in Lafayette, Colorado — by Phantom Pasting",
  },
  "flatirons-college-wheat-paste-posters-close-up-interior-wall-lafayette-co.webp": {
    title: "Flatirons College Wheat Paste Posters Close-up — Lafayette, CO",
    caption: "Close-up of Flatirons College Unlock the Unique and There Is More to Your Story wheat paste posters on an interior wall in Lafayette, Colorado — by Phantom Pasting",
  },
  "flatirons-college-wheat-paste-poster-wall-ramp-railing-lafayette-co.webp": {
    title: "Flatirons College Poster Wall Ramp View — Lafayette, CO",
    caption: "Flatirons College wheat paste poster wall seen across the ramp railing of an interior hallway in Lafayette, Colorado — by Phantom Pasting",
  },
  // ── The Banksy Art Exhibit — Oakland + Emeryville, CA ──
  "banksy-art-exhibit-wheat-paste-posters-48x72-brick-wall-hollis-st-emeryville.webp": {
    title: "Banksy Art Exhibit Wheat Paste Posters — Emeryville, CA",
    caption: "The Banksy Art Exhibit wheat paste posters, including a 48x72 inch jumbo, on a brick wall on Hollis Street in Emeryville, California — by Phantom Pasting",
  },
  "banksy-art-exhibit-wheat-paste-poster-wall-pedestrians-webster-st-chinatown-oakland.webp": {
    title: "Banksy Art Exhibit Poster Wall — Webster St, Oakland",
    caption: "Pedestrians passing a long wall of The Banksy Art Exhibit wheat paste posters on Webster Street in Oakland Chinatown — by Phantom Pasting",
  },
  "banksy-art-exhibit-wheat-paste-posters-pedestrian-8th-st-chinatown-oakland.webp": {
    title: "Pedestrian Passing Banksy Art Exhibit Posters — 8th St, Oakland",
    caption: "Pedestrian walking past a grid of Banksy Art Exhibit Girl with Balloon wheat paste posters on 8th Street in Oakland Chinatown — by Phantom Pasting",
  },
  "banksy-art-exhibit-wheat-paste-poster-grid-broadway-oakland.webp": {
    title: "Banksy Art Exhibit Poster Grid — Broadway, Oakland",
    caption: "Two-row grid of The Banksy Art Exhibit wheat paste posters with QR codes on a wall along Broadway in Oakland — by Phantom Pasting",
  },
  "banksy-art-exhibit-wheat-paste-posters-pedestrian-broadway-oakland.webp": {
    title: "Pedestrian Passing Banksy Art Exhibit Posters — Broadway, Oakland",
    caption: "Pedestrian walking past Banksy Art Exhibit wheat paste posters on a brick storefront on Broadway in Oakland — by Phantom Pasting",
  },
  "banksy-art-exhibit-wheat-paste-poster-grid-san-pablo-ave-oakland.webp": {
    title: "Banksy Art Exhibit Poster Grid — San Pablo Ave, Oakland",
    caption: "Grid of The Banksy Art Exhibit wheat paste posters on a boarded storefront on San Pablo Avenue in Oakland — by Phantom Pasting",
  },
  "banksy-art-exhibit-wheat-paste-posters-franklin-st-downtown-oakland.webp": {
    title: "Banksy Art Exhibit Wheat Paste Posters — Downtown Oakland",
    caption: "The Banksy Art Exhibit wheat paste posters on a gray wall on Franklin Street in downtown Oakland — by Phantom Pasting",
  },
  // ── Calvin Priice — East Harlem, NYC ──
  "calvin-priice-wheat-paste-eight-poster-grid-green-construction-fence-east-harlem-nyc.webp": {
    title: "Calvin Priice Eight-Poster Grid — East Harlem, NYC",
    caption: "Eight-poster grid of Calvin Priice wheat paste posters on a green construction fence in East Harlem, New York — by Phantom Pasting",
  },
  "calvin-priice-wheat-paste-posters-pedestrian-passing-east-harlem-nyc.webp": {
    title: "Pedestrian Passing Calvin Priice Posters — East Harlem, NYC",
    caption: "Pedestrian walking past a wall of Calvin Priice wheat paste posters on a green construction fence in East Harlem, New York — by Phantom Pasting",
  },
  "calvin-priice-wheat-paste-poster-wall-razor-wire-fence-east-harlem-nyc.webp": {
    title: "Calvin Priice Poster Wall on a Construction Fence — East Harlem, NYC",
    caption: "Calvin Priice wheat paste poster wall on a green construction fence below chain-link and razor wire in East Harlem, New York — by Phantom Pasting",
  },
  "calvin-priice-wheat-paste-poster-wall-sidewalk-east-harlem-nyc.webp": {
    title: "Calvin Priice Poster Wall Street View — East Harlem, NYC",
    caption: "Straight-on street view of a Calvin Priice wheat paste poster wall above an East Harlem sidewalk in New York — by Phantom Pasting",
  },
  "calvin-priice-wheat-paste-posters-green-construction-fence-angle-east-harlem-nyc.webp": {
    title: "Calvin Priice Musician Posters, Angle View — East Harlem, NYC",
    caption: "Angled view of Calvin Priice musician wheat paste posters with QR codes on a green construction fence in East Harlem, New York — by Phantom Pasting",
  },
  // ── Playback: The Brooklyn Watch Party — Brooklyn, NY ──
  "playback-brooklyn-watch-party-wheat-paste-posters-3rd-ave-atlantic-boerum-hill-brooklyn.webp": {
    title: "Playback Wheat Paste Posters — Boerum Hill, Brooklyn",
    caption: "Playback The Brooklyn Watch Party wheat paste posters on a green construction wall at 3rd Avenue and Atlantic Avenue in Boerum Hill, Brooklyn — by Phantom Pasting",
  },
  "playback-brooklyn-watch-party-sticker-snipe-pole-pacific-st-boerum-hill-brooklyn.webp": {
    title: "Playback Pole Sticker — Pacific Street, Brooklyn",
    caption: "Yellow Playback The Brooklyn Watch Party sticker snipe with QR code on a light pole on Pacific Street, Boerum Hill, Brooklyn — by Phantom Pasting",
  },
  "playback-brooklyn-watch-party-chalk-spray-stencil-sidewalk-downtown-brooklyn.webp": {
    title: "Playback Chalk Spray Stencil — Downtown Brooklyn",
    caption: "Playback The Brooklyn Watch Party chalk spray stencil on a sidewalk at Flatbush Avenue Extension and DeKalb Avenue, Downtown Brooklyn — by Phantom Pasting",
  },
  // ── Nokia Bell Labs at The Helix — New Brunswick, NJ ──
  "nokia-bell-labs-wheat-paste-installer-48x72-posters-helix-new-brunswick-nj.webp": {
    title: "Installer Pasting Nokia Bell Labs 48x72 Posters — The Helix, New Brunswick NJ",
    caption: "Phantom Pasting installer smoothing a 48x72 inch Nokia Bell Labs wheat paste poster beside the Nokia Bell Labs is coming to the Helix panel in New Brunswick, New Jersey",
  },
  "nokia-bell-labs-48x72-wheat-paste-poster-row-construction-fence-new-brunswick-nj.webp": {
    title: "Nokia Bell Labs 48x72 Poster Row — New Brunswick, NJ",
    caption: "Row of 48x72 inch Nokia Bell Labs wheat paste posters on a blue construction fence at The Helix in New Brunswick, NJ — by Phantom Pasting",
  },
  "nokia-bell-labs-wheat-paste-poster-series-blue-hoarding-helix-new-brunswick.webp": {
    title: "Nokia Bell Labs Poster Series on Site Hoarding — The Helix, NJ",
    caption: "Nokia Bell Labs illustrated poster series with branded logo panels wheat-pasted along blue site hoarding at The Helix, New Brunswick — by Phantom Pasting",
  },
  "nokia-bell-labs-wheat-paste-posters-helix-plaza-arches-new-brunswick-nj.webp": {
    title: "Nokia Bell Labs Wheat Paste at The Helix Plaza — New Brunswick, NJ",
    caption: "Nokia Bell Labs wheat paste posters on the construction fence below the red sculpture arches of The Helix plaza in New Brunswick, NJ — by Phantom Pasting",
  },
  "nokia-bell-labs-48x72-wheat-paste-posters-covered-walkway-new-brunswick.webp": {
    title: "Nokia Bell Labs Jumbo Posters Along a Covered Walkway — New Brunswick, NJ",
    caption: "Nokia Bell Labs 48x72 inch wheat paste posters along a blue fence under a covered walkway at The Helix, New Brunswick, New Jersey — by Phantom Pasting",
  },
  "nokia-bell-labs-wheat-paste-poster-wall-dusk-helix-new-brunswick-nj.webp": {
    title: "Nokia Bell Labs Poster Wall at Dusk — The Helix, NJ",
    caption: "Straight-on view of the Nokia Bell Labs wheat paste poster wall at dusk at The Helix in New Brunswick, NJ — by Phantom Pasting",
  },
  "nokia-bell-labs-wheat-paste-posters-night-construction-fence-new-brunswick.webp": {
    title: "Nokia Bell Labs Posters in the Evening — New Brunswick, NJ",
    caption: "Nokia Bell Labs wheat paste posters and logo panel on a construction fence in the evening at The Helix, New Brunswick, New Jersey — by Phantom Pasting",
  },
  // ── Werner Bronkhorst "Come and See My Big Balls" — Melrose, Los Angeles ──
  "werner-bronkhorst-big-balls-chalk-stencil-melrose-avenue-los-angeles.webp": {
    title: "Werner Bronkhorst Sidewalk Stencil — Melrose Avenue, LA",
    caption: "Come and See My Big Balls green chalk-spray sidewalk stencil for artist Werner Bronkhorst's 8175 Melrose Avenue show, on Melrose at night — by Phantom Pasting",
  },
  "werner-bronkhorst-big-balls-chalk-stencil-north-highland-los-angeles.webp": {
    title: "Werner Bronkhorst Sidewalk Stencil — North Highland, LA",
    caption: "Come and See My Big Balls green chalk-spray sidewalk stencil for artist Werner Bronkhorst on North Highland Avenue in Los Angeles — by Phantom Pasting",
  },

  // ── Luke Borchelt "The Water Town Tour" — Ocean City, MD ──
  "ocean-city-wheat-paste-luke-borchelt-water-town-tour-overpass.webp": {
    title: "Tour Poster Wall Under an Overpass — Ocean City, MD",
    caption: "Grids of Luke Borchelt Water Town Tour posters wheat-pasted on a concrete overpass wall in Ocean City, Maryland — by Phantom Pasting",
  },
  "ocean-city-wheat-paste-luke-borchelt-tour-poster-wall.webp": {
    title: "Ten-Up Tour Poster Wall — Ocean City, MD",
    caption: "A ten-poster wall of Luke Borchelt Water Town Tour flyers wheat-pasted on a concrete underpass wall in Ocean City, Maryland — by Phantom Pasting",
  },

  // ── Luke Borchelt "Water Town" / MDDN Records — Nashville (stencils + snipes) ──
  "luke-borchelt-water-town-sticker-snipe-bridgestone-arena-nashville.webp": {
    title: "Luke Borchelt Pole Snipe — Bridgestone Arena, Nashville",
    caption: "Water Town by Luke Borchelt sticker snipe on a pole by Bridgestone Arena with a crowd crossing in downtown Nashville — campaign by Phantom Pasting",
  },
  "luke-borchelt-water-town-sticker-snipe-riverboats-nashville.webp": {
    title: "Luke Borchelt Pole Snipe — River District, Nashville",
    caption: "Water Town by Luke Borchelt sticker snipe on a downtown Nashville pole with a red Nashville Riverboats trolley behind — by Phantom Pasting",
  },
  "luke-borchelt-water-town-chalk-stencil-sidewalk-nashville.webp": {
    title: "Luke Borchelt Sidewalk Stencil — Nashville",
    caption: "Water Town by Luke Borchelt chalk-spray sidewalk stencil between two Spin share bikes in downtown Nashville — by Phantom Pasting",
  },
  "luke-borchelt-water-town-chalk-stencil-trash-can-nashville.webp": {
    title: "Luke Borchelt Sidewalk Stencil — Nashville",
    caption: "Water Town by Luke Borchelt chalk-spray sidewalk stencil beside a downtown Nashville trash can — by Phantom Pasting",
  },
  // ── Snipes & Sticker Posting — Calvin Priice / Incrediwear / Biodance ──
  "calvin-priice-sticker-pole-install-gas-station-los-angeles.webp": {
    title: "Calvin Priice pole sticker install — Los Angeles",
    caption: "Phantom Pasting crew installing a Calvin Priice QR sticker on a pole at a Los Angeles gas station",
  },
  "incrediwear-qr-sticker-pole-night-palm-boulevard.webp": {
    title: "Incrediwear pole snipe — palm boulevard at night",
    caption: "Incrediwear QR sticker on a pole at night beside a palm-lined boulevard — guerrilla advertising by Phantom Pasting",
  },

  // ── Street Flyering — windshield flyers + handbilling, Los Angeles ──
  "street-flyering-windshield-flyer-closeup-los-angeles.webp": {
    title: "Street flyering windshield flyer — Los Angeles",
    caption: "Phantom Pasting flyer placed under a windshield wiper on a parked car — Los Angeles street flyering",
  },
  "street-flyering-windshield-flyer-parked-cars-los-angeles.webp": {
    title: "Street flyering on parked cars — Los Angeles",
    caption: "Phantom Pasting windshield flyers on a row of parked cars along a Los Angeles street",
  },
  "street-flyering-windshield-flyer-tan-car-los-angeles.webp": {
    title: "Windshield flyer on a parked car — Los Angeles",
    caption: "Phantom Pasting flyer under the wiper of a parked car in a Los Angeles lot",
  },
  "street-flyering-windshield-flyer-parking-lot-sunset-los-angeles.webp": {
    title: "Windshield flyer in a parking lot at sunset — Los Angeles",
    caption: "Phantom Pasting windshield flyer on a car in a Los Angeles parking lot at sunset",
  },

  // ── Biodance "Hydrogel Splash" campaign — Los Angeles (latest) ────────
  "biodance-hydrogel-splash-wheat-paste-wall-los-angeles.webp": {
    title: "Biodance wheat paste poster wall — Los Angeles",
    caption: "Biodance \"We Are Making A Splash\" wheat paste poster wall with palm trees — Los Angeles campaign by Phantom Pasting",
  },
  "biodance-making-a-splash-poster-wall-the-grove-los-angeles.webp": {
    title: "Biodance The Grove poster wall — Los Angeles",
    caption: "Biodance \"We Are Making A Splash\" The Grove launch wheat paste poster wall — Los Angeles street advertising by Phantom Pasting",
  },
  "biodance-making-a-splash-wheat-paste-scaffold-wall-los-angeles.webp": {
    title: "Biodance wheat paste wall under scaffolding — Los Angeles",
    caption: "Biodance \"We Are Making A Splash\" wheat paste poster wall under scaffolding — Los Angeles guerrilla marketing by Phantom Pasting",
  },
  "biodance-making-a-splash-wheat-paste-underpass-wall-los-angeles.webp": {
    title: "Biodance wheat paste underpass wall — Los Angeles",
    caption: "Biodance \"We Are Making A Splash\" wheat paste poster wall under a Los Angeles underpass — guerrilla marketing by Phantom Pasting",
  },
  "biodance-making-a-splash-wheat-paste-plywood-wall-los-angeles.webp": {
    title: "Biodance wheat paste on plywood barrier — Los Angeles",
    caption: "Biodance \"We Are Making A Splash\" wheat paste posters on a plywood construction barrier — Los Angeles by Phantom Pasting",
  },
  "biodance-making-a-splash-wheat-paste-install-documentation-los-angeles.webp": {
    title: "Biodance wheat paste install documentation — Los Angeles",
    caption: "Photographer documenting a Biodance \"We Are Making A Splash\" wheat paste poster wall — Los Angeles by Phantom Pasting",
  },
  "biodance-making-a-splash-wheat-paste-storefront-night-los-angeles.webp": {
    title: "Biodance wheat paste storefront wall at night — Los Angeles",
    caption: "Biodance \"We Are Making A Splash\" wheat paste posters on a storefront wall at night — Los Angeles by Phantom Pasting",
  },
  "biodance-hydrogel-splash-sticker-wall-los-angeles.webp": {
    title: "Biodance Hydrogel Splash sticker on wall — Los Angeles",
    caption: "Biodance Hydrogel Splash die-cut sticker on painted street wall — Los Angeles guerrilla marketing by Phantom Pasting",
  },
  "biodance-hydrogel-splash-sticker-pole-night-los-angeles.webp": {
    title: "Biodance Hydrogel Splash pole sticker — Los Angeles nighttime",
    caption: "Biodance Hydrogel Splash sticker on street pole at night — Los Angeles guerrilla advertising by Phantom Pasting",
  },
  "biodance-glow-on-the-go-chalk-stencil-sidewalk-los-angeles.webp": {
    title: "Biodance Glow On The Go chalk stencil — Los Angeles sidewalk",
    caption: "Biodance \"Glow On The Go This Way\" pink chalk spray sidewalk stencil — Los Angeles guerrilla marketing by Phantom Pasting",
  },
  "biodance-glow-on-the-go-chalk-stencil-street-los-angeles.webp": {
    title: "Biodance Glow On The Go sidewalk stencil — Los Angeles street view",
    caption: "Biodance \"Glow On The Go This Way\" chalk spray sidewalk stencil with directional arrow — Los Angeles by Phantom Pasting",
  },

  "bedstuy-stencil.webp": {
    title: "Bedstuy chalk spray stencil — New York street campaign",
    caption: "Phantom Pasting chalk spray stencil activation in Bedford-Stuyvesant, New York",
  },
  "black-pearl-la-chalk-spray-stencil-sidewalk.webp": {
    title: "Black Pearl LA chalk spray stencil on sidewalk",
    caption: "Black Pearl LA brand chalk spray stencil applied to Los Angeles sidewalk — Phantom Pasting",
  },
  "black-pearl-la-stencil-template-grass.webp": {
    title: "Black Pearl stencil template on grass — Phantom Pasting",
    caption: "Custom stencil template positioned on grass before activation — Phantom Pasting",
  },
  "chalk-spray-stencil-sidewalk-guerrilla-marketing.webp": {
    title: "Chalk spray stencil sidewalk guerrilla marketing",
    caption: "Large-format chalk spray stencil guerrilla marketing activation on sidewalk",
  },
  "custom-stencil-template-cut-out-design.webp": {
    title: "Custom stencil template cut-out design",
    caption: "Custom-designed and cut stencil template for street-level campaign — Phantom Pasting",
  },
  "dont-fall-off-wheat-paste-building-bike-rack.webp": {
    title: "Don't Fall Off wheat paste poster — building with bike rack",
    caption: "Don't Fall Off brand wheat paste large-format poster on building wall, bike rack in foreground",
  },
  "dont-fall-off-wheat-paste-pedestrian-street-art.webp": {
    title: "Don't Fall Off wheat paste — pedestrian street art view",
    caption: "Don't Fall Off wheat paste poster at pedestrian eye level — street art style installation",
  },
  "dont-fall-off-wheat-paste-street-view-la.webp": {
    title: "Don't Fall Off wheat paste poster — street view Los Angeles",
    caption: "Don't Fall Off brand wheat paste poster campaign — street-level view in Los Angeles",
  },
  "dont-fall-off-wheat-paste-urban-wall-pink.webp": {
    title: "Don't Fall Off wheat paste on urban wall — pink colorway",
    caption: "Don't Fall Off wheat paste poster on urban wall, pink colorway — Phantom Pasting guerrilla campaign",
  },
  "dont-fall-off-wheat-paste-wall-closeup.webp": {
    title: "Don't Fall Off wheat paste wall closeup — large format poster",
    caption: "Closeup of Don't Fall Off large-format wheat paste poster on wall — Phantom Pasting",
  },
  "fashionpass-wheat-paste-campaign-poster-wall.webp": {
    title: "FashionPass wheat paste campaign poster wall — Los Angeles",
    caption: "FashionPass wheat paste poster campaign — full poster wall installation in Los Angeles",
  },
  "fashionpass-wheat-paste-street-art-wall-la.webp": {
    title: "FashionPass wheat paste street art wall — Los Angeles",
    caption: "FashionPass brand wheat paste street art wall — Phantom Pasting Los Angeles campaign",
  },
  "fashionpass-wheat-paste-street-postering-wall-los-angeles.webp": {
    title: "FashionPass wheat paste poster campaign wall — Los Angeles",
    caption: "FashionPass wheat paste poster campaign wall — Los Angeles street postering by Phantom Pasting",
  },
  "fifa-world-cup-atlanta-wall-installation.webp": {
    title: "FIFA World Cup wheat paste wall installation — Atlanta",
    caption: "FIFA World Cup 2026 official wheat paste wall installation by Phantom Pasting — Atlanta, Georgia",
  },
  "fifa-world-cup-poster-installation-closeup.webp": {
    title: "FIFA World Cup poster installation closeup",
    caption: "Closeup of FIFA World Cup poster installation — large-format wheat paste by Phantom Pasting",
  },
  "fifa-world-cup-poster-wall-angle-view.webp": {
    title: "FIFA World Cup poster wall — angle view Atlanta",
    caption: "Angle view of FIFA World Cup wheat paste poster wall installation — Atlanta",
  },
  "fifa-world-cup-poster-wall-gallery-wide.webp": {
    title: "FIFA World Cup poster wall — wide gallery shot",
    caption: "Wide gallery shot of FIFA World Cup wheat paste poster wall — Phantom Pasting Atlanta campaign",
  },
  "fifa-world-cup-poster-wall-street-perspective.webp": {
    title: "FIFA World Cup poster wall — street perspective Atlanta",
    caption: "Street-level perspective of FIFA World Cup wheat paste poster wall — Atlanta",
  },
  "fifa-world-cup-street-gallery-pedestrian-viewing.webp": {
    title: "FIFA World Cup street gallery — pedestrian viewing",
    caption: "Pedestrians viewing FIFA World Cup wheat paste street gallery — Phantom Pasting Atlanta",
  },
  "fifa-world-cup-wheat-paste-posters-closeup.webp": {
    title: "FIFA World Cup wheat paste posters — closeup detail",
    caption: "Closeup detail of FIFA World Cup wheat paste posters — Phantom Pasting installation",
  },
  "incrediwear-pole-wrap-guerrilla-advertising-night.webp": {
    title: "Incrediwear pole wrap guerrilla advertising — nighttime",
    caption: "Incrediwear brand pole wrap guerrilla advertising campaign — nighttime installation by Phantom Pasting",
  },

  // ── Arsenal Boxing "Step Into The Ring" 48x72 — Hollywood, Los Angeles ──
  "arsenal-boxing-48x72-wheat-paste-posters-hollywood-los-angeles.webp": {
    title: "Arsenal Boxing 48x72 Wheat Paste Posters — Hollywood, LA",
    caption: "Pair of 48x72 inch jumbo wheat paste posters for Arsenal Boxing School & Gym in Hollywood, Los Angeles — by Phantom Pasting",
  },
  "arsenal-boxing-wheat-paste-posters-plywood-wall-hollywood.webp": {
    title: "Arsenal Boxing Wheat Paste Posters — Plywood Wall, Hollywood",
    caption: "Arsenal Boxing large-format wheat paste posters on a plywood construction barrier in Hollywood, Los Angeles — by Phantom Pasting",
  },
  "arsenal-boxing-wheat-paste-poster-wall-street-view-los-angeles.webp": {
    title: "Arsenal Boxing Wheat Paste Poster Wall — Street View, LA",
    caption: "Street view of Arsenal Boxing 48x72 inch wheat paste posters on a roadside wall in Los Angeles — by Phantom Pasting",
  },
  "arsenal-boxing-step-into-the-ring-poster-scaffold-hollywood.webp": {
    title: "Arsenal Boxing Step Into The Ring Poster — Hollywood",
    caption: "Arsenal Boxing Step Into The Ring wheat paste poster under scaffolding in Hollywood, Los Angeles — by Phantom Pasting",
  },

  // ── FIFA World Cup 26 install — Pioneer Square, Seattle ──────────────
  "fifa-world-cup-wheat-paste-install-pioneer-square-seattle.webp": {
    title: "FIFA World Cup Wheat Paste Install — Pioneer Square, Seattle",
    caption: "Phantom Pasting installer brushing a FIFA World Cup 26 wheat paste poster smooth at Pioneer Square, Seattle",
  },
  "fifa-world-cup-poster-positioning-barricade-pioneer-square-seattle.webp": {
    title: "FIFA World Cup Poster Positioning — Pioneer Square, Seattle",
    caption: "Installer positioning a FIFA World Cup 26 poster on a construction barricade at Pioneer Square, Seattle",
  },
  "wheat-paste-install-rain-pioneer-square-seattle.webp": {
    title: "Wheat Paste Rain Install — Pioneer Square, Seattle",
    caption: "Phantom Pasting crew carrying FIFA World Cup posters through the rain at Pioneer Square, Seattle",
  },

  // ── Vaura Pilates chalk stencil campaign — Austin ─────────────────────
  "vaura-pilates-chalk-spray-stencil-sidewalk-street-view-austin.webp": {
    title: "Vaura Pilates chalk spray stencil — Austin sidewalk street view",
    caption: "Vaura Pilates chalk spray stencil on Austin sidewalk — street-level view, Phantom Pasting campaign",
  },
  "vaura-pilates-chalk-stencil-sidewalk-austin-texas.webp": {
    title: "Vaura Pilates chalk stencil on sidewalk — Austin Texas",
    caption: "Vaura Pilates chalk stencil guerrilla marketing on Austin Texas sidewalk — Phantom Pasting",
  },
  "vaura-pilates-sidewalk-chalk-stencil-guerrilla-marketing-austin.webp": {
    title: "Vaura Pilates sidewalk chalk stencil — Austin guerrilla marketing",
    caption: "Vaura Pilates sidewalk chalk stencil guerrilla marketing campaign — Austin Texas by Phantom Pasting",
  },

  // ── Process / behind-the-scenes — Los Angeles wall prep ───────────────
  "wheat-paste-crew-power-washing-wall-los-angeles.webp": {
    title: "Wheat paste crew power washing wall — Los Angeles prep",
    caption: "Phantom Pasting crew power washing Los Angeles wall surface before wheat paste poster install",
  },
  "wheat-paste-installer-cleaning-wall-los-angeles.webp": {
    title: "Wheat paste installer cleaning wall — Los Angeles surface prep",
    caption: "Phantom Pasting installer cleaning Los Angeles wall surface before campaign install",
  },
  "wheat-paste-installer-scraping-old-posters-los-angeles.webp": {
    title: "Wheat paste installer scraping old posters — Los Angeles wall prep",
    caption: "Phantom Pasting crew scraping old posters from Los Angeles wall before wheat paste install",
  },
  "wheat-paste-wall-blank-before-install-los-angeles.webp": {
    title: "Blank wall before wheat paste install — Los Angeles",
    caption: "Clean Los Angeles wall surface prepared and ready for wheat paste poster campaign install",
  },
  "wheat-paste-wall-location-los-angeles-wide.webp": {
    title: "Wheat paste wall location — wide shot Los Angeles",
    caption: "Wide shot of prime Los Angeles wheat paste wall location — Phantom Pasting campaign site scouting",
  },
  "wheat-paste-wall-location-street-corner-los-angeles.webp": {
    title: "Wheat paste wall location — Los Angeles street corner",
    caption: "High-traffic Los Angeles street corner wheat paste wall location — Phantom Pasting campaign site",
  },

  "sticker-campaign-street-intersection-urban.webp": {
    title: "Sticker campaign at street intersection — urban guerrilla marketing",
    caption: "Street intersection sticker guerrilla marketing campaign — urban advertising by Phantom Pasting",
  },
  "street-pole-sticker-campaign-urban-advertising.webp": {
    title: "Street pole sticker campaign — urban advertising",
    caption: "Urban street pole sticker campaign installation — guerrilla advertising by Phantom Pasting",
  },

  // ── New York City fall run — Sept 18–20, 2026 ──
  "calvin-priice-wheat-paste-four-poster-set-green-barricade-harlem-nyc.webp": {
    title: "Calvin Priice Four-Poster Set on a Green Barricade — Harlem, NYC",
    caption: "Four Calvin Priice single-release posters wheat-pasted as a set on a green construction barricade in Harlem, New York — by Phantom Pasting",
  },
  "calvin-priice-wheat-paste-posters-scaffolding-pedestrians-chelsea-nyc.webp": {
    title: "Calvin Priice Posters Under Scaffolding — Chelsea, NYC",
    caption: "Calvin Priice wheat paste posters on a scaffolding wall in Chelsea, New York, with pedestrians walking past — by Phantom Pasting",
  },
  "abff-pop-up-chalk-stencil-qr-code-sidewalk-noho-nyc.webp": {
    title: "ABFF Pop Up Chalk Stencil with QR Code — NoHo, NYC",
    caption: "ABFF Pop Up chalk spray stencil with a QR code on a NoHo sidewalk in New York as pedestrians step past — by Phantom Pasting",
  },
  "gerbil-podcast-wheat-paste-poster-install-night-silver-lake-los-angeles.webp": {
    title: "Gerbil Podcast Poster Install at Night — Silver Lake, LA",
    caption: "Installer smoothing a Gerbil podcast wheat paste poster onto a plywood wall at night in Silver Lake, Los Angeles — by Phantom Pasting",
  },
  "abff-pop-up-calvin-priice-gerbil-wheat-paste-posters-green-barricade-harlem-nyc.webp": {
    title: "NYC Wheat Paste Posters on a Green Barricade — Harlem",
    caption: "Calvin Priice, Gerbil podcast, and ABFF Pop Up wheat paste posters wrapping a green construction barricade on a Harlem corner in New York — by Phantom Pasting",
  },
  "abff-pop-up-wheat-paste-poster-wall-pedestrians-upper-west-side-nyc.webp": {
    title: "ABFF Pop Up Poster Wall with Pedestrians — Upper West Side, NYC",
    caption: "Pedestrians walking past a wall of ABFF Pop Up, Gerbil podcast, and Calvin Priice wheat paste posters on the Upper West Side of Manhattan — by Phantom Pasting",
  },
  "abff-pop-up-calvin-priice-wheat-paste-poster-grid-upper-west-side-nyc.webp": {
    title: "ABFF Pop Up Eight-Poster Grid — Upper West Side, NYC",
    caption: "Eight-poster grid of ABFF Pop Up New York and Calvin Priice wheat paste posters on a gray wall on the Upper West Side, New York — by Phantom Pasting",
  },
  "calvin-priice-abff-pop-up-wheat-paste-posters-subway-entrance-union-square-nyc.webp": {
    title: "Wheat Paste Posters by the Subway Entrance — Union Square, NYC",
    caption: "Calvin Priice and ABFF Pop Up wheat paste posters on a green board beside a subway entrance at Union Square, New York, at night — by Phantom Pasting",
  },
  "calvin-priice-abff-pop-up-wheat-paste-posters-pedestrian-union-square-night-nyc.webp": {
    title: "Union Square Posters, Pedestrian Pass-by — NYC",
    caption: "Pedestrian passing Calvin Priice and ABFF Pop Up wheat paste posters at a Union Square subway entrance in New York at night — by Phantom Pasting",
  },
  "calvin-priice-wheat-paste-posters-storefront-corner-east-village-night-nyc.webp": {
    title: "Calvin Priice Posters on a Storefront Corner — East Village, NYC",
    caption: "Calvin Priice wheat paste posters on a black storefront corner in the East Village, New York, at night — by Phantom Pasting",
  },
  "abff-pop-up-calvin-priice-wheat-paste-poster-block-white-brick-williamsburg-brooklyn.webp": {
    title: "ABFF Pop Up Poster Block on White Brick — Williamsburg, Brooklyn",
    caption: "Block of ABFF Pop Up New York wheat paste posters below a Calvin Priice poster on a white brick wall in Williamsburg, Brooklyn — by Phantom Pasting",
  },

  // ── Asher Levine — Los Angeles (Sept 2026 fashion-week run) ──
  "asher-levine-wheat-paste-posters-white-wall-echo-park-los-angeles.webp": {
    title: "Asher Levine Wheat Paste Posters — Echo Park, LA",
    caption: "Four Asher Levine fashion campaign posters wheat-pasted in a row on a white sticker-covered wall in Echo Park, Los Angeles — by Phantom Pasting",
  },
  "asher-levine-wheat-paste-poster-run-angle-echo-park-los-angeles.webp": {
    title: "Asher Levine Poster Run, Angled View — Echo Park, LA",
    caption: "Angled view of the four-poster Asher Levine wheat paste run along a white wall in Echo Park, Los Angeles — by Phantom Pasting",
  },
  "asher-levine-wheat-paste-posters-pedestrian-fashion-district-dtla.webp": {
    title: "Asher Levine Wheat Paste Posters — Fashion District, DTLA",
    caption: "Pedestrian walking past Asher Levine wheat paste posters on a weathered wall in the Fashion District, Downtown Los Angeles — by Phantom Pasting",
  },
  "asher-levine-wheat-paste-four-poster-set-fairfax-los-angeles.webp": {
    title: "Asher Levine Four-Poster Set — Fairfax, LA",
    caption: "Close view of the four Asher Levine campaign posters wheat-pasted side by side beneath concert flyers in the Fairfax District, Los Angeles — by Phantom Pasting",
  },
  "asher-levine-wheat-paste-posters-corner-building-fairfax-los-angeles.webp": {
    title: "Asher Levine Posters, Corner Building — Fairfax, LA",
    caption: "Street view of Asher Levine wheat paste posters on the corner of a tan building in the Fairfax District, Los Angeles — by Phantom Pasting",
  },
  "asher-levine-wheat-paste-posters-couple-walking-mid-wilshire-los-angeles.webp": {
    title: "Asher Levine Wheat Paste Posters — Mid-Wilshire, LA",
    caption: "Couple walking past Asher Levine wheat paste posters on a sunlit stucco wall in Mid-Wilshire, Los Angeles — by Phantom Pasting",
  },
  "asher-levine-wheat-paste-posters-plywood-wall-east-hollywood.webp": {
    title: "Asher Levine Posters on Plywood — East Hollywood, LA",
    caption: "Asher Levine wheat paste posters on a plywood-boarded wall at golden hour in East Hollywood, Los Angeles — by Phantom Pasting",
  },
  "asher-levine-wheat-paste-posters-black-barricade-golden-hour-hollywood.webp": {
    title: "Asher Levine Posters on Barricade — Hollywood Blvd, LA",
    caption: "Four Asher Levine campaign posters wheat-pasted on a black construction barricade at dusk on Hollywood Boulevard, East Hollywood — by Phantom Pasting",
  },

  // ── Zach John King "I'm What You Get" — Downtown Nashville ──
  "zach-john-king-im-what-you-get-wheat-paste-poster-grid-storefront-nashville.webp": {
    title: "Zach John King Wheat Paste Poster Grid — Downtown Nashville",
    caption: "Sixteen-poster grid of Zach John King I'm What You Get wheat paste posters on a black storefront in downtown Nashville — by Phantom Pasting",
  },
  "zach-john-king-im-what-you-get-wheat-paste-poster-row-black-storefront-nashville.webp": {
    title: "Zach John King Nine-Poster Row — Downtown Nashville",
    caption: "Row of nine Zach John King I'm What You Get wheat paste posters below a storefront window in downtown Nashville — by Phantom Pasting",
  },
  "zach-john-king-im-what-you-get-wheat-paste-posters-plywood-barricade-nashville.webp": {
    title: "Zach John King Plywood Barricade Posters — Nashville",
    caption: "Zach John King I'm What You Get wheat paste posters on a plywood construction barricade in Nashville — by Phantom Pasting",
  },
  "zach-john-king-im-what-you-get-wheat-paste-poster-grid-garage-door-nashville.webp": {
    title: "Zach John King Garage Door Poster Grid — Nashville",
    caption: "Twelve Zach John King I'm What You Get posters wheat-pasted in a grid on a gray garage door in Nashville — by Phantom Pasting",
  },
  "zach-john-king-im-what-you-get-wheat-paste-posters-brick-wall-nashville.webp": {
    title: "Zach John King Brick Wall Poster Run — Nashville",
    caption: "Six Zach John King I'm What You Get wheat paste posters in a row on a weathered brick wall in Nashville — by Phantom Pasting",
  },
  "zach-john-king-im-what-you-get-wheat-paste-posters-plywood-wall-nashville.webp": {
    title: "Zach John King Plywood Wall Posters — Nashville",
    caption: "Six-poster block of Zach John King I'm What You Get wheat paste posters on a plywood wall in Nashville — by Phantom Pasting",
  },
  "zach-john-king-im-what-you-get-wheat-paste-street-corner-pedestrians-nashville.webp": {
    title: "Zach John King Street Corner Posters — Downtown Nashville",
    caption: "Pedestrians walking past Zach John King I'm What You Get wheat paste posters on a downtown Nashville street corner — by Phantom Pasting",
  },
  "zach-john-king-im-what-you-get-wheat-paste-pedestrian-walking-nashville.webp": {
    title: "Zach John King Posters, Pedestrian View — Nashville",
    caption: "Pedestrian walking past a six-poster grid of Zach John King I'm What You Get wheat paste posters in downtown Nashville — by Phantom Pasting",
  },
  "zach-john-king-im-what-you-get-wheat-paste-poster-wall-greenspace-nashville.webp": {
    title: "Zach John King Greenspace Poster Wall — Nashville",
    caption: "Freestanding wall of eight Zach John King I'm What You Get wheat paste posters on a grassy Nashville greenspace — by Phantom Pasting",
  },
  "zach-john-king-im-what-you-get-wheat-paste-concrete-wall-park-nashville.webp": {
    title: "Zach John King Park Wall Posters — Nashville",
    caption: "Zach John King I'm What You Get wheat paste posters wrapping a concrete wall beside trees in a Nashville park — by Phantom Pasting",
  },
  "zach-john-king-im-what-you-get-wheat-paste-wall-street-view-nashville.webp": {
    title: "Zach John King Poster Wall Street View — Nashville",
    caption: "Street view of a Zach John King I'm What You Get wheat paste poster wall behind parked cars in Nashville — by Phantom Pasting",
  },
  "zach-john-king-im-what-you-get-wheat-paste-posters-white-brick-nashville.webp": {
    title: "Zach John King White Brick Wall Posters — Nashville",
    caption: "Four Zach John King I'm What You Get wheat paste posters on a white brick wall in Nashville — by Phantom Pasting",
  },
};

// ── Page → images mapping ─────────────────────────────────────────────────────
// Google prefers images attributed to the page they appear on. Images can
// appear on multiple pages — that's expected and not penalized.
const PAGE_IMAGES: Record<string, string[]> = {
  // Gallery — all campaign photography
  "/gallery": Object.keys(IMAGE_META),

  "/blog/instagram-ooh-advertising": [
    "instagram-panel-beside-turtle-beach-miami.webp",
    "instagram-ooh-miami-construction-fence.webp",
  ],

  "/blog/how-denver-welcomed-sarah-gorden": [
    "how-denver-welcomed-sarah-gorden-hero.webp",
    "denver-sarah-gorden-wheat-pasting-1.webp",
    "denver-sarah-gorden-wheat-pasting-2.webp",
    "denver-sarah-gorden-wheat-pasting-3.webp",
    "denver-sarah-gorden-wheat-pasting-4.webp",
  ],

  "/blog/gta-iv-vice-city-marketing-wheat-paste": [
    "vice-city-streetwear-rideshare.webp",
    "vice-city-car-wrap.webp",
    "gta-vice-city-wheat-paste-posters-ripped.webp",
    "gta-vice-city-wheat-paste-posters-reinstalled.webp",
  ],

  // Work / Case Studies
  "/work/nokia-bell-labs-helix-new-jersey": [
    "nokia-bell-labs-wheat-paste-installer-48x72-posters-helix-new-brunswick-nj.webp",
    "nokia-bell-labs-48x72-wheat-paste-poster-row-construction-fence-new-brunswick-nj.webp",
    "nokia-bell-labs-wheat-paste-poster-series-blue-hoarding-helix-new-brunswick.webp",
    "nokia-bell-labs-wheat-paste-posters-helix-plaza-arches-new-brunswick-nj.webp",
    "nokia-bell-labs-48x72-wheat-paste-posters-covered-walkway-new-brunswick.webp",
    "nokia-bell-labs-wheat-paste-poster-wall-dusk-helix-new-brunswick-nj.webp",
    "nokia-bell-labs-wheat-paste-posters-night-construction-fence-new-brunswick.webp",
  ],
  "/locations/new-jersey": [
    "nokia-bell-labs-wheat-paste-installer-48x72-posters-helix-new-brunswick-nj.webp",
    "nokia-bell-labs-wheat-paste-posters-helix-plaza-arches-new-brunswick-nj.webp",
  ],
  "/locations/philadelphia": [
    "nokia-bell-labs-wheat-paste-installer-48x72-posters-helix-new-brunswick-nj.webp",
    "nokia-bell-labs-wheat-paste-poster-series-blue-hoarding-helix-new-brunswick.webp",
  ],
  "/work/fashionpass-los-angeles": [
    "fashionpass-wheat-paste-campaign-poster-wall.webp",
    "fashionpass-wheat-paste-street-art-wall-la.webp",
    "fashionpass-wheat-paste-street-postering-wall-los-angeles.webp",
  ],
  "/work/fifa-world-cup-atlanta": [
    "fifa-world-cup-atlanta-wall-installation.webp",
    "fifa-world-cup-poster-installation-closeup.webp",
    "fifa-world-cup-poster-wall-angle-view.webp",
    "fifa-world-cup-poster-wall-gallery-wide.webp",
    "fifa-world-cup-poster-wall-street-perspective.webp",
    "fifa-world-cup-street-gallery-pedestrian-viewing.webp",
    "fifa-world-cup-wheat-paste-posters-closeup.webp",
  ],
  "/work/incrediwear-street-campaign": [
    "incrediwear-pole-wrap-guerrilla-advertising-night.webp",
    "sticker-campaign-street-intersection-urban.webp",
    "street-pole-sticker-campaign-urban-advertising.webp",
  ],

  // Services pages
  "/services/wheat-pasting": [
    "asher-levine-wheat-paste-four-poster-set-fairfax-los-angeles.webp",
    "calvin-priice-wheat-paste-posters-green-construction-fence-angle-east-harlem-nyc.webp",
    "dont-fall-off-wheat-paste-building-bike-rack.webp",
    "dont-fall-off-wheat-paste-pedestrian-street-art.webp",
    "dont-fall-off-wheat-paste-street-view-la.webp",
    "dont-fall-off-wheat-paste-urban-wall-pink.webp",
    "dont-fall-off-wheat-paste-wall-closeup.webp",
    "fashionpass-wheat-paste-campaign-poster-wall.webp",
  ],
  "/services/chalk-spray-stencils": [
    "werner-bronkhorst-big-balls-chalk-stencil-melrose-avenue-los-angeles.webp",
    "werner-bronkhorst-big-balls-chalk-stencil-north-highland-los-angeles.webp",
    "luke-borchelt-water-town-chalk-stencil-sidewalk-nashville.webp",
    "luke-borchelt-water-town-chalk-stencil-trash-can-nashville.webp",
    "bedstuy-stencil.webp",
    "black-pearl-la-chalk-spray-stencil-sidewalk.webp",
    "black-pearl-la-stencil-template-grass.webp",
    "chalk-spray-stencil-sidewalk-guerrilla-marketing.webp",
    "custom-stencil-template-cut-out-design.webp",
    "vaura-pilates-chalk-spray-stencil-sidewalk-street-view-austin.webp",
  ],
  "/services/full-impact-campaigns": [
    "biodance-hydrogel-splash-wheat-paste-wall-los-angeles.webp",
    "black-pearl-la-chalk-spray-stencil-sidewalk.webp",
    "calvin-priice-sticker-pole-install-gas-station-los-angeles.webp",
    "fifa-world-cup-poster-wall-gallery-wide.webp",
  ],
  "/services/snipes": [
    "calvin-priice-sticker-pole-install-gas-station-los-angeles.webp",
    "biodance-hydrogel-splash-sticker-wall-los-angeles.webp",
    "biodance-hydrogel-splash-sticker-pole-night-los-angeles.webp",
    "incrediwear-qr-sticker-pole-night-intersection.webp",
  ],
  "/services/street-flyering": [
    "street-flyering-windshield-flyer-closeup-los-angeles.webp",
    "street-flyering-windshield-flyer-parked-cars-los-angeles.webp",
    "street-flyering-windshield-flyer-tan-car-los-angeles.webp",
    "street-flyering-windshield-flyer-parking-lot-sunset-los-angeles.webp",
  ],

  // City pages — hero/OG images used in those markets
  "/locations/los-angeles": [
    "asher-levine-wheat-paste-posters-white-wall-echo-park-los-angeles.webp",
    "asher-levine-wheat-paste-posters-pedestrian-fashion-district-dtla.webp",
    "asher-levine-wheat-paste-posters-black-barricade-golden-hour-hollywood.webp",
    "biodance-hydrogel-splash-wheat-paste-wall-los-angeles.webp",
    "biodance-glow-on-the-go-chalk-stencil-sidewalk-los-angeles.webp",
    "arsenal-boxing-48x72-wheat-paste-posters-hollywood-los-angeles.webp",
    "fashionpass-wheat-paste-street-postering-wall-los-angeles.webp",
    "dont-fall-off-wheat-paste-street-view-la.webp",
    "black-pearl-la-chalk-spray-stencil-sidewalk.webp",
    "calvin-priice-sticker-pole-install-gas-station-los-angeles.webp",
    "biodance-hydrogel-splash-sticker-wall-los-angeles.webp",
  ],
  "/locations/austin": [
    "vaura-pilates-chalk-spray-stencil-sidewalk-street-view-austin.webp",
    "vaura-pilates-chalk-stencil-sidewalk-austin-texas.webp",
    "vaura-pilates-sidewalk-chalk-stencil-guerrilla-marketing-austin.webp",
  ],
  "/locations/atlanta": [
    "fifa-world-cup-atlanta-wall-installation.webp",
    "fifa-world-cup-poster-wall-gallery-wide.webp",
  ],
  "/locations/new-york": [
    "calvin-priice-wheat-paste-eight-poster-grid-green-construction-fence-east-harlem-nyc.webp",
    "abff-pop-up-chalk-stencil-qr-code-sidewalk-noho-nyc.webp",
    "abff-pop-up-wheat-paste-poster-wall-pedestrians-upper-west-side-nyc.webp",
    "calvin-priice-abff-pop-up-wheat-paste-posters-subway-entrance-union-square-nyc.webp",
    "abff-pop-up-calvin-priice-wheat-paste-poster-block-white-brick-williamsburg-brooklyn.webp",
    "bedstuy-stencil.webp",
    "incrediwear-pole-wrap-guerrilla-advertising-night.webp",
  ],
  "/locations/nashville": [
    "zach-john-king-im-what-you-get-wheat-paste-poster-grid-storefront-nashville.webp",
    "zach-john-king-im-what-you-get-wheat-paste-street-corner-pedestrians-nashville.webp",
    "zach-john-king-im-what-you-get-wheat-paste-posters-plywood-barricade-nashville.webp",
    "luke-borchelt-water-town-chalk-stencil-sidewalk-nashville.webp",
    "luke-borchelt-water-town-sticker-snipe-bridgestone-arena-nashville.webp",
  ],
};

// ── XML builder ───────────────────────────────────────────────────────────────

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildImageSitemap(): string {
  // Verify gallery dir exists at build time
  const galleryDir = join(process.cwd(), "public", "gallery");
  const blogDir = join(process.cwd(), "public", "blog");
  const galleryExists = existsSync(galleryDir);

  // Cross-check: warn about any images in PAGE_IMAGES not in IMAGE_META
  const knownImages = new Set(Object.keys(IMAGE_META));
  const galleryFiles = galleryExists
    ? new Set(readdirSync(galleryDir).filter((f) => f.endsWith(".webp") || f.endsWith(".jpg") || f.endsWith(".png")))
    : new Set<string>();

  // Install photography lives in /public/gallery. A few blog-only reference
  // photos live in /public/blog and must not be attributed to /gallery.
  function imageUrl(imgFile: string): string | null {
    if (galleryFiles.has(imgFile)) return `${BASE}/gallery/${imgFile}`;
    if (existsSync(join(blogDir, imgFile))) return `${BASE}/blog/${imgFile}`;
    return null;
  }

  const entries: string[] = [];

  for (const [pagePath, images] of Object.entries(PAGE_IMAGES)) {
    const pageUrl = `${BASE}${pagePath}`;
    const imageBlocks: string[] = [];

    for (const imgFile of images) {
      // The gallery page only lists files that are actually in /public/gallery.
      if (pagePath === "/gallery" && !galleryFiles.has(imgFile)) continue;

      const imgUrl = imageUrl(imgFile);
      if (!imgUrl) continue;

      const meta = knownImages.has(imgFile) ? IMAGE_META[imgFile] : null;

      imageBlocks.push(`    <image:image>
      <image:loc>${escapeXml(imgUrl)}</image:loc>${
        meta
          ? `
      <image:title>${escapeXml(meta.title)}</image:title>
      <image:caption>${escapeXml(meta.caption)}</image:caption>`
          : ""
      }
    </image:image>`);
    }

    if (imageBlocks.length === 0) continue;

    entries.push(`  <url>
    <loc>${escapeXml(pageUrl)}</loc>
${imageBlocks.join("\n")}
  </url>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries.join("\n")}
</urlset>`;
}

// ── Route handler ─────────────────────────────────────────────────────────────

export function GET() {
  const xml = buildImageSitemap();
  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      // Edge-cached for 24h; auto-invalidated on next Netlify deploy
      "Cache-Control": "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
