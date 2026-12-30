import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export const wrap = "mx-auto w-full max-w-[76rem] px-5 sm:px-8";

const buttonLooks = {
  primary: "bg-leaf-deep text-white hover:bg-[#00652f]",
  outline: "border border-navy/25 text-navy hover:border-navy hover:bg-navy hover:text-white",
  light: "bg-white text-navy hover:bg-mist",
  earn: "bg-marigold text-navy hover:bg-[#ffbd38]",
  ghost: "border border-white/40 text-white hover:bg-white/10",
};

export function ButtonLink({
  href,
  look = "primary",
  className,
  children,
}: {
  href: string;
  look?: keyof typeof buttonLooks;
  className?: string;
  children: ReactNode;
}) {
  const classes = cn(
    "inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 font-semibold whitespace-nowrap transition-colors active:scale-[0.98]",
    "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-marigold",
    buttonLooks[look],
    className,
  );
  return /^(tel:|mailto:|https?:)/.test(href) ? (
    <a href={href} className={classes}>
      {children}
    </a>
  ) : (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}

export function Heading({ title, body, dark = false, className }: { title: string; body?: string; dark?: boolean; className?: string }) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <h2 className={cn("text-3xl leading-[1.12] font-bold tracking-[-0.025em] text-balance sm:text-[2.75rem]", dark ? "text-white" : "text-navy")}>
        {title}
      </h2>
      {body ? <p className={cn("mt-4 text-lg leading-8 text-pretty", dark ? "text-white/80" : "text-slate-ink")}>{body}</p> : null}
    </div>
  );
}

// A real app screenshot in a plain phone frame.
export function Phone({ src, alt, className, sizes = "300px" }: { src: string; alt: string; className?: string; sizes?: string }) {
  return (
    <div className={cn("relative aspect-[9/16] overflow-hidden rounded-[2.25rem] border-[7px] border-[#0b1b2b] bg-mist shadow-[0_24px_60px_rgba(4,45,88,0.22)]", className)}>
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover object-top" />
    </div>
  );
}

// MTUK e-rickshaws in slanted panels that drive in on load (styles: .fleet in globals.css).
export function Fleet({ pair = false }: { pair?: boolean }) {
  const vehicles = pair ? ["blue", "green"] : ["red", "blue", "green"];
  return (
    <div className="fleet" data-panels={vehicles.length} role="img" aria-label={`MTUK e-rickshaws in ${pair ? "blue and green" : "red, blue and green"}`}>
      {vehicles.map((color) => (
        <div key={color}>
          <Image src={`/rides/hero-${color}.webp`} alt="" fill loading="eager" sizes="(min-width: 1024px) 27vw, 48vw" className="object-cover" />
        </div>
      ))}
    </div>
  );
}
