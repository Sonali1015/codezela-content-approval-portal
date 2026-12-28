// Crisp, self-contained SVG data URI generators so all campaign & post artwork
// renders reliably offline with zero broken external image requests.

function encodeSvg(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function makePosterSvg(
  title: string,
  subtitle: string,
  badge: string,
  bgStart: string,
  bgEnd: string,
  accent: string
): string {
  return encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" width="900" height="720" viewBox="0 0 900 720">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bgStart}"/>
      <stop offset="100%" stop-color="${bgEnd}"/>
    </linearGradient>
    <radialGradient id="glow" cx="78%" cy="22%" r="55%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="900" height="720" fill="url(#g)"/>
  <rect width="900" height="720" fill="url(#glow)"/>
  <path d="M0 530 Q220 430 460 500 T900 460 L900 720 L0 720 Z" fill="#000000" fill-opacity="0.22"/>
  <path d="M0 590 Q280 510 560 575 T900 545 L900 720 L0 720 Z" fill="#000000" fill-opacity="0.28"/>
  <rect x="64" y="64" width="220" height="40" rx="20" fill="#FFFFFF" fill-opacity="0.18"/>
  <text x="174" y="90" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="700" fill="#FFFFFF" letter-spacing="1.5">${badge}</text>
  <text x="64" y="340" font-family="system-ui, -apple-system, sans-serif" font-size="78" font-weight="800" fill="#FFFFFF" letter-spacing="-2">${title}</text>
  <text x="64" y="405" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="500" fill="#FFFFFF" fill-opacity="0.88">${subtitle}</text>
  <rect x="64" y="610" width="210" height="48" rx="24" fill="${accent}"/>
  <text x="169" y="641" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="700" fill="#FFFFFF">BOOK NOW</text>
</svg>`);
}

export const ARTWORK = {
  georgia: makePosterSvg(
    "Georgia",
    "Discover the enchanting beauty of Caucasus",
    "BAURS TRAVELS",
    "#14532D",
    "#064E3B",
    "#10B981"
  ),
  rome: makePosterSvg(
    "ROME",
    "Trip to Italy • Heritage & Culinary Tour",
    "TRAVEL VLOG",
    "#78350F",
    "#451A03",
    "#F59E0B"
  ),
  maldives: makePosterSvg(
    "Maldives",
    "Overwater Villas • Jan 2027 Escape",
    "SPECIAL OFFER",
    "#0E7490",
    "#164E63",
    "#06B6D4"
  ),
  sriLanka1: makePosterSvg(
    "Sri Lanka",
    "Slide 1: Sigiriya & Cultural Triangle",
    "CAROUSEL 1/3",
    "#3B0764",
    "#1E1B4B",
    "#D900FF"
  ),
  sriLanka2: makePosterSvg(
    "Departure",
    "Slide 2: Departs 14 January 2027 • Colombo",
    "CAROUSEL 2/3",
    "#4C1D95",
    "#1E1B4B",
    "#D900FF"
  ),
  sriLanka3: makePosterSvg(
    "Southern Coast",
    "Slide 3: Galle Fort & Whale Watching",
    "CAROUSEL 3/3",
    "#0F766E",
    "#134E4A",
    "#14B8A6"
  ),
  linkedinArticle: makePosterSvg(
    "2027 Travel",
    "The Future of Meaningful & Sustainable Travel",
    "LINKEDIN ARTICLE",
    "#0F172A",
    "#1E293B",
    "#3B82F6"
  ),
  campaignBanner: makePosterSvg(
    "Jan 2027",
    "Coastal & Cultural Escapes Campaign",
    "ACTIVE CAMPAIGN",
    "#065F46",
    "#0F172A",
    "#D900FF"
  ),
};
