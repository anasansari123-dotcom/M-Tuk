import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LiveRide } from "@/components/book/live-ride";

// A passenger's own ride: never index it. The data loads in the browser with their token.
export const metadata: Metadata = {
  title: "Your ride",
  robots: { index: false, follow: false },
};

export default async function RidePage({ params }: PageProps<"/ride/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound();
  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <LiveRide id={id} />
    </main>
  );
}
