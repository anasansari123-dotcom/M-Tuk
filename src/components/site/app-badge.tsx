import { cn } from "@/lib/utils";

function PlayIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path fill="#00D7FE" d="M3.6 2.3c-.3.3-.4.7-.4 1.3v16.8c0 .6.1 1 .4 1.3l9.3-9.7-9.3-9.7Z" />
      <path fill="#FFCE00" d="m16 15.1-3.1-3.1L16 8.9l3.7 2.1c1 .6 1 1.5 0 2.1L16 15.1Z" />
      <path fill="#FF3A44" d="m16 15.1-3.1-3.1-9.3 9.7c.4.4.9.4 1.6.1L16 15.1Z" />
      <path fill="#00F076" d="M16 8.9 5.2 2.2c-.7-.3-1.2-.3-1.6.1l9.3 9.7L16 8.9Z" />
    </svg>
  );
}

// Google Play button. Without a link (app not published yet) it shows a "Coming soon" badge
// instead of a dead link.
export function AppBadge({ href, label, tone = "dark" }: { href: string; label: string; tone?: "dark" | "light" }) {
  const dark = tone === "dark";
  const body = (
    <>
      <PlayIcon className="size-7 shrink-0" />
      <span className="text-left leading-tight whitespace-nowrap">
        <span className={cn("block text-[11px]", dark ? "text-white/70" : "text-[#71869A]")}>
          {href ? "Get it on Google Play" : "Coming soon on Google Play"}
        </span>
        <span className="block font-bold">{label}</span>
      </span>
    </>
  );
  const classes = cn(
    "inline-flex h-12 w-full shrink-0 items-center justify-center gap-3 rounded-2xl px-5 sm:w-auto",
    dark ? "bg-black text-white" : "border border-[#DCE7F0] bg-white text-[#042D58]",
  );

  if (!href) {
    return (
      <span className={cn(classes, "cursor-default opacity-90")} aria-label={`${label}: coming soon on Google Play`}>
        {body}
      </span>
    );
  }
  return (
    <a href={href} target="_blank" rel="noreferrer" className={cn(classes, "hover:opacity-90")}>
      {body}
    </a>
  );
}
