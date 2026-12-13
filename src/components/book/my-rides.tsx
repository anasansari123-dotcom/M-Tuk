"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, History, Loader2, Lock, Users } from "lucide-react";
import { RiderAuth } from "@/components/book/rider-auth";
import { useRider } from "@/components/book/use-rider";
import { rupees } from "@/lib/fares";
import { api, errorText, isOpen, type RiderRide, type RiderRideStatus } from "@/lib/rider-api";
import { cn } from "@/lib/utils";

const statusBadge: Record<RiderRideStatus, { label: string; tone: string }> = {
  requested: { label: "Finding driver", tone: "bg-amber-100 text-amber-800" },
  accepted: { label: "Driver coming", tone: "bg-sky-100 text-sky-800" },
  arriving: { label: "Driver arrived", tone: "bg-sky-100 text-sky-800" },
  ongoing: { label: "On the way", tone: "bg-emerald-100 text-emerald-800" },
  completed: { label: "Completed", tone: "bg-slate-100 text-slate-700" },
  cancelled: { label: "Cancelled", tone: "bg-red-50 text-red-700" },
};

function when(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

export function MyRides() {
  const { session, refresh } = useRider();
  const [rides, setRides] = useState<RiderRide[] | null>(null);
  const [error, setError] = useState("");
  const riderId = session.state === "ready" ? session.rider.id : "";

  useEffect(() => {
    if (!riderId) return;
    let cancelled = false;
    api<{ rides: RiderRide[] }>("/rides/mine")
      .then((result) => {
        if (!cancelled) setRides(result.rides);
      })
      .catch((cause) => {
        if (!cancelled) setError(errorText(cause));
      });
    return () => {
      cancelled = true;
    };
  }, [riderId]);

  if (session.state === "loading") {
    return (
      <div className="grid min-h-60 place-items-center">
        <Loader2 className="size-6 animate-spin text-[#71869A]" aria-label="Loading" />
      </div>
    );
  }

  if (session.state === "signed-out" || session.state === "incomplete") {
    return (
      <div className="space-y-4">
        <p className="text-sm text-[#71869A]">Sign in to see your rides.</p>
        <RiderAuth pendingUser={session.state === "incomplete" ? session.user : null} onDone={() => void refresh()} />
      </div>
    );
  }

  if (session.state === "driver") {
    return <p className="rounded-2xl bg-white p-5 text-sm text-[#34516B]">Driver accounts see their trips in the MTUK Captain app.</p>;
  }

  if (error && !rides) {
    return <p className="rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-700">{error}</p>;
  }

  if (!rides) {
    return (
      <div className="grid min-h-60 place-items-center">
        <Loader2 className="size-6 animate-spin text-[#71869A]" aria-label="Loading" />
      </div>
    );
  }

  if (rides.length === 0) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center shadow-[0_12px_40px_rgba(6,63,120,0.06)]">
        <History className="mx-auto size-10 text-[#9AABBC]" aria-hidden />
        <p className="mt-3 font-bold text-[#042D58]">No rides yet</p>
        <p className="mt-1 text-sm text-[#71869A]">Your trips will show here.</p>
        <Link href="/book" className="mt-5 inline-flex h-12 items-center rounded-2xl bg-[#00A84F] px-6 font-semibold text-white">
          Book your first ride
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {rides.map((ride) => {
        const badge = statusBadge[ride.status];
        const open = isOpen(ride.status);
        return (
          <li key={ride.id}>
            <Link
              href={`/ride/${ride.id}`}
              className={cn(
                "flex items-center gap-3 rounded-3xl bg-white p-4 shadow-[0_12px_40px_rgba(6,63,120,0.06)] transition active:scale-[0.99]",
                open && "ring-2 ring-[#00A84F]",
              )}
            >
              <span
                className={cn(
                  "grid size-11 shrink-0 place-items-center rounded-2xl text-white",
                  ride.rideType === "private" ? "bg-[#063F78]" : "bg-[#00A84F]",
                )}
              >
                {ride.rideType === "private" ? <Lock className="size-5" aria-hidden /> : <Users className="size-5" aria-hidden />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate font-bold text-[#042D58]">{ride.drop}</span>
                  <span className="shrink-0 font-extrabold text-[#042D58]">{rupees(ride.fare)}</span>
                </span>
                <span className="block truncate text-xs text-[#71869A]">from {ride.pickup}</span>
                <span className="mt-1.5 flex items-center gap-2 text-xs">
                  <span className={cn("rounded-full px-2 py-0.5 font-semibold", badge.tone)}>{badge.label}</span>
                  <span className="text-[#71869A]">{when(ride.createdAt)}</span>
                </span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-[#9AABBC]" aria-hidden />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
