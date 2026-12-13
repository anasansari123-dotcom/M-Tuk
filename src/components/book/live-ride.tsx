"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CircleCheck,
  CircleX,
  Clock,
  KeyRound,
  Loader2,
  Lock,
  Navigation,
  Phone,
  RefreshCw,
  Search,
  ShieldAlert,
  Users,
} from "lucide-react";
import { RouteMap } from "@/components/book/route-map";
import { useRider } from "@/components/book/use-rider";
import { privateFare, rupees, sharingFare } from "@/lib/fares";
import {
  api,
  ApiError,
  errorText,
  isOpen,
  type RideType,
  type RiderRide,
  type RiderRideStatus,
  type Tracking,
} from "@/lib/rider-api";
import { brand } from "@/lib/site";
import { cn } from "@/lib/utils";

const POLL_MS = 5_000;

const statusText: Record<RiderRideStatus, { title: string; hindi: string; tone: string }> = {
  requested: { title: "Finding a nearby e-rickshaw…", hindi: "पास का ई-रिक्शा ढूँढ रहे हैं", tone: "bg-amber-50 text-amber-900 border-amber-200" },
  accepted: { title: "Driver is coming to your pickup", hindi: "ड्राइवर आपके पिकअप पर आ रहे हैं", tone: "bg-sky-50 text-sky-900 border-sky-200" },
  arriving: { title: "Driver has reached your pickup", hindi: "ड्राइवर पहुँच गए हैं", tone: "bg-sky-50 text-sky-900 border-sky-200" },
  ongoing: { title: "On the way to your drop", hindi: "सफ़र जारी है", tone: "bg-emerald-50 text-emerald-900 border-emerald-200" },
  completed: { title: "You have reached. Ride completed", hindi: "राइड पूरी हुई", tone: "bg-emerald-50 text-emerald-900 border-emerald-200" },
  cancelled: { title: "This ride was cancelled", hindi: "राइड रद्द हुई", tone: "bg-slate-50 text-slate-700 border-slate-200" },
};

const cancelReasons = ["Driver is taking too long", "I booked by mistake", "Plans changed", "Found another ride", "Other"];

// Short tone + vibration when a driver accepts or arrives, so a rider with the tab in the
// background still notices. Browsers allow it because the rider already tapped Book.
function alertRider() {
  try {
    navigator.vibrate?.([200, 100, 200]);
    const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Context) return;
    const audio = new Context();
    [0, 0.25].forEach((offset) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.2, audio.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + offset + 0.2);
      osc.connect(gain).connect(audio.destination);
      osc.start(audio.currentTime + offset);
      osc.stop(audio.currentTime + offset + 0.2);
    });
    setTimeout(() => void audio.close(), 1000);
  } catch {
    // Sound is a bonus; the page still shows the status.
  }
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-3xl bg-white p-5 shadow-[0_12px_40px_rgba(6,63,120,0.06)]", className)}>{children}</div>;
}

export function LiveRide({ id }: { id: string }) {
  const { session } = useRider();
  const [ride, setRide] = useState<RiderRide | null>(null);
  const [tracking, setTracking] = useState<Tracking | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [reason, setReason] = useState(cancelReasons[0]);
  const lastStatus = useRef<RiderRideStatus | null>(null);
  const riderId = session.state === "ready" ? session.rider.id : "";

  const load = useCallback(async () => {
    try {
      const result = await api<{ ride: RiderRide }>(`/rides/${id}`);
      const next = result.ride;
      const previous = lastStatus.current;
      if (previous && previous !== next.status && (next.status === "accepted" || next.status === "arriving")) {
        alertRider();
      }
      lastStatus.current = next.status;
      setRide(next);
      setState("ready");
      if (["accepted", "arriving", "ongoing"].includes(next.status)) {
        const live = await api<{ tracking: Tracking | null }>(`/rides/${id}/driver-location`).catch(() => null);
        setTracking(live?.tracking ?? null);
      } else {
        setTracking(null);
      }
    } catch (cause) {
      if (cause instanceof ApiError && (cause.status === 404 || cause.status === 400)) setState("missing");
      else setState((current) => (current === "ready" ? "ready" : "error"));
    }
  }, [id]);

  const finished = ride ? !isOpen(ride.status) : false;

  useEffect(() => {
    if (!riderId) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the network call returns
    void load();
  }, [load, riderId]);

  // Poll while the ride is open and the tab is visible; refresh at once when it comes back.
  useEffect(() => {
    if (!riderId || finished) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") void load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load, riderId, finished]);

  // Tab title shows the status, so it is visible from another tab.
  useEffect(() => {
    if (!ride) return;
    const previous = document.title;
    document.title = `${statusText[ride.status].title} · ${brand.short}`;
    return () => {
      document.title = previous;
    };
  }, [ride]);

  async function act(path: string, body: unknown) {
    if (busy) return;
    setBusy(true);
    setActionError("");
    try {
      const result = await api<{ ride: RiderRide }>(path, { method: "POST", body });
      lastStatus.current = result.ride.status;
      setRide(result.ride);
      setConfirmCancel(false);
    } catch (cause) {
      setActionError(errorText(cause));
      void load();
    } finally {
      setBusy(false);
    }
  }

  if (session.state === "loading") {
    return (
      <div className="grid min-h-60 place-items-center">
        <Loader2 className="size-6 animate-spin text-[#71869A]" aria-label="Loading" />
      </div>
    );
  }

  if (session.state !== "ready") {
    return (
      <Card className="mx-auto max-w-md text-center">
        <p className="font-semibold text-[#042D58]">Sign in to see this ride.</p>
        <Link href="/book" className="mt-4 inline-flex h-11 items-center rounded-2xl bg-[#00A84F] px-5 text-sm font-semibold text-white">
          Sign in
        </Link>
      </Card>
    );
  }

  if (state === "loading") {
    return (
      <div className="grid min-h-60 place-items-center gap-2 text-sm text-[#71869A]">
        <RefreshCw className="size-5 animate-spin" aria-hidden />
        Loading your ride…
      </div>
    );
  }

  if (state === "missing") {
    return (
      <Card className="mx-auto max-w-md text-center">
        <ShieldAlert className="mx-auto size-8 text-[#71869A]" aria-hidden />
        <p className="mt-2 font-semibold text-[#042D58]">Ride not found</p>
        <p className="mt-1 text-sm text-[#71869A]">This ride does not belong to the account you are signed in with.</p>
        <Link href="/book" className="mt-4 inline-flex h-11 items-center rounded-2xl bg-[#00A84F] px-5 text-sm font-semibold text-white">
          Book a ride
        </Link>
      </Card>
    );
  }

  if (!ride) {
    return (
      <Card className="mx-auto max-w-md text-center">
        <p className="font-semibold text-[#042D58]">Could not load your ride</p>
        <p className="mt-1 text-sm text-[#71869A]">Check your internet connection.</p>
        <button type="button" onClick={() => void load()} className="mt-4 h-11 rounded-2xl bg-[#042D58] px-5 text-sm font-semibold text-white">
          Try again
        </button>
      </Card>
    );
  }

  const status = statusText[ride.status];
  const driver = tracking?.driver ? { lat: tracking.driver.lat, lng: tracking.driver.lng } : null;
  const showOtp = ["requested", "accepted", "arriving"].includes(ride.status) && Boolean(ride.otp);
  const canCancel = ride.status === "requested" || ride.status === "accepted";
  const hasDriver = Boolean(ride.driverName) && ride.status !== "requested";
  const otherType: RideType = ride.rideType === "sharing" ? "private" : "sharing";
  const otherFare = otherType === "private" ? privateFare(ride.distanceKm) : sharingFare(ride.distanceKm, ride.seats || 1);

  return (
    <div className="grid gap-4 lg:grid-cols-[420px_1fr]">
      <div className={cn("relative z-10 space-y-4", !finished && "-mx-4 -mt-10 rounded-t-[28px] bg-[#F4F8FC] px-4 pt-4 sm:mx-0 sm:mt-0 sm:bg-transparent sm:px-0 sm:pt-0")}>
        <div className={cn("flex items-center gap-3 rounded-3xl border p-4", status.tone)} aria-live="polite">
          {ride.status === "completed" ? (
            <CircleCheck className="size-7 shrink-0" aria-hidden />
          ) : ride.status === "cancelled" ? (
            <CircleX className="size-7 shrink-0" aria-hidden />
          ) : ride.status === "requested" ? (
            <Search className="size-7 shrink-0 animate-pulse" aria-hidden />
          ) : (
            <Navigation className="size-7 shrink-0" aria-hidden />
          )}
          <div>
            <h1 className="text-lg leading-tight font-bold">{status.title}</h1>
            <p className="text-sm">{status.hindi}</p>
          </div>
        </div>

        {showOtp ? (
          <Card className="flex items-center justify-between bg-[#042D58] text-white">
            <div>
              <p className="flex items-center gap-1.5 text-sm text-white/75">
                <KeyRound className="size-4 text-[#FFAA00]" aria-hidden />
                Your ride OTP
              </p>
              <p className="mt-1 text-xs text-white/60">Tell the driver only after you sit in the e-rickshaw.</p>
            </div>
            <p className="font-mono text-3xl font-extrabold tracking-[0.3em]">{ride.otp}</p>
          </Card>
        ) : null}

        {hasDriver && !finished ? (
          <Card>
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-lg font-bold text-[#042D58]">{ride.driverName}</p>
                <p className="text-sm text-[#34516B]">
                  <span className="font-mono font-bold tracking-wide">{ride.vehicleNumber || "—"}</span>
                  {ride.vehicleModel ? ` · ${ride.vehicleModel}` : ""}
                </p>
              </div>
              {ride.driverPhone ? (
                <a
                  href={`tel:${ride.driverPhone}`}
                  className="inline-flex h-11 shrink-0 items-center gap-2 rounded-2xl bg-[#00A84F] px-4 text-sm font-semibold text-white"
                >
                  <Phone className="size-4" aria-hidden />
                  Call
                </a>
              ) : null}
            </div>
            {tracking?.driver && typeof tracking.minutes === "number" ? (
              <p className="mt-3 flex items-center gap-2 rounded-2xl bg-[#F4F8FC] px-3 py-2 text-sm font-semibold text-[#042D58]">
                <Clock className="size-4 text-[#00A84F]" aria-hidden />
                {tracking.minutes === 0
                  ? tracking.target === "drop"
                    ? "Almost at your drop"
                    : "At your pickup"
                  : `${tracking.minutes} min to ${tracking.target === "drop" ? "drop" : "pickup"}`}
                {typeof tracking.meters === "number" && tracking.meters > 0 ? ` · ${(tracking.meters / 1000).toFixed(1)} km` : ""}
              </p>
            ) : (
              <p className="mt-3 text-xs text-[#71869A]">The driver&apos;s live location will show when their GPS updates.</p>
            )}
          </Card>
        ) : null}

        <Card className="space-y-3 text-sm">
          <div className="flex gap-3">
            <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-[#00A84F]" aria-hidden />
            <p>
              <span className="block font-semibold text-[#042D58]">{ride.pickup}</span>
              {ride.pickupArea ? <span className="text-[#71869A]">{ride.pickupArea}</span> : null}
            </p>
          </div>
          <div className="flex gap-3">
            <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-[#042D58]" aria-hidden />
            <p>
              <span className="block font-semibold text-[#042D58]">{ride.drop}</span>
              {ride.dropArea ? <span className="text-[#71869A]">{ride.dropArea}</span> : null}
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-[#DCE7F0] pt-3">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#34516B]">
              {ride.rideType === "private" ? <Lock className="size-4" aria-hidden /> : <Users className="size-4" aria-hidden />}
              {ride.rideType === "private" ? "Private" : `Sharing · ${ride.seats} ${ride.seats === 1 ? "seat" : "seats"}`} ·{" "}
              {ride.distanceKm} km
            </span>
            <span className="text-xl font-extrabold text-[#042D58]">{rupees(ride.fare)}</span>
          </div>
          <p className="text-xs text-[#71869A]">Pay in cash to the driver at the drop.</p>
        </Card>

        {ride.status === "requested" ? (
          <Card className="text-sm">
            <p className="text-[#34516B]">
              {ride.rideType === "sharing"
                ? "No driver yet? A Private ride pays the driver more, so it is usually accepted faster."
                : "Want to save? Switch to Sharing and others going your way may join."}
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={() => void act(`/rides/${id}/ride-type`, { rideType: otherType, seats: ride.seats })}
              className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-2xl border-2 border-[#063F78] font-semibold text-[#063F78] disabled:opacity-60"
            >
              Switch to {otherType === "private" ? "Private" : "Sharing"} · {rupees(otherFare)}
            </button>
          </Card>
        ) : null}

        {canCancel ? (
          confirmCancel ? (
            <Card className="space-y-3">
              <p className="font-semibold text-[#042D58]">Why are you cancelling?</p>
              <div className="flex flex-wrap gap-2">
                {cancelReasons.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={reason === item}
                    onClick={() => setReason(item)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-sm",
                      reason === item ? "border-red-500 bg-red-50 text-red-700" : "border-[#DCE7F0] text-[#34516B]",
                    )}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void act(`/rides/${id}/cancel`, { reason })}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-red-600 font-semibold text-white disabled:opacity-60"
                >
                  {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
                  Cancel ride
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmCancel(false)}
                  className="h-11 flex-1 rounded-2xl border border-[#DCE7F0] font-semibold text-[#34516B]"
                >
                  Keep ride
                </button>
              </div>
            </Card>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmCancel(true)}
              className="w-full text-center text-sm font-semibold text-red-600 hover:underline"
            >
              Cancel ride
            </button>
          )
        ) : null}

        {actionError ? (
          <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {actionError}
          </p>
        ) : null}

        {finished ? (
          <Link
            href="/book"
            className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-[#00A84F] font-semibold text-white hover:bg-[#059669]"
          >
            Book another ride
          </Link>
        ) : (
          <p className="text-center text-xs text-[#71869A]">
            Keep this page open: it updates every few seconds. Need help? Call{" "}
            <a href={`tel:${brand.phoneIntl}`} className="font-semibold text-[#00A84F]">
              +91 {brand.phone}
            </a>{" "}
            · Emergency: <a href="tel:112" className="font-semibold text-red-600">112</a>
          </p>
        )}
      </div>

      {!finished ? (
        <RouteMap
          pickup={{ lat: ride.pickupLat, lng: ride.pickupLng }}
          drop={{ lat: ride.dropLat, lng: ride.dropLng }}
          driver={driver}
          polyline={tracking?.polyline || undefined}
          className="order-first -mx-4 -mt-6 h-[42vh] min-h-64 overflow-hidden shadow-[0_16px_50px_rgba(6,63,120,0.08)] sm:mx-0 sm:mt-0 sm:h-[340px] sm:rounded-3xl lg:order-none lg:h-auto lg:min-h-[560px]"
        />
      ) : null}
    </div>
  );
}
