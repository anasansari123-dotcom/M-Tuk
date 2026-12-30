import type { Metadata } from "next";
import { ArrowRight, IndianRupee, Phone as PhoneIcon, Plus } from "lucide-react";
import { AppBadge } from "@/components/site/app-badge";
import { ButtonLink, Fleet, Heading, Phone, wrap } from "@/components/site/blocks";
import { FareExplorer } from "@/components/site/fare-explorer";
import { Reveal } from "@/components/site/reveal";
import { RideStory } from "@/components/site/ride-story";
import { fareSlabs, PRIVATE_FARE_MULTIPLIER, rupees, VEHICLE_SEATS } from "@/lib/fares";
import { pageMetadata } from "@/lib/seo";
import { brand, faqs, safety } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  ...pageMetadata({
    title: `${brand.name} · ${brand.tagline}`,
    description: `Book a nearby e-rickshaw with ${brand.name}. Sharing from ${rupees(fareSlabs.shortFare)} a seat or a Private ride for the whole e-rickshaw. See the fare before you ride, share an OTP, track live and pay cash.`,
    path: "/",
    keywords: [
      "e-rickshaw booking app",
      "book e-rickshaw near me",
      "shared e-rickshaw",
      "private e-rickshaw",
      "MTUK app download",
    ],
  }),
  title: {
    absolute: `${brand.name} · ${brand.tagline} | E-Rickshaw Booking App`,
  },
};

function faqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export default function LandingPage() {
  return (
    <main className="bg-white">
      <script
        type="application/ld+json"
        // Static, site-owned data: escape "<" so the JSON can never close the script tag.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd()).replace(/</g, "\\u003c"),
        }}
      />

      <section className="relative overflow-hidden">
        <div className={cn(wrap, "relative z-10 pt-10 pb-8 lg:flex lg:min-h-[min(41vw,43rem)] lg:items-center lg:py-10")}>
          <div className="lg:w-[41%]">
            <h1 className="text-[2.75rem] leading-[1.02] font-extrabold tracking-[-0.035em] text-navy sm:text-6xl xl:text-7xl">
              Apna Nagar.
              <br />
              Apni Ride.
            </h1>
            <p className="mt-5 max-w-md text-lg leading-8 text-slate-ink">
              Book an e-rickshaw near you. A shared seat starts at {rupees(fareSlabs.shortFare)}, and you know the full fare before you get in.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/book">
                Book a ride
                <ArrowRight className="size-5" aria-hidden />
              </ButtonLink>
              <ButtonLink href="#fares" look="outline">
                Check your fare
              </ButtonLink>
              <ButtonLink href="/partner" look="earn" className="max-md:hidden">
                <IndianRupee className="size-5" aria-hidden />
                Drive with MTUK, earn money
              </ButtonLink>
            </div>
            <p className="mt-5 text-slate-ink">Every day, {brand.hours.split(" · ")[0]}</p>
          </div>
        </div>
        <div data-bleed className="lg:absolute lg:right-0 lg:bottom-0">
          <Fleet />
        </div>
      </section>

      <section id="fares" className="scroll-mt-14 bg-navy py-16 text-white sm:scroll-mt-[4.5rem] sm:py-24">
        <div className={wrap}>
          <Heading dark title="Know your fare before you ride" body="Drag the e-rickshaw to your distance. There is no surge pricing and no meter." className="mb-10" />
          <FareExplorer />
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-14 py-16 sm:scroll-mt-[4.5rem] sm:py-24">
        <div className={wrap}>
          <Heading title="From your street to your drop" className="mb-8 lg:mb-4" />
          <RideStory />
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
            <AppBadge href={brand.passengerAppUrl} label="MTUK Nagar Ride" />
            {brand.passengerAppUrl ? null : <p className="text-slate-ink">Until the app is out, book right here on the website.</p>}
          </div>
        </div>
      </section>

      <section id="safety" className="scroll-mt-14 bg-mist py-16 sm:scroll-mt-[4.5rem] sm:py-24">
        <div className={cn(wrap, "grid gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-20")}>
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Heading title="No OTP, no ride" body="Every trip has its own 4-digit code. The ride starts only when you give it to the driver, so you know you are in the right e-rickshaw." />
            <div className="mt-8 flex gap-3" role="img" aria-label="Example trip OTP: 4 8 2 1">
              {["4", "8", "2", "1"].map((digit, index) => (
                <Reveal key={digit} delay={index * 0.12}>
                  <span className="grid h-20 w-16 place-items-center rounded-2xl bg-marigold text-4xl font-bold text-navy sm:h-24 sm:w-20 sm:text-5xl">
                    {digit}
                  </span>
                </Reveal>
              ))}
            </div>
            <ButtonLink href={`tel:${brand.phoneIntl}`} look="outline" className="mt-8">
              <PhoneIcon className="size-5" aria-hidden />
              Call us: +91 {brand.phone}
            </ButtonLink>
          </div>
          <dl className="divide-y divide-line border-y border-line">
            {safety.map((item) => (
              <div key={item.title} className="py-6">
                <dt className="text-xl font-bold text-navy">{item.title}</dt>
                <dd className="mt-1.5 text-lg leading-8 text-slate-ink">{item.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="overflow-hidden bg-[#00602d] text-white">
        <div className={cn(wrap, "grid gap-12 pt-16 sm:pt-24 lg:grid-cols-[1.1fr_1fr]")}>
          <div className="lg:pb-24">
            <Heading dark title="Drive with MTUK and earn money" body="Fill your empty seats. Nearby requests come to your phone in the MTUK Captain app. You see the fare, the pickup and the drop before you accept." />
            <dl className="mt-8 grid max-w-xl gap-6 sm:grid-cols-2">
              <div>
                <dt className="text-xl font-bold">Sharing</dt>
                <dd className="mt-1 leading-7 text-white/85">
                  Carry up to {VEHICLE_SEATS} passengers on one route. Each pays for their own seat, from {rupees(fareSlabs.shortFare)}.
                </dd>
              </div>
              <div>
                <dt className="text-xl font-bold">Private</dt>
                <dd className="mt-1 leading-7 text-white/85">
                  One booking pays {PRIVATE_FARE_MULTIPLIER} times the seat fare, from {rupees(fareSlabs.shortFare * PRIVATE_FARE_MULTIPLIER)}.
                </dd>
              </div>
            </dl>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/partner" look="earn">
                Start earning
              </ButtonLink>
              <ButtonLink href="/partner#earnings" look="ghost">
                Check your earnings
              </ButtonLink>
            </div>
          </div>
          <div className="flex h-[24rem] justify-center gap-5 sm:h-[28rem] lg:h-auto">
            <Reveal className="w-[46%] max-w-[17rem] lg:self-end">
              <Phone src="/app/captain-request.webp" alt="MTUK Captain screen: a Sharing request for 2 passengers at 30 rupees" className="lg:-mb-16" />
            </Reveal>
            <Reveal delay={0.12} className="mt-14 w-[46%] max-w-[17rem] lg:self-end">
              <Phone src="/app/captain-earnings.webp" alt="MTUK Captain screen: sample earnings for the day, split into Sharing and Private" className="lg:-mb-32" />
            </Reveal>
          </div>
        </div>
      </section>

      <section id="faq" className="scroll-mt-14 py-16 sm:scroll-mt-[4.5rem] sm:py-24">
        <div className={cn(wrap, "grid gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-20")}>
          <div>
            <Heading title="Questions" />
            <p className="mt-4 text-lg leading-8 text-slate-ink">Not answered here? Message us and a person from the MTUK team will reply.</p>
            <ButtonLink href="/contact" look="outline" className="mt-6">
              Contact us
            </ButtonLink>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {faqs.map((item) => (
              <details key={item.q} className="faq-item group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold text-navy hover:text-leaf-deep focus-visible:outline-3 focus-visible:outline-marigold [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <Plus className="size-5 shrink-0 transition-transform duration-300 group-open:rotate-45" aria-hidden />
                </summary>
                <p className="max-w-2xl pb-6 leading-8 text-slate-ink">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
