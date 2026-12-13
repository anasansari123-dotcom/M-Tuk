import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { MyRides } from "@/components/book/my-rides";

// A passenger's own trips: never index. The list loads in the browser with their token.
export const metadata: Metadata = {
  title: "My rides",
  robots: { index: false, follow: false },
};

export default function MyRidesPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-12">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#042D58] sm:text-3xl">My rides</h1>
        <Link href="/book" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#00A84F] px-4 text-sm font-semibold text-white">
          <Plus className="size-4" aria-hidden />
          New ride
        </Link>
      </div>
      <MyRides />
    </main>
  );
}
