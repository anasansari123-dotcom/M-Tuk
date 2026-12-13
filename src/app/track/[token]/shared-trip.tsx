"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { APIProvider, AdvancedMarker, Map, Pin, useMap } from "@vis.gl/react-google-maps";
import { CircleCheck, CircleX, Clock, MapPin, Navigation, RefreshCw, ShieldAlert } from "lucide-react";
import { Logo } from "@/components/site/logo";
import { env } from "@/lib/env";
import { getBrowserClient } from "@/lib/supabase/browser";
import type { RideStatus } from "@/lib/types";

// What public.shared_ride(token) returns (supabase/sos-and-live-tracking.sql). No phones, no OTP.
type SharedRide = {
  status: RideStatus;
  ride_type: "private" | "sharing" | null;
  pickup: string;
  pickup_lat: number;
  pickup_lng: number;
  dropoff: string;
  drop_lat: number;
  drop_lng: number;
  passenger_first_name: string;
  driver_first_name: string;
  vehicle_number: string | null;
  vehicle_model: string | null;
  created_at: string;
  updated_at: string;
  driver_lat: number | null;
  driver_lng: number | null;
  driver_heading: number | null;
  driver_updated_at: string | null;
  expires_at: string;
};

const refreshMs = 8_000;
const MAP_LIBRARIES: string[] = [];

// English + Hindi, since the link usually goes to family on WhatsApp.
const statusText: Record<RideStatus, { title: string; hindi: string; tone: string }> = {
  requested: { title: "Looking for an e-rickshaw", hindi: "ई-रिक्शा ढूँढ रहे हैं", tone: "bg-amber-100 text-amber-900" },
  accepted: { title: "Driver is coming to the pickup", hindi: "ड्राइवर पिकअप पर आ रहे हैं", tone: "bg-sky-100 text-sky-900" },
  arriving: { title: "Driver has reached the pickup", hindi: "ड्राइवर पिकअप पर पहुँच गए", tone: "bg-sky-100 text-sky-900" },
  ongoing: { title: "On the way to the drop", hindi: "सफ़र जारी है", tone: "bg-emerald-100 text-emerald-900" },
  completed: { title: "Reached. Ride completed", hindi: "पहुँच गए, राइड पूरी हुई", tone: "bg-emerald-100 text-emerald-900" },
  cancelled: { title: "Ride cancelled", hindi: "राइड रद्द हुई", tone: "bg-muted text-muted-foreground" },
};

function ago(iso: string | null, now: number) {
  if (!iso) return "";
  const seconds = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return `${seconds} s ago`;
  return `${Math.round(seconds / 60)} min ago`;
}

function mapsLink(lat: number, lng: number) {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

// Fit pickup, drop and the e-rickshaw once; later updates only move the e-rickshaw marker.
function FitOnce({ points }: { points: { lat: number; lng: number }[] }) {
  const map = useMap();
  const done = useRef(false);
  useEffect(() => {
    if (!map || done.current || points.length === 0 || typeof google === "undefined") return;
    const bounds = new google.maps.LatLngBounds();
    points.forEach((point) => bounds.extend(point));
    map.fitBounds(bounds, 56);
    done.current = true;
  }, [map, points]);
  return null;
}

export function SharedTrip({ token }: { token: string }) {
  const [ride, setRide] = useState<SharedRide | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "gone" | "error">("loading");
  const [now, setNow] = useState(() => Date.now());
  const [mapError, setMapError] = useState(false);
  const onMapError = useCallback(() => setMapError(true), []);

  const load = useCallback(async () => {
    const { data, error } = await getBrowserClient().rpc("shared_ride", { p_token: token });
    setNow(Date.now());
    if (error) {
      setState((current) => (current === "ready" ? "ready" : "error"));
      return;
    }
    const row = (Array.isArray(data) ? data[0] : data) as SharedRide | undefined;
    if (!row) {
      setState("gone");
      return;
    }
    setRide(row);
    setState("ready");
  }, [token]);

  const finished = ride?.status === "completed" || ride?.status === "cancelled";

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the network call returns
    void load();
  }, [load]);

  // Refresh every few seconds while the ride is open; stop once it has ended.
  useEffect(() => {
    if (finished) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, refreshMs);
    const clock = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(timer);
      clearInterval(clock);
    };
  }, [load, finished]);

  const driver = ride && ride.driver_lat !== null && ride.driver_lng !== null ? { lat: ride.driver_lat, lng: ride.driver_lng } : null;
  const status = ride ? statusText[ride.status] : null;

  return (
    <div className="flex min-h-dvh flex-col bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-3 px-4">
          <Logo compact />
          <p className="ml-auto inline-flex items-center gap-1.5 text-sm font-semibold">
            <span className="relative flex size-2.5">
              {!finished && state === "ready" ? (
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              ) : null}
              <span className={`relative inline-flex size-2.5 rounded-full ${!finished && state === "ready" ? "bg-emerald-500" : "bg-muted-foreground"}`} />
            </span>
            Live trip · लाइव सफ़र
          </p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 space-y-4 px-4 py-5">
        {state === "loading" ? (
          <div className="grid place-items-center gap-2 rounded-xl border bg-card p-10 text-sm text-muted-foreground">
            <RefreshCw className="size-5 animate-spin" aria-hidden />
            Loading the trip…
          </div>
        ) : null}

        {state === "gone" ? (
          <div className="space-y-2 rounded-xl border bg-card p-8 text-center">
            <Clock className="mx-auto size-8 text-muted-foreground" aria-hidden />
            <h1 className="text-lg font-semibold">This trip link has expired</h1>
            <p className="text-sm text-muted-foreground">
              यह लिंक अब काम नहीं करता। Links stop working 12 hours after they are shared. Ask the rider to share the trip again.
            </p>
          </div>
        ) : null}

        {state === "error" ? (
          <div className="space-y-2 rounded-xl border bg-card p-8 text-center">
            <ShieldAlert className="mx-auto size-8 text-destructive" aria-hidden />
            <h1 className="text-lg font-semibold">Could not load the trip</h1>
            <p className="text-sm text-muted-foreground">Check your internet. This page retries every few seconds.</p>
          </div>
        ) : null}

        {ride && status ? (
          <>
            <section className={`rounded-xl p-4 ${status.tone}`} aria-live="polite">
              <div className="flex items-center gap-3">
                {ride.status === "completed" ? (
                  <CircleCheck className="size-7 shrink-0" aria-hidden />
                ) : ride.status === "cancelled" ? (
                  <CircleX className="size-7 shrink-0" aria-hidden />
                ) : (
                  <Navigation className="size-7 shrink-0" aria-hidden />
                )}
                <div>
                  <h1 className="text-lg leading-tight font-semibold">{status.title}</h1>
                  <p className="text-sm">{status.hindi}</p>
                </div>
              </div>
            </section>

            {!finished ? (
              <div className="relative h-[55vh] min-h-80 overflow-hidden rounded-xl border bg-muted">
                {env.mapsKey && !mapError ? (
                  <APIProvider apiKey={env.mapsKey} libraries={MAP_LIBRARIES} onError={onMapError}>
                    <Map
                      mapId={env.mapId || "DEMO_MAP_ID"}
                      defaultCenter={driver ?? { lat: ride.pickup_lat, lng: ride.pickup_lng }}
                      defaultZoom={14}
                      gestureHandling="greedy"
                      streetViewControl={false}
                      mapTypeControl={false}
                      className="h-full w-full"
                    >
                      <FitOnce
                        points={[
                          { lat: ride.pickup_lat, lng: ride.pickup_lng },
                          { lat: ride.drop_lat, lng: ride.drop_lng },
                          ...(driver ? [driver] : []),
                        ]}
                      />
                      <AdvancedMarker position={{ lat: ride.pickup_lat, lng: ride.pickup_lng }} title={`Pickup: ${ride.pickup}`}>
                        <Pin background="#00A84F" borderColor="#ffffff" glyphColor="#ffffff" glyphText="P" />
                      </AdvancedMarker>
                      <AdvancedMarker position={{ lat: ride.drop_lat, lng: ride.drop_lng }} title={`Drop: ${ride.dropoff}`}>
                        <Pin background="#1e293b" borderColor="#ffffff" glyphColor="#ffffff" glyphText="D" />
                      </AdvancedMarker>
                      {driver ? (
                        <AdvancedMarker position={driver} title="E-rickshaw" zIndex={20}>
                          <span className="grid size-10 place-items-center rounded-full border-[3px] border-white bg-[#2a78d6] text-lg shadow-lg">🛺</span>
                        </AdvancedMarker>
                      ) : null}
                    </Map>
                  </APIProvider>
                ) : (
                  <div className="grid h-full place-items-center p-6 text-center text-sm text-muted-foreground">
                    The map is not available here. Use the location links below.
                  </div>
                )}
              </div>
            ) : null}

            {!finished ? (
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                {driver ? (
                  <>
                    <span className="font-medium">E-rickshaw location updated {ago(ride.driver_updated_at, now)}</span>
                    <a href={mapsLink(driver.lat, driver.lng)} target="_blank" rel="noreferrer" className="font-medium text-primary underline-offset-2 hover:underline">
                      Open in Google Maps
                    </a>
                  </>
                ) : ride.status === "requested" ? (
                  <span className="text-muted-foreground">The e-rickshaw appears here once a driver accepts.</span>
                ) : (
                  <span className="text-muted-foreground">
                    Live e-rickshaw location is not available right now (driver&apos;s GPS or internet is off). It will appear again on its own.
                  </span>
                )}
              </p>
            ) : null}

            <section className="grid gap-3 rounded-xl border bg-card p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Rider · सवारी</p>
                <p className="font-medium">{ride.passenger_first_name || "—"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Driver · ड्राइवर</p>
                <p className="font-medium">{ride.driver_first_name || "Not assigned yet"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">E-rickshaw number · नंबर</p>
                <p className="font-mono font-semibold tracking-wide">{ride.vehicle_number || "—"}</p>
                {ride.vehicle_model ? <p className="text-xs text-muted-foreground">{ride.vehicle_model}</p> : null}
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Ride type</p>
                <p className="font-medium">
                  {ride.ride_type === "private" ? "Private (whole e-rickshaw)" : ride.ride_type === "sharing" ? "Sharing" : "—"}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="size-3.5 text-[#00A84F]" aria-hidden /> From · कहाँ से
                </p>
                <a href={mapsLink(ride.pickup_lat, ride.pickup_lng)} target="_blank" rel="noreferrer" className="font-medium hover:underline">
                  {ride.pickup}
                </a>
              </div>
              <div className="sm:col-span-2">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="size-3.5" aria-hidden /> To · कहाँ तक
                </p>
                <a href={mapsLink(ride.drop_lat, ride.drop_lng)} target="_blank" rel="noreferrer" className="font-medium hover:underline">
                  {ride.dropoff}
                </a>
              </div>
            </section>

            <section className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
              <p className="font-semibold">Worried? · चिंता है?</p>
              <p className="mt-1 text-muted-foreground">
                Call the rider first. In an emergency call Police on{" "}
                <a href="tel:112" className="font-semibold text-destructive underline">
                  112
                </a>{" "}
                and tell them the e-rickshaw number and the location above.
              </p>
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
}
