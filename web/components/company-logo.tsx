import logos from "@/lib/company-logos.json";

export function CompanyLogo({ id, name, compact = false }: { id: string; name: string; compact?: boolean }) {
  const logo = logos[id as keyof typeof logos];
  if (!logo) return <span className="company-logo-fallback">{name}</span>;
  return <span className={`company-logo${compact ? " company-logo-compact" : ""}`}>
    {/* Original official assets are bundled locally, preserving their proportions. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={`/brands/${logo.file}`} alt={`${name} logo`} className={logo.kind === "wordmark" ? "company-wordmark" : "company-mark"} width={logo.kind === "wordmark" ? 104 : 40} height={40} />
  </span>;
}
