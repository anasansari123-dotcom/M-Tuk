import type { Metadata } from "next";
import { Mail, Phone, Clock } from "lucide-react";
import { ContactForm } from "@/components/site/contact-form";
import { socialIcon } from "@/components/site/social-icons";
import { brand, socials } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: "Talk to the MTUK Nagar Ride team about rides, partnerships or the app. Call, WhatsApp or email us, 6 AM to 11 PM, all days.",
  path: "/contact",
  keywords: ["MTUK contact number", "MTUK Nagar Ride customer care", "e-rickshaw booking helpline"],
});

export default function ContactPage() {
  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
      <div>
        <p className="text-xs font-semibold tracking-[0.2em] text-[#00A84F] uppercase">Contact</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#042D58] sm:text-4xl">We are on the desk.</h1>
        <p className="mt-4 text-base text-[#71869A] sm:text-lg">
          Partnerships, press, passenger issues and product questions all land with the same operations team that verifies drivers.
        </p>
        <ul className="mt-8 space-y-3">
          <li className="flex gap-3 rounded-2xl bg-white p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#E7F8EE] text-[#00A84F]">
              <Mail className="size-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-sm text-[#71869A]">Email</p>
              <a href={`mailto:${brand.email}`} className="break-all font-semibold text-[#042D58]">
                {brand.email}
              </a>
            </div>
          </li>
          <li className="flex gap-3 rounded-2xl bg-white p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#FFF4D9] text-[#8A5A00]">
              <Phone className="size-4" aria-hidden />
            </span>
            <div>
              <p className="text-sm text-[#71869A]">Phone</p>
              <a href={`tel:${brand.phoneIntl}`} className="font-semibold text-[#042D58]">
                +91 {brand.phone}
              </a>
            </div>
          </li>
          {socials.map((item) => {
            const Icon = socialIcon[item.id];
            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex gap-3 rounded-2xl bg-white p-4 transition-shadow hover:shadow-[0_8px_24px_rgba(6,63,120,0.08)]"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#E7F8EE] text-[#00A84F]">
                    <Icon className="size-5" />
                  </span>
                  <span>
                    <span className="block text-sm text-[#71869A]">{item.label}</span>
                    <span className="block font-semibold text-[#042D58]">
                      {"handle" in item ? item.handle : "MTUK Nagar Ride"}
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
          <li className="flex gap-3 rounded-2xl bg-white p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#E7F5FD] text-[#079BE5]">
              <Clock className="size-4" aria-hidden />
            </span>
            <div>
              <p className="text-sm text-[#71869A]">Hours</p>
              <p className="font-semibold text-[#042D58]">{brand.hours}</p>
            </div>
          </li>
        </ul>
      </div>
      <div className="rounded-[28px] bg-white p-5 shadow-[0_16px_50px_rgba(6,63,120,0.08)] sm:rounded-[32px] sm:p-8">
        <h2 className="text-xl font-extrabold text-[#042D58]">Send a message</h2>
        <p className="mt-1 mb-6 text-sm text-[#71869A]">It is stored for the admin desk. We reply on the email you give.</p>
        <ContactForm />
      </div>
    </main>
  );
}
