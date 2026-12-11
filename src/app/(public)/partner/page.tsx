import type { Metadata } from "next";
import { Lock, Users } from "lucide-react";
import { PartnerForm } from "@/components/site/partner-form";
import { fareSlabs, PRIVATE_FARE_MULTIPLIER, rupees, VEHICLE_SEATS } from "@/lib/fares";
import { partnerSteps } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Become a partner",
  description: "Drive with MTUK Nagar Ride. Submit your e-rickshaw documents online, get verified and start earning on nearby rides in the MTUK app.",
  path: "/partner",
  keywords: ["e-rickshaw driver registration", "join MTUK as driver", "MTUK Captain", "e-rickshaw earning"],
});

export default function PartnerPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#00A84F] uppercase">Become a partner</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#042D58] sm:text-4xl">
          Submit documents. Get verified. Pick up rides.
        </h1>
        <p className="mt-4 text-base leading-8 text-[#71869A] sm:text-lg">
          Fill in this form once. After the MTUK team verifies you, sign in to the MTUK Captain app with the same email, go online, and start earning from Sharing and Private rides.
        </p>
      </div>

      <ol className="mt-8 grid gap-3 sm:mt-10 md:grid-cols-2 lg:grid-cols-4">
        {partnerSteps.map((item) => (
          <li key={item.step} className="rounded-2xl border border-[#DCE7F0] bg-white px-4 py-4">
            <p className="text-xs font-extrabold text-[#FFAA00]">{item.step}</p>
            <p className="mt-1 text-sm font-bold text-[#042D58]">{item.title}</p>
          </li>
        ))}
      </ol>

      <div className="mt-6 grid gap-3 md:grid-cols-2">
        <div className="flex gap-3 rounded-2xl border border-[#00A84F]/30 bg-[#F3FCF6] p-4">
          <Users className="mt-0.5 size-5 shrink-0 text-[#00A84F]" aria-hidden />
          <p className="text-sm leading-6 text-[#34516B]">
            <span className="font-bold text-[#042D58]">Sharing rides:</span> each passenger pays for their seat (from{" "}
            {rupees(fareSlabs.shortFare)}). Pick up more passengers going your way, up to {VEHICLE_SEATS} seats, and earn from every one.
          </p>
        </div>
        <div className="flex gap-3 rounded-2xl border border-[#063F78]/30 bg-[#F4F9FE] p-4">
          <Lock className="mt-0.5 size-5 shrink-0 text-[#063F78]" aria-hidden />
          <p className="text-sm leading-6 text-[#34516B]">
            <span className="font-bold text-[#042D58]">Private rides:</span> one booking for the whole e-rickshaw pays{" "}
            {PRIVATE_FARE_MULTIPLIER} × the seat fare (from {rupees(fareSlabs.shortFare * PRIVATE_FARE_MULTIPLIER)}). All fares are paid in cash to you.
          </p>
        </div>
      </div>

      <div className="mt-8 rounded-[28px] bg-white p-4 shadow-[0_16px_50px_rgba(6,63,120,0.08)] sm:mt-10 sm:rounded-[32px] sm:p-10">
        <PartnerForm />
      </div>
    </main>
  );
}
