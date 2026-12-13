import type { Metadata } from "next";
import { BookingFlow } from "@/components/book/booking-flow";
import { checkAdmin } from "@/lib/auth";
import { supabaseConfigured } from "@/lib/env";
import { fareSlabs, rupees } from "@/lib/fares";
import { brand } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Book a ride online",
  description: `Book an e-rickshaw from your browser with ${brand.name}. No app needed: Sharing from ${rupees(fareSlabs.shortFare)} a seat or a Private ride, OTP on every trip, live tracking.`,
  path: "/book",
  keywords: ["book e-rickshaw online", "e-rickshaw booking website", "book ride without app"],
});

export default async function BookPage() {
  // An admin's desk session lives in the same cookie. Rides must never be booked under it.
  const admin = supabaseConfigured ? await checkAdmin().catch(() => null) : null;

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-12">
      <p className="hidden text-xs font-semibold tracking-[0.2em] text-[#00A84F] uppercase sm:block">Book online</p>
      {/* On phones the map is the top of the page, like the app; the heading stays for screen readers. */}
      <h1 className="sr-only text-4xl font-extrabold tracking-tight text-[#042D58] sm:not-sr-only sm:mt-2 sm:block">
        Book an e-rickshaw, no app needed
      </h1>
      <p className="mt-2 hidden max-w-2xl text-[#71869A] sm:block">
        Same drivers, same fares and the same OTP check as the {brand.name} app. Service hours: {brand.hours}.
      </p>
      <div className="sm:mt-8">
        {admin ? (
          <div className="mx-auto max-w-md rounded-3xl bg-white p-6 text-center shadow-[0_16px_50px_rgba(6,63,120,0.08)]">
            <p className="font-semibold text-[#042D58]">You are signed in to the admin desk.</p>
            <p className="mt-2 text-sm text-[#71869A]">
              Sign out of the admin desk, then sign in with a passenger account to book a ride.
            </p>
          </div>
        ) : (
          <BookingFlow />
        )}
      </div>
    </main>
  );
}
