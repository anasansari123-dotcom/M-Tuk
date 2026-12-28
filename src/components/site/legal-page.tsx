import type { ReactNode } from "react";
import Link from "next/link";
import { brand, company } from "@/lib/site";

export type LegalSection = { id: string; title: string; body: ReactNode };

// Shared layout for the Terms and Privacy pages: title, table of contents, numbered sections.
export function LegalPage({
  eyebrow,
  title,
  updated,
  intro,
  highlights,
  sections,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  intro: ReactNode;
  highlights?: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#00A84F] uppercase">{eyebrow}</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#042D58] sm:text-5xl">{title}</h1>
        <p className="mt-3 text-sm font-semibold text-[#71869A]">Last updated: {updated}</p>
        <div className="mt-5 space-y-3 text-base leading-8 text-[#34516B]">{intro}</div>
      </div>

      {highlights}

      <div className="mt-10 grid gap-8 lg:grid-cols-[240px_1fr] lg:items-start">
        <nav
          aria-label="On this page"
          className="rounded-3xl bg-white p-5 shadow-[0_12px_40px_rgba(6,63,120,0.06)] lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto"
        >
          <p className="text-xs font-semibold tracking-[0.2em] text-[#00A84F] uppercase">On this page</p>
          <ol className="mt-3 space-y-2 text-sm">
            {sections.map((section, index) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="flex gap-2 text-[#34516B] hover:text-[#00A84F]">
                  <span className="font-bold text-[#FFAA00] tabular-nums">{index + 1}.</span>
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="space-y-4">
          {sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 rounded-3xl bg-white p-5 shadow-[0_12px_40px_rgba(6,63,120,0.06)] sm:p-7"
            >
              <h2 className="text-lg font-extrabold text-[#042D58] sm:text-xl">
                <span className="text-[#00A84F]">{index + 1}.</span> {section.title}
              </h2>
              <div className="legal-body mt-3 space-y-3 text-[15px] leading-7 text-[#34516B] [&_a]:font-semibold [&_a]:text-[#00A84F] [&_a:hover]:underline [&_h3]:pt-2 [&_h3]:font-bold [&_h3]:text-[#042D58] [&_li]:pl-1 [&_strong]:text-[#042D58] [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
                {section.body}
              </div>
            </section>
          ))}

          <div className="rounded-3xl bg-[#042D58] p-5 text-white sm:p-7">
            <h2 className="text-lg font-extrabold sm:text-xl">Questions?</h2>
            <p className="mt-2 text-sm leading-6 text-white/80">
              {company} runs {brand.name}. Write to{" "}
              <a href={`mailto:${brand.email}`} className="font-semibold text-[#FFAA00] hover:underline">
                {brand.email}
              </a>{" "}
              or call +91 {brand.phone} ({brand.hours}).
            </p>
            <p className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
              <Link href="/terms" className="text-white hover:text-[#FFAA00]">
                Terms &amp; Conditions
              </Link>
              <Link href="/privacy" className="text-white hover:text-[#FFAA00]">
                Privacy Policy
              </Link>
              <Link href="/contact" className="text-white hover:text-[#FFAA00]">
                Contact us
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
