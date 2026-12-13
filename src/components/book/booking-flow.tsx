"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, Loader2, Lock, LogOut, Minus, Plus, Route, ShieldCheck, Users, Wallet } from "lucide-react";
import { PlacePicker } from "@/components/book/place-picker";
import { RiderAuth } from "@/components/book/rider-auth";
import { RouteMap } from "@/components/book/route-map";
import { useRider } from "@/components/book/use-rider";
import { rupees } from "@/lib/fares";
import {
  api,
  ApiError,
  bookingConfigured,
  errorText,
  isOpen,
  isRideId,
  type Quote,
  type RideType,
  type RiderRide,
  type Stop,
} from "@/lib/rider-api";
import { brand } from "@/lib/site";
import { cn } from "@/lib/utils";

function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-3xl bg-white p-5 shadow-[0_16px_50px_rgba(6,63,120,0.08)] sm:p-6", className)}>{children}</div>;
}

function Centered({ children }: { children: React.ReactNode }) {
  return <div className="grid min-h-60 place-items-center text-sm text-[#71869A]">{children}</div>;
}

export function BookingFlow() {
  const router = useRouter();
  const { session, refresh, signOut } = useRider();
  const [activeRide, setActiveRide] = useState<RiderRide | null>(null);
  const [checking, setChecking] = useState(true);
  const [pickup, setPickup] = useState<Stop | null>(null);
  const [drop, setDrop] = useState<Stop | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [rideType, setRideType] = useState<RideType>("sharing");
  const [seats, setSeats] = useState(1);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const quoteTicket = useRef(0);

  const riderId = session.state === "ready" ? session.rider.id : "";

  // A passenger with a ride still open goes back to it instead of booking a second one.
  useEffect(() => {
    if (!riderId) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset for a newly signed-in passenger
    setActiveRide(null);
    setChecking(true);
    api<{ rides: RiderRide[] }>("/rides/mine")
      .then((result) => {
        if (!cancelled) setActiveRide(result.rides.find((ride) => isOpen(ride.status)) ?? null);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [riderId]);

  // Price the trip on the server whenever a stop changes and both are set.
  function requote(from: Stop | null, to: Stop | null) {
    const ticket = ++quoteTicket.current;
    setQuote(null);
    if (!from || !to) {
      setQuoting(false);
      return;
    }
    setQuoting(true);
    setError("");
    api<{ quote: Quote }>("/maps/quote", {
      method: "POST",
      body: { pickupLat: from.lat, pickupLng: from.lng, dropLat: to.lat, dropLng: to.lng },
    })
      .then((result) => {
        if (ticket === quoteTicket.current) setQuote(result.quote);
      })
      .catch((cause) => {
        if (ticket === quoteTicket.current) {
          setQuote(null);
          setError(errorText(cause));
        }
      })
      .finally(() => {
        if (ticket === quoteTicket.current) setQuoting(false);
      });
  }

  function changePickup(stop: Stop | null) {
    setPickup(stop);
    requote(stop, drop);
  }

  function changeDrop(stop: Stop | null) {
    setDrop(stop);
    requote(pickup, stop);
  }

  const maxSeats = quote?.seats.maxSharing ?? 4;
  const sharingTotal = quote ? quote.fares.sharing * seats : 0;
  const fare = rideType === "private" ? quote?.fares.private ?? 0 : sharingTotal;

  async function book() {
    if (!pickup || !drop || !quote || booking) return;
    setBooking(true);
    setError("");
    try {
      const result = await api<{ ride: RiderRide }>("/rides", {
        method: "POST",
        body: {
          pickup: pickup.name,
          pickupArea: pickup.area,
          pickupLat: pickup.lat,
          pickupLng: pickup.lng,
          drop: drop.name,
          dropArea: drop.area,
          dropLat: drop.lat,
          dropLng: drop.lng,
          rideType,
          seats: rideType === "private" ? 1 : seats,
        },
      });
      router.push(`/ride/${result.ride.id}`);
    } catch (cause) {
      const existing = cause instanceof ApiError ? cause.body.rideId : undefined;
      if (typeof existing === "string" && isRideId(existing)) {
        router.push(`/ride/${existing}`);
        return;
      }
      setError(errorText(cause));
      setBooking(false);
    }
  }

  if (!bookingConfigured) {
    return (
      <Panel className="mx-auto max-w-md text-center">
        <p className="font-semibold text-[#042D58]">Online booking is not available right now.</p>
        <p className="mt-2 text-sm text-[#71869A]">Please call +91 {brand.phone} to book a ride.</p>
      </Panel>
    );
  }

  if (session.state === "loading") {
    return (
      <Centered>
        <Loader2 className="size-6 animate-spin" aria-label="Loading" />
      </Centered>
    );
  }

  if (session.state === "signed-out" || session.state === "incomplete") {
    return (
      <div className="grid gap-8 lg:grid-cols-[1fr_440px] lg:items-center">
        <div className="max-w-xl">
          <h2 className="text-2xl font-extrabold text-[#042D58] sm:text-3xl">Sign in to book</h2>
          <p className="mt-3 leading-7 text-[#34516B]">
            Use your MTUK Nagar Ride account, or create one in a minute with your email. The same account works in the app.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-[#34516B]">
            {[
              { icon: Wallet, text: "See the Sharing and Private fare before you book" },
              { icon: ShieldCheck, text: "Verified drivers and an OTP on every ride" },
              { icon: Route, text: "Track your e-rickshaw live on this page" },
            ].map((item) => (
              <li key={item.text} className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-[#E7F8EE] text-[#00A84F]">
                  <item.icon className="size-4" aria-hidden />
                </span>
                {item.text}
              </li>
            ))}
          </ul>
        </div>
        <RiderAuth pendingUser={session.state === "incomplete" ? session.user : null} onDone={() => void refresh()} />
      </div>
    );
  }

  if (session.state === "driver") {
    return (
      <Panel className="mx-auto max-w-md text-center">
        <p className="font-semibold text-[#042D58]">This is an MTUK Captain (driver) account.</p>
        <p className="mt-2 text-sm text-[#71869A]">Sign out and sign in with a passenger account to book a ride.</p>
        <button type="button" onClick={() => void signOut()} className="mt-4 h-11 rounded-2xl bg-[#042D58] px-5 text-sm font-semibold text-white">
          Sign out
        </button>
      </Panel>
    );
  }

  const rider = session.rider;

  return (
    <div className="space-y-4">
      <div className="hidden flex-wrap items-center justify-between gap-3 sm:flex">
        <p className="text-sm text-[#34516B]">
          Booking as <strong className="text-[#042D58]">{rider.name}</strong> · {rider.phone}
        </p>
        <button type="button" onClick={() => void signOut()} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#71869A] hover:text-[#042D58]">
          <LogOut className="size-4" aria-hidden />
          Sign out
        </button>
      </div>

      {checking ? (
        <Centered>
          <Loader2 className="size-6 animate-spin" aria-label="Loading" />
        </Centered>
      ) : activeRide ? (
        <Panel className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-bold text-[#042D58]">You already have a ride in progress</p>
            <p className="mt-1 text-sm text-[#71869A]">
              {activeRide.pickup} → {activeRide.drop}
            </p>
          </div>
          <Link
            href={`/ride/${activeRide.id}`}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#00A84F] px-6 font-semibold text-white hover:bg-[#059669]"
          >
            Open your ride
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Panel>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[420px_1fr]">
          <Panel className="relative z-10 -mx-4 -mt-10 space-y-5 rounded-b-none rounded-t-[28px] pb-8 sm:mx-0 sm:mt-0 sm:rounded-3xl sm:pb-6">
            <div className="mx-auto -mt-2 mb-1 h-1.5 w-12 rounded-full bg-[#DCE7F0] sm:hidden" aria-hidden />
            <PlacePicker label="Pickup" tone="pickup" value={pickup} near={pickup ?? drop} allowGps onChange={changePickup} />
            <PlacePicker label="Drop" tone="drop" value={drop} near={pickup} onChange={changeDrop} />

            {quoting ? (
              <p className="flex items-center gap-2 text-sm text-[#71869A]">
                <Loader2 className="size-4 animate-spin" aria-hidden /> Checking route and fare…
              </p>
            ) : null}

            {quote ? (
              <>
                <p className="flex items-center gap-4 text-sm font-semibold text-[#34516B]">
                  <span className="inline-flex items-center gap-1.5">
                    <Route className="size-4 text-[#00A84F]" aria-hidden />
                    {quote.distanceKm} km
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-4 text-[#00A84F]" aria-hidden />
                    about {quote.minutes} min
                  </span>
                </p>

                <div className="grid gap-3" role="radiogroup" aria-label="Ride type">
                  {(["sharing", "private"] as const).map((type) => {
                    const selected = rideType === type;
                    const sharing = type === "sharing";
                    return (
                      <button
                        key={type}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setRideType(type)}
                        className={cn(
                          "flex items-center justify-between gap-3 rounded-2xl border-2 p-3.5 text-left transition-colors",
                          selected ? (sharing ? "border-[#00A84F] bg-[#F3FCF6]" : "border-[#063F78] bg-[#F4F9FE]") : "border-[#DCE7F0] hover:border-[#9AABBC]",
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <span className={cn("grid size-10 place-items-center rounded-xl text-white", sharing ? "bg-[#00A84F]" : "bg-[#063F78]")}>
                            {sharing ? <Users className="size-5" aria-hidden /> : <Lock className="size-5" aria-hidden />}
                          </span>
                          <span>
                            <span className="block font-bold text-[#042D58]">{sharing ? "Sharing" : "Private"}</span>
                            <span className="block text-xs text-[#71869A]">
                              {sharing ? "Per seat · others may join" : "Whole e-rickshaw, up to 4 people"}
                            </span>
                          </span>
                        </span>
                        <span className="text-xl font-extrabold text-[#042D58] tabular-nums">
                          {rupees(sharing ? sharingTotal : quote.fares.private)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {rideType === "sharing" ? (
                  <div className="flex items-center justify-between rounded-2xl bg-[#F4F8FC] px-4 py-2.5">
                    <span className="text-sm font-semibold text-[#34516B]">Seats</span>
                    <span className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSeats((value) => Math.max(1, value - 1))}
                        disabled={seats <= 1}
                        className="grid size-9 place-items-center rounded-full border border-[#DCE7F0] bg-white disabled:opacity-40"
                        aria-label="One seat less"
                      >
                        <Minus className="size-4" />
                      </button>
                      <span className="w-6 text-center text-lg font-extrabold text-[#042D58] tabular-nums" aria-live="polite">
                        {seats}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSeats((value) => Math.min(maxSeats, value + 1))}
                        disabled={seats >= maxSeats}
                        className="grid size-9 place-items-center rounded-full border border-[#DCE7F0] bg-white disabled:opacity-40"
                        aria-label="One seat more"
                      >
                        <Plus className="size-4" />
                      </button>
                    </span>
                  </div>
                ) : null}

                <button
                  type="button"
                  onClick={() => void book()}
                  disabled={booking || quoting}
                  className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#00A84F] text-lg font-bold text-white shadow-[0_12px_30px_rgba(0,168,79,0.25)] hover:bg-[#059669] disabled:opacity-60"
                >
                  {booking ? <Loader2 className="size-5 animate-spin" aria-hidden /> : null}
                  {booking ? "Booking…" : `Book ${rideType === "private" ? "Private" : "Sharing"} · ${rupees(fare)}`}
                </button>
                <p className="text-center text-xs text-[#71869A]">Pay the driver in cash at the drop. The fare will not change.</p>
              </>
            ) : null}

            {error ? (
              <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </p>
            ) : null}
          </Panel>

          <RouteMap
            pickup={pickup}
            drop={drop}
            polyline={quote?.polyline}
            className="order-first -mx-4 -mt-6 h-[42vh] min-h-64 overflow-hidden shadow-[0_16px_50px_rgba(6,63,120,0.08)] sm:mx-0 sm:mt-0 sm:h-[340px] sm:rounded-3xl lg:order-none lg:h-auto lg:min-h-[560px]"
          />
        </div>
      )}
    </div>
  );
}
