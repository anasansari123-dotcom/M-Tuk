"use client";

import { useId, useState } from "react";
import { Check } from "lucide-react";
import { ButtonLink } from "@/components/site/blocks";
import { fareSlabs, MAX_SHARING_SEATS, privateFare, rupees, sharingFare } from "@/lib/fares";
import { rideTypes } from "@/lib/site";
import { cn } from "@/lib/utils";

const MIN_KM = 1;
const MAX_KM = 15;
const position = (km: number) => ((km - MIN_KM) / (MAX_KM - MIN_KM)) * 100;

const slabs = [
  { from: MIN_KM, to: fareSlabs.shortKm, label: rupees(fareSlabs.shortFare), className: "bg-[#2ee07f]" },
  { from: fareSlabs.shortKm, to: fareSlabs.midKm, label: rupees(fareSlabs.midFare), className: "bg-marigold" },
  { from: fareSlabs.midKm, to: MAX_KM, label: `+${rupees(fareSlabs.extraPerKm)} for every extra km`, className: "bg-[#5db8f0]" },
];

function Rickshaw({ km }: { km: number }) {
  // One wheel turn for each km, so dragging the slider rolls the wheels.
  const spin = { transform: `rotate(${km * 360}deg)`, transformBox: "fill-box", transformOrigin: "center" } as const;
  const wheel = (cx: number) => (
    <g style={spin} className="transition-transform duration-500 ease-out motion-reduce:transition-none">
      <circle cx={cx} cy="50" r="9" fill="#0b1b2b" stroke="#fff" strokeWidth="2.5" />
      <path d={`M${cx - 6} 50h12M${cx} 44v12`} stroke="#fff" strokeWidth="1.6" />
    </g>
  );
  return (
    <svg viewBox="0 0 92 62" className="w-[5.5rem]" aria-hidden>
      <path d="M8 12c0-4 3-7 7-7h47c7 0 12 4 15 9l2 4H8z" fill="#00a84f" />
      <path d="M13 18v26M37 18v22M66 18l10 20" stroke="#fff" strokeWidth="2.5" fill="none" />
      <path d="M66 18h12l5 19H71z" fill="#bfe6ff" />
      <path d="M17 28h16v9H17z" fill="#8a5a2b" />
      <path d="M7 37h33l5 7h15l6-7h19c3 0 4 3 3 6l-2 6H9c-2 0-3-1-3-3z" fill="#ffaa00" />
      <circle cx="86" cy="40" r="2.6" fill="#fff" />
      {wheel(24)}
      {wheel(74)}
    </svg>
  );
}

// Fare calculator drawn as the trip itself: drag the e-rickshaw along the road and both fares follow.
// Same formula as the server (lib/fares.ts).
export function FareExplorer() {
  const sliderId = useId();
  const [km, setKm] = useState(4);
  const [seats, setSeats] = useState(1);
  const fares = { sharing: sharingFare(km, seats), private: privateFare(km) };
  const left = `${position(km)}%`;

  return (
    <div>
      <label htmlFor={sliderId} className="flex items-baseline gap-3 text-lg text-white/80">
        Trip distance
        <output htmlFor={sliderId} className="text-3xl font-bold text-white tabular-nums">
          {km} km
        </output>
      </label>

      <div className="relative mt-4 rounded-2xl px-8 focus-within:outline-3 focus-within:outline-offset-4 focus-within:outline-marigold sm:px-10">
        <div className="relative pt-20 pb-10">
          <div
            className="pointer-events-none absolute top-3 -translate-x-1/2 transition-[left] duration-300 ease-out motion-reduce:transition-none"
            style={{ left }}
          >
            <Rickshaw km={km} />
          </div>
          <div className="flex h-2.5 gap-1">
            {slabs.map((slab) => (
              <div key={slab.label} className="relative" style={{ width: `${position(slab.to) - position(slab.from)}%` }}>
                <div className={cn("h-full rounded-full", slab.className)} />
                <span className="absolute top-5 left-0 text-sm font-semibold whitespace-nowrap text-white">{slab.label}</span>
              </div>
            ))}
          </div>
          <input
            id={sliderId}
            type="range"
            min={MIN_KM}
            max={MAX_KM}
            step={1}
            value={km}
            aria-valuetext={`${km} km`}
            onChange={(event) => setKm(Number(event.target.value))}
            className="absolute top-0 -left-8 h-28 w-[calc(100%+4rem)] cursor-grab touch-pan-y opacity-0 active:cursor-grabbing"
          />
        </div>
      </div>

      <div className="mt-8 grid overflow-hidden rounded-3xl bg-white text-navy md:grid-cols-2">
        {rideTypes.map((type) => {
          const sharing = type.id === "sharing";
          return (
            <div key={type.id} className={cn("flex flex-col p-6 sm:p-9", !sharing && "border-t border-line bg-mist md:border-t-0 md:border-l")}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-bold">{type.title}</h3>
                  <p className="mt-1 text-slate-ink">{sharing && seats > 1 ? `Pay for your ${seats} seats` : type.tagline}</p>
                </div>
                <p className="text-5xl font-bold tracking-tight tabular-nums sm:text-6xl" aria-live="polite">
                  {rupees(fares[type.id])}
                </p>
              </div>
              {sharing ? (
                <div className="mt-6 flex items-center gap-3" role="group" aria-label="Sharing seats">
                  <span className="font-semibold text-slate-ink">Seats</span>
                  {Array.from({ length: MAX_SHARING_SEATS }, (_, index) => index + 1).map((count) => (
                    <button
                      key={count}
                      type="button"
                      aria-pressed={seats === count}
                      aria-label={`${count} ${count === 1 ? "seat" : "seats"}`}
                      onClick={() => setSeats(count)}
                      className={cn(
                        "size-11 rounded-xl border font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-marigold",
                        seats === count ? "border-leaf-deep bg-leaf-deep text-white" : "border-line text-navy hover:border-leaf-deep",
                      )}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="mt-6 flex min-h-11 items-center text-slate-ink">Always 4 times one Sharing seat.</p>
              )}
              <ul className="mt-6 space-y-3">
                {type.points.map((point) => (
                  <li key={point} className="flex gap-3">
                    <Check className="mt-0.5 size-5 shrink-0 text-leaf-deep" aria-hidden />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl leading-7 text-white/80">
          This is an estimate. When you book, we price your exact road route and show it before you confirm.
        </p>
        <ButtonLink href="/book" look="light">
          Book a ride
        </ButtonLink>
      </div>
    </div>
  );
}
