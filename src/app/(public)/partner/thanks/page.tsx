import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Application received",
  robots: { index: false, follow: false },
};

export default function PartnerThanksPage() {
  return (
    <main className="mx-auto max-w-xl px-4 py-12 text-center sm:px-6 sm:py-24">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#E7F8EE] text-[#00A84F]">
        <CheckCircle2 className="size-8" aria-hidden />
      </span>
      <h1 className="mt-6 text-3xl font-extrabold text-navy">Application received</h1>
      <p className="mt-4 leading-7 text-slate-ink">
        The MTUK team will review your details, live photo and any documents you added. If something needs fixing, you will see a message in the MTUK Captain app. Once you are approved, sign in to MTUK Captain with this email and go online. Use the password you just chose, or your existing password if this email was already registered.
      </p>
      <p className="mt-3 text-sm text-slate-ink">Until then the app shows your account as in review, and you cannot take rides.</p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link href="/" className="rounded-xl bg-leaf-deep px-5 py-2.5 text-sm font-semibold text-white">
          Back to home
        </Link>
        <Link href="/contact" className="rounded-xl border border-[#DCE7F0] bg-white px-5 py-2.5 text-sm font-semibold text-navy">
          Contact us
        </Link>
      </div>
    </main>
  );
}
