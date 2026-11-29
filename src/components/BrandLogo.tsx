import { siteConfig } from "@/config/siteConfig";

interface Props {
  variant?: "full" | "mark";
  size?: number;
  className?: string;
}

/**
 * Chronograph ring + orbiting live-pulse satellite + wordmark.
 * Colors come from theme CSS variables, so it adapts to all five themes.
 */
export default function BrandLogo({ variant = "full", size = 36, className = "" }: Props) {
  const [a, b] = siteConfig.nameParts;
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" role="img" aria-label={`${siteConfig.name} logo`}>
        <circle cx="24" cy="24" r="20" className="stroke-digits" strokeWidth="2.5" />
        <path d="M24 7v3M41 24h-3M24 41v-3M7 24h3" className="stroke-digits" strokeWidth="2" strokeLinecap="round" />
        <ellipse
          cx="24" cy="24" rx="20" ry="8" transform="rotate(-28 24 24)"
          className="stroke-accent" strokeWidth="1.75" strokeDasharray="2 3"
        />
        <path d="M24 24V11M24 24l8 5" className="stroke-digits" strokeWidth="2.75" strokeLinecap="round" />
        <circle cx="24" cy="24" r="2.5" className="fill-digits" />
        <circle cx="41.7" cy="14.6" r="3.5" className="logo-pulse fill-accent" opacity=".5" />
        <circle cx="41.7" cy="14.6" r="3.5" className="fill-accent" />
      </svg>
      {variant === "full" && (
        <span className="text-lg font-extrabold tracking-tight text-digits">
          {a}
          <span className="text-accent">{b}</span>
        </span>
      )}
    </span>
  );
}
