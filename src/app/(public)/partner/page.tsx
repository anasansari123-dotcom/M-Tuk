import type { Metadata } from "next";
import { AppBadge } from "@/components/site/app-badge";
import { ButtonLink, Fleet, Heading, wrap } from "@/components/site/blocks";
import { EarningsCalculator } from "@/components/site/earnings-calculator";
import { PartnerForm } from "@/components/site/partner-form";
import { fareSlabs, PRIVATE_FARE_MULTIPLIER, rupees } from "@/lib/fares";
import { pageMetadata } from "@/lib/seo";
import { brand, partnerNeeds, partnerSteps } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Become a partner",
  description: "Drive with MTUK Nagar Ride. Submit your e-rickshaw documents online, get verified and start earning on nearby rides in the MTUK app.",
  path: "/partner",
  keywords: ["e-rickshaw driver registration", "join MTUK as driver", "MTUK Captain", "e-rickshaw earning"],
});

export default function PartnerPage() {
  return (
    <main className="bg-white">
      <section className="relative overflow-hidden bg-[#00602d] text-white">
        <div className={cn(wrap, "relative z-10 py-14 sm:py-20 lg:flex lg:min-h-[min(42vw,42rem)] lg:items-center")}>
          <div className="lg:w-[46%]">
            <h1 className="text-4xl leading-[1.05] font-extrabold tracking-[-0.03em] text-balance sm:text-6xl">Drive with MTUK and earn money</h1>
            <p className="mt-5 max-w-lg text-lg leading-8 text-white/85">
              Apply once on this page. After we verify you, ride requests near you come to the MTUK Captain app, and passengers pay you in cash.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="#apply" look="earn">
                Apply now
              </ButtonLink>
              <ButtonLink href="#earnings" look="ghost">
                Check your earnings
              </ButtonLink>
              <AppBadge href={brand.captainAppUrl} label="MTUK Captain" />
            </div>
          </div>
        </div>
        <div data-bleed className="lg:absolute lg:right-0 lg:bottom-0">
          <Fleet pair />
        </div>
      </section>

      <section className={cn(wrap, "py-16 sm:py-24")}>
        <Heading title="How you join" />
        <ol className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {partnerSteps.map((step, index) => (
            <li key={step.title} className="border-t-4 border-marigold pt-5">
              <h3 className="text-xl font-bold text-navy">
                {index + 1}. {step.title}
              </h3>
              <p className="mt-2 leading-7 text-slate-ink">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="earnings" className="scroll-mt-16 bg-mist py-16 sm:py-24">
        <div className={cn(wrap, "grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16")}>
          <div>
            <Heading title="What could you collect?" body="Move the sliders to match your day. The estimate uses the same fares passengers see." />
            <dl className="mt-8 divide-y divide-line border-y border-line text-lg">
              {[
                [`Sharing, up to ${fareSlabs.shortKm} km`, `${rupees(fareSlabs.shortFare)} a seat`],
                [`Sharing, up to ${fareSlabs.midKm} km`, `${rupees(fareSlabs.midFare)} a seat`],
                [`Every km after ${fareSlabs.midKm}`, `+${rupees(fareSlabs.extraPerKm)} a seat`],
                ["Private", `${PRIVATE_FARE_MULTIPLIER} × one seat`],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-3.5">
                  <dt className="text-slate-ink">{label}</dt>
                  <dd className="font-bold text-navy tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <EarningsCalculator />
        </div>
      </section>

      <section id="apply" className="scroll-mt-16 py-16 sm:py-24">
        <div className={cn(wrap, "grid gap-10 lg:grid-cols-[19rem_1fr] lg:gap-16")}>
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Heading title="Apply" />
            <h3 className="mt-6 text-lg font-bold text-navy">Keep these ready</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-slate-ink marker:text-leaf">
              {partnerNeeds.required.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <h3 className="mt-6 text-lg font-bold text-navy">Optional, but speeds up approval</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-slate-ink marker:text-leaf">
              {partnerNeeds.optional.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-line p-5 sm:p-10">
            <PartnerForm />
          </div>
        </div>
      </section>
    </main>
  );
}
