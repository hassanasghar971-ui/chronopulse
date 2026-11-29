/** Raw SVG string of the brand mark, used by apple-icon and OG image generation. */
export function logoSvg(opts: { background?: boolean; rounded?: boolean } = {}) {
  const { background = true, rounded = true } = opts;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
${background ? `<rect width="48" height="48" rx="${rounded ? 11 : 0}" fill="#090D16"/>` : ""}
<g transform="translate(24 24) scale(${background ? 0.85 : 1}) translate(-24 -24)" stroke-linecap="round">
<circle cx="24" cy="24" r="20" stroke="#F8FAFC" stroke-width="2.5"/>
<path d="M24 7v3M41 24h-3M24 41v-3M7 24h3" stroke="#F8FAFC" stroke-width="2"/>
<ellipse cx="24" cy="24" rx="20" ry="8" transform="rotate(-28 24 24)" stroke="#38BDF8" stroke-width="1.75" stroke-dasharray="2 3"/>
<path d="M24 24V11M24 24l8 5" stroke="#F8FAFC" stroke-width="2.75"/>
<circle cx="24" cy="24" r="2.5" fill="#F8FAFC"/>
<circle cx="41.7" cy="14.6" r="3.5" fill="#38BDF8"/>
</g></svg>`;
}

export const svgDataUri = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
