import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SharedTrip } from "./shared-trip";

// Private, unguessable links sent by riders to their family: never index or cache them.
export const metadata: Metadata = {
  title: "Live trip",
  robots: { index: false, follow: false },
};

export default async function TrackPage({ params }: PageProps<"/track/[token]">) {
  const { token } = await params;
  if (!/^[0-9a-f]{32}$/.test(token)) notFound();
  return <SharedTrip token={token} />;
}
