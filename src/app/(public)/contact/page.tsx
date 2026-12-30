import type { Metadata } from "next";
import { ContactForm } from "@/components/site/contact-form";
import { ButtonLink, wrap } from "@/components/site/blocks";
import { SocialLinks } from "@/components/site/social-icons";
import { pageMetadata } from "@/lib/seo";
import { brand } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: "Talk to the MTUK Nagar Ride team about rides, partnerships or the app. Call, WhatsApp or email us, 6 AM to 11 PM, all days.",
  path: "/contact",
  keywords: ["MTUK contact number", "MTUK Nagar Ride customer care", "e-rickshaw booking helpline"],
});

export default function ContactPage() {
  return (
    <main className="bg-white">
      <div className={cn(wrap, "grid gap-12 py-12 sm:py-20 lg:grid-cols-[1fr_1.1fr] lg:gap-20")}>
        <div>
          <h1 className="text-4xl leading-[1.08] font-extrabold tracking-[-0.03em] text-navy sm:text-6xl">Talk to us</h1>
          <p className="mt-5 max-w-md text-lg leading-8 text-slate-ink">
            For a ride that is happening now, call. For anything else, WhatsApp, email or the form all reach the same team.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={`tel:${brand.phoneIntl}`}>Call +91 {brand.phone}</ButtonLink>
            <ButtonLink href={brand.whatsapp} look="outline">
              WhatsApp
            </ButtonLink>
          </div>
          <dl className="mt-10 max-w-md divide-y divide-line border-y border-line text-lg">
            <div className="flex flex-wrap justify-between gap-x-6 py-4">
              <dt className="text-slate-ink">Hours</dt>
              <dd className="font-semibold text-navy">Every day, {brand.hours.split(" · ")[0]}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-x-6 py-4">
              <dt className="text-slate-ink">Email</dt>
              <dd>
                <a href={`mailto:${brand.email}`} className="font-semibold text-navy underline decoration-line underline-offset-4 hover:decoration-navy">
                  {brand.email}
                </a>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-6 py-4">
              <dt className="text-slate-ink">Follow us</dt>
              <dd>
                <SocialLinks />
              </dd>
            </div>
          </dl>
          <p className="mt-6 max-w-md leading-7 text-slate-ink">In an emergency, call 112 first for police or medical help.</p>
        </div>
        <div className="rounded-3xl bg-mist p-6 sm:p-10">
          <h2 className="text-2xl font-bold tracking-tight text-navy">Send a message</h2>
          <p className="mt-1 mb-7 text-slate-ink">We reply to the email you give.</p>
          <ContactForm />
        </div>
      </div>
    </main>
  );
}
