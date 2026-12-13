import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ChevronDown,
  Clock,
  KeyRound,
  Lock,
  MapPin,
  Navigation,
  Phone,
  Radar,
  Search,
  ShieldCheck,
  Smartphone,
  Users,
  Wallet,
} from "lucide-react";
import { FareCalculator } from "@/components/site/fare-calculator";
import { AppBadge } from "@/components/site/app-badge";
import { PhoneMockup } from "@/components/site/phone-mockup";
import { fareSlabs, PRIVATE_FARE_MULTIPLIER, rupees } from "@/lib/fares";
import { brand, faqs, members, partnerSteps, rideSteps, rideTypes, safety, team } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    title: `${brand.name} · ${brand.tagline}`,
    description: `Book a nearby e-rickshaw with ${brand.name}. Sharing from ${rupees(fareSlabs.shortFare)} a seat or a Private ride for the whole e-rickshaw. See the fare before you ride, share an OTP, track live and pay cash.`,
    path: "/",
    keywords: ["e-rickshaw booking app", "book e-rickshaw near me", "shared e-rickshaw", "private e-rickshaw", "MTUK app download"],
  }),
  title: { absolute: `${brand.name} · ${brand.tagline} | E-Rickshaw Booking App` },
};

const highlights = [
  { icon: Wallet, value: `${rupees(fareSlabs.shortFare)}`, label: "Sharing seat, up to 3 km" },
  { icon: KeyRound, value: "OTP", label: "On every ride" },
  { icon: Radar, value: "Live", label: "Driver tracking" },
  { icon: Clock, value: "Daily", label: "6 AM – 11 PM" },
];

const stepIcons = [MapPin, Users, KeyRound, Wallet];

const rideImages: Record<string, { src: string; alt: string }> = {
  sharing: { src: "/rides/rickshaw-green.webp", alt: "Green MTUK e-rickshaw for Sharing rides" },
  private: { src: "/rides/rickshaw-blue.webp", alt: "Blue MTUK e-rickshaw for Private rides" },
};

const appFeatures = [
  { icon: MapPin, title: "GPS pickup", body: "Your location fills in by itself. Search any landmark for the drop." },
  { icon: Wallet, title: "Both fares up front", body: "Sharing and Private prices side by side, before you book." },
  { icon: Radar, title: "Live driver on the map", body: "See the e-rickshaw coming and follow the trip to the drop." },
  { icon: KeyRound, title: "OTP to start", body: "The ride begins only when you share your 4-digit code." },
];
const safetyIcons = [ShieldCheck, KeyRound, Navigation, Radar];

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

function SectionTitle({ eyebrow, title, body }: { eyebrow: string; title: string; body?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-xs font-semibold tracking-[0.2em] text-[#00A84F] uppercase">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#042D58] sm:text-4xl">{title}</h2>
      {body ? <p className="mt-3 text-base leading-7 text-[#71869A]">{body}</p> : null}
    </div>
  );
}

export default function LandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        // Static, site-owned data: escape "<" so the JSON can never close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd()).replace(/</g, "\\u003c") }}
      />

      {/* Hero: passengers first, partners one click away. */}
      <section className="relative isolate overflow-hidden bg-[#042D58] text-white">
        <Image
          src={brand.heroImage}
          alt=""
          fill
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          quality={80}
          className="-z-20 object-cover object-[70%_center] lg:object-right"
        />
        <div className="absolute inset-0 -z-10 bg-[#042D58]/80 lg:bg-transparent lg:bg-linear-to-r lg:from-[#042D58] lg:from-35% lg:via-[#042D58]/75 lg:via-50% lg:to-transparent lg:to-75%" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-linear-to-t from-[#042D58]/60 to-transparent lg:hidden" />
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:py-24">
          <div className="max-w-xl">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90 backdrop-blur sm:mb-6 sm:text-sm">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#00D166] opacity-70" />
                <span className="relative inline-flex size-2 rounded-full bg-[#00D166]" />
              </span>
              E-rickshaw booking · now on the website too
            </p>
            <h1 className="text-[2.25rem] leading-[1.05] font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Apna Nagar.
              <span className="block bg-linear-to-r from-[#2EE07F] to-[#FFC233] bg-clip-text text-transparent">Apni Ride.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-white/80 sm:mt-5 sm:text-lg">
              Book a verified e-rickshaw in your nagar. Share a seat from {rupees(fareSlabs.shortFare)} or take the whole
              ride Private. See the fare first, track the driver live, pay cash at the drop.
            </p>
            {/* Phones: an app-style "Where to?" box that opens booking. */}
            <Link
              href="/book"
              className="mt-6 flex items-center gap-3 rounded-2xl bg-white p-2 pl-4 text-[#042D58] shadow-[0_18px_40px_rgba(0,0,0,0.25)] active:scale-[0.99] sm:hidden"
            >
              <Search className="size-5 shrink-0 text-[#00A84F]" aria-hidden />
              <span className="flex-1 text-base font-semibold text-[#71869A]">Where to?</span>
              <span className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-[#00A84F] px-4 text-sm font-bold text-white">
                Book
                <ArrowRight className="size-4" aria-hidden />
              </span>
            </Link>
            <div className="mt-3 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/book"
                className="group hidden h-14 items-center justify-center gap-2 rounded-2xl bg-[#00A84F] px-7 text-base font-bold whitespace-nowrap text-white shadow-[0_14px_34px_rgba(0,168,79,0.4)] transition hover:-translate-y-0.5 hover:bg-[#059669] sm:inline-flex"
              >
                Book a ride now
                <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
              <Link
                href="#fares"
                className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl border border-white/30 bg-white/5 px-6 font-semibold whitespace-nowrap text-white backdrop-blur transition hover:bg-white/15"
              >
                Check your fare
              </Link>
            </div>
            <p className="mt-3 text-xs text-white/60">No app needed · sign in with your email · pay cash at the drop</p>
            <div className="mt-6 flex flex-col gap-3 border-t border-white/15 pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
              <AppBadge href={brand.passengerAppUrl} label="MTUK Nagar Ride" />
              <p className="text-sm text-white/75">
                Drive an e-rickshaw?{" "}
                <Link href="/partner" className="font-semibold whitespace-nowrap text-[#FFAA00] underline-offset-4 hover:underline">
                  Become a partner →
                </Link>
              </p>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:mt-10">
              {highlights.map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur sm:p-4">
                  <item.icon className="size-4 text-[#FFAA00]" aria-hidden />
                  <p className="mt-1.5 text-lg font-extrabold sm:text-xl">{item.value}</p>
                  <p className="mt-0.5 text-xs text-white/70">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How a ride works */}
      <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16">
        <SectionTitle eyebrow="How it works" title="Your ride in four simple steps" />
        <ol className="mt-8 grid gap-3 sm:mt-10 sm:gap-4 md:grid-cols-2 lg:grid-cols-4">
          {rideSteps.map((item, index) => {
            const Icon = stepIcons[index] ?? MapPin;
            return (
              <li key={item.title} className="relative rounded-3xl bg-white p-5 shadow-[0_12px_40px_rgba(6,63,120,0.06)]">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-2xl bg-[#E7F8EE] text-[#00A84F]">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="text-sm font-extrabold text-[#FFAA00]">Step {index + 1}</span>
                </div>
                <h3 className="mt-4 font-bold text-[#042D58]">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#71869A]">{item.body}</p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* App preview */}
      <section id="app" className="relative isolate scroll-mt-20 overflow-hidden bg-[#042D58] text-white">
        <div className="absolute -top-32 -right-32 -z-10 size-96 rounded-full bg-[#00A84F]/25 blur-3xl" />
        <div className="absolute -bottom-40 -left-24 -z-10 size-96 rounded-full bg-[#FFAA00]/10 blur-3xl" />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1fr_auto] lg:gap-16">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#FFAA00] uppercase">The app</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-4xl">Everything for your ride, on one screen</h2>
            <p className="mt-3 max-w-xl text-base leading-7 text-white/75">
              The MTUK Nagar Ride app is built for short nagar trips: quick to book, clear on price, and easy for anyone in
              the family to use.
            </p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {appFeatures.map((item) => (
                <li key={item.title} className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#00A84F]">
                    <item.icon className="size-5" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-bold">{item.title}</span>
                    <span className="mt-1 block text-sm leading-6 text-white/70">{item.body}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <AppBadge href={brand.passengerAppUrl} label="MTUK Nagar Ride" />
            </div>
          </div>
          <PhoneMockup />
        </div>
      </section>

      {/* Sharing vs Private + fare calculator */}
      <section id="fares" className="scroll-mt-20 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <SectionTitle
            eyebrow="Ride types & fares"
            title="Share and save, or ride Private"
            body="Both prices are shown before you book. The fare is fixed at booking: no surge, no meter, no bargaining."
          />
          <div className="mt-8 grid gap-6 sm:mt-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
            <div className="grid gap-4">
              {rideTypes.map((type) => {
                const sharing = type.id === "sharing";
                return (
                  <article
                    key={type.id}
                    className={`overflow-hidden rounded-3xl border-2 p-5 sm:p-6 ${sharing ? "border-[#00A84F] bg-[#F3FCF6]" : "border-[#063F78] bg-[#F4F9FE]"}`}
                  >
                    <div className="relative -mx-5 -mt-5 mb-5 h-48 overflow-hidden bg-white sm:-mx-6 sm:-mt-6 sm:h-56">
                      <Image
                        src={rideImages[type.id].src}
                        alt={rideImages[type.id].alt}
                        fill
                        sizes="(min-width: 1024px) 480px, 100vw"
                        className="object-cover object-[center_62%]"
                      />
                      <span
                        className={`absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-bold text-white ${sharing ? "bg-[#00A84F]" : "bg-[#063F78]"}`}
                      >
                        {sharing ? "Per seat" : "Whole e-rickshaw"}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`grid size-11 place-items-center rounded-2xl text-white ${sharing ? "bg-[#00A84F]" : "bg-[#063F78]"}`}
                        >
                          {sharing ? <Users className="size-5" aria-hidden /> : <Lock className="size-5" aria-hidden />}
                        </span>
                        <div>
                          <h3 className="text-xl font-extrabold text-[#042D58]">{type.title}</h3>
                          <p className="text-sm text-[#71869A]">{type.tagline}</p>
                        </div>
                      </div>
                      <p className="text-right">
                        <span className="block text-xs text-[#71869A]">from</span>
                        <span className="text-2xl font-extrabold text-[#042D58]">
                          {rupees(sharing ? fareSlabs.shortFare : fareSlabs.shortFare * PRIVATE_FARE_MULTIPLIER)}
                        </span>
                      </p>
                    </div>
                    <ul className="mt-4 space-y-2">
                      {type.points.map((point) => (
                        <li key={point} className="flex items-start gap-2 text-sm text-[#34516B]">
                          <BadgeCheck className={`mt-0.5 size-4 shrink-0 ${sharing ? "text-[#00A84F]" : "text-[#063F78]"}`} aria-hidden />
                          {point}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 rounded-xl bg-white/80 px-3 py-2 text-sm text-[#34516B]">
                      <span className="font-semibold text-[#042D58]">Best for: </span>
                      {type.bestFor}
                    </p>
                  </article>
                );
              })}
              <div className="rounded-2xl border border-[#DCE7F0] bg-[#F4F8FC] p-4 text-sm text-[#34516B]">
                <p className="font-semibold text-[#042D58]">Sharing seat fare</p>
                <ul className="mt-2 grid gap-1 sm:grid-cols-3">
                  <li>Up to {fareSlabs.shortKm} km: {rupees(fareSlabs.shortFare)}</li>
                  <li>Up to {fareSlabs.midKm} km: {rupees(fareSlabs.midFare)}</li>
                  <li>After that: +{rupees(fareSlabs.extraPerKm)}/km</li>
                </ul>
                <p className="mt-2 text-xs text-[#71869A]">Private = {PRIVATE_FARE_MULTIPLIER} × the seat fare.</p>
              </div>
            </div>
            <FareCalculator />
          </div>
        </div>
      </section>

      {/* Safety */}
      <section id="safety" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16">
        <SectionTitle
          eyebrow="Safety"
          title="Safe for every rider, every time"
          body="Whether you share or ride private, the same checks protect every trip."
        />
        <div className="mt-8 grid gap-3 sm:mt-10 sm:gap-4 md:grid-cols-2 lg:grid-cols-4">
          {safety.map((item, index) => {
            const Icon = safetyIcons[index] ?? ShieldCheck;
            return (
              <div key={item.title} className="rounded-3xl bg-white p-5 shadow-[0_12px_40px_rgba(6,63,120,0.06)]">
                <span className="grid size-11 place-items-center rounded-2xl bg-[#E7F5FD] text-[#063F78]">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-4 font-bold text-[#042D58]">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#71869A]">{item.body}</p>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex flex-col gap-3 rounded-3xl bg-[#042D58] p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <p className="text-sm text-white/85 sm:text-base">
            Need help during a ride? Our team is available {brand.hours.split(" · ")[0]}.
          </p>
          <a
            href={`tel:${brand.phoneIntl}`}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-2xl bg-white px-5 font-semibold text-[#042D58] hover:bg-white/90"
          >
            <Phone className="size-4" aria-hidden />
            Call +91 {brand.phone}
          </a>
        </div>
      </section>

      {/* Partners */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
            <SectionTitle
              eyebrow="For e-rickshaw drivers"
              title="Earn more with Sharing and Private rides"
              body="Fill empty seats with Sharing passengers going your way, or take a Private ride that pays 4 times a seat. Apply on this website; ride in the MTUK Captain app."
            />
            <div className="relative h-56 overflow-hidden rounded-3xl bg-[#E7F8EE] sm:h-64">
              <Image
                src="/rides/rickshaw-red.webp"
                alt="An MTUK partner e-rickshaw"
                fill
                sizes="(min-width: 1024px) 460px, 100vw"
                className="object-cover object-[center_40%]"
              />
              <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-sm">
                <span className="text-sm font-semibold text-[#34516B]">See what you could earn</span>
                <Link href="/partner#earnings" className="inline-flex items-center gap-1 text-sm font-bold text-[#00A84F]">
                  Calculator
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
            </div>
          </div>
          <ol className="mt-8 grid gap-3 sm:mt-10 sm:gap-4 md:grid-cols-2 lg:grid-cols-4">
            {partnerSteps.map((item) => (
              <li key={item.step} className="rounded-3xl border border-[#DCE7F0] bg-[#F4F8FC] p-4 sm:p-5">
                <p className="text-sm font-extrabold text-[#FFAA00]">{item.step}</p>
                <h3 className="mt-2 font-bold text-[#042D58]">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#71869A]">{item.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/partner"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#00A84F] px-6 font-semibold text-white shadow-[0_12px_30px_rgba(0,168,79,0.25)] hover:bg-[#059669]"
            >
              Start partner application
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <AppBadge href={brand.captainAppUrl} label="MTUK Captain" tone="light" />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16">
        <SectionTitle eyebrow="FAQ" title="Questions people ask" />
        <div className="mt-8 divide-y divide-[#DCE7F0] overflow-hidden rounded-3xl bg-white shadow-[0_12px_40px_rgba(6,63,120,0.06)]">
          {faqs.map((item) => (
            <details key={item.q} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold text-[#042D58] hover:bg-[#F4F8FC] [&::-webkit-details-marker]:hidden">
                {item.q}
                <ChevronDown className="size-5 shrink-0 text-[#71869A] transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <p className="px-5 pb-5 text-sm leading-6 text-[#34516B]">{item.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-5 text-center text-sm text-[#71869A]">
          Still have a question?{" "}
          <Link href="/contact" className="font-semibold text-[#00A84F] hover:underline">
            Contact us
          </Link>
        </p>
      </section>

      {/* Team (compact) */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <SectionTitle eyebrow="Our team" title="The people behind MTUK" />
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ...team.map((p) => ({ slug: p.slug, name: p.name, title: p.title, photo: p.photo })),
              ...members.map((m) => ({ slug: m.slug, name: m.name, title: m.role, photo: m.photo })),
            ].map((person) => (
              <Link
                key={person.slug}
                href={`/team#${person.slug}`}
                className="flex items-center gap-4 rounded-3xl border border-[#DCE7F0] p-4 transition hover:border-[#00A84F]/40 hover:shadow-[0_12px_40px_rgba(6,63,120,0.08)]"
              >
                <Image
                  src={person.photo}
                  alt={`Portrait of ${person.name}`}
                  width={56}
                  height={56}
                  className="size-14 shrink-0 rounded-2xl object-cover object-top"
                />
                <span className="min-w-0">
                  <span className="block font-bold text-[#042D58]">{person.name}</span>
                  <span className="block text-sm font-semibold text-[#B08A3E]">{person.title}</span>
                </span>
              </Link>
            ))}
          </div>
          <Link href="/team" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#00A84F]">
            Meet the team
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto flex max-w-6xl flex-col items-stretch gap-5 overflow-hidden rounded-[28px] bg-[#063F78] px-5 py-8 text-white sm:rounded-[32px] sm:px-8 sm:py-10 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-[#FFAA00]">
              <Smartphone className="size-4" aria-hidden />
              {brand.tagline}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Your next nagar ride is a tap away.</h2>
            <p className="mt-2 max-w-xl text-sm text-white/75 sm:text-base">
              Share a seat from {rupees(fareSlabs.shortFare)} or book the whole e-rickshaw. Verified drivers, OTP check, live
              tracking.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/book"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#00A84F] px-6 font-semibold text-white hover:bg-[#059669]"
            >
              Book on the website
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <AppBadge href={brand.passengerAppUrl} label="MTUK Nagar Ride" />
          </div>
        </div>
      </section>
    </>
  );
}
