"use client";

import { useId, useState } from "react";
import { Lock, Users } from "lucide-react";
import {
  MAX_SHARING_SEATS,
  privateFare,
  rupees,
  sharingFare,
  VEHICLE_SEATS,
} from "@/lib/fares";
import { cn } from "@/lib/utils";

const MIN_KM = 1;
const MAX_KM = 15;

// Lets a visitor check the fare before installing the app: same formula the server uses.
export function FareCalculator({ className }: { className?: string }) {
  const sliderId = useId();
  const [km, setKm] = useState(4);
  const [seats, setSeats] = useState(1);
  const sharing = sharingFare(km, seats);
  const whole = privateFare(km);

  return (
    <div
      className={cn(
        "rounded-3xl border border-[#DCE7F0] bg-white p-5 shadow-[0_16px_50px_rgba(6,63,120,0.08)] sm:p-8",
        className,
      )}
    >
      <p className="mb-4 text-xs font-bold tracking-[0.14em] text-[#00A84F] uppercase">
        Fare calculator
      </p>
      <div className="flex items-end justify-between gap-4">
        <label
          htmlFor={sliderId}
          className="text-sm font-semibold text-[#34516B]"
        >
          Trip distance
        </label>
        <p
          className="text-3xl font-extrabold text-[#042D58] tabular-nums"
          aria-live="polite"
        >
          {km} km
        </p>
      </div>
      <input
        id={sliderId}
        type="range"
        min={MIN_KM}
        max={MAX_KM}
        step={1}
        value={km}
        onChange={(event) => setKm(Number(event.target.value))}
        className="mt-4 h-2 w-full cursor-pointer accent-[#00A84F]"
      />
      <div className="mt-1 flex justify-between text-xs text-[#71869A]">
        <span>{MIN_KM} km</span>
        <span>{MAX_KM} km</span>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-[#34516B]">
          Sharing seats
        </span>
        {Array.from({ length: MAX_SHARING_SEATS }, (_, index) => index + 1).map(
          (count) => (
            <button
              key={count}
              type="button"
              aria-pressed={seats === count}
              onClick={() => setSeats(count)}
              className={cn(
                "min-h-10 rounded-full border px-4 text-sm font-semibold transition-colors",
                seats === count
                  ? "border-[#00A84F] bg-[#00A84F] text-white"
                  : "border-[#DCE7F0] text-[#34516B] hover:border-[#00A84F]",
              )}
            >
              {count} {count === 1 ? "seat" : "seats"}
            </button>
          ),
        )}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border-2 border-[#00A84F] bg-[#E7F8EE] p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-[#047857]">
            <Users className="size-4" aria-hidden />
            Sharing · {seats} {seats === 1 ? "seat" : "seats"}
          </p>
          <p className="mt-1 text-3xl font-extrabold text-[#042D58] tabular-nums">
            {rupees(sharing)}
          </p>
          <p className="mt-1 text-xs text-[#34516B]">
            Others going your way may join.
          </p>
        </div>
        <div className="rounded-2xl border-2 border-[#063F78] bg-[#E7F5FD] p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-[#063F78]">
            <Lock className="size-4" aria-hidden />
            Private · whole e-rickshaw
          </p>
          <p className="mt-1 text-3xl font-extrabold text-[#042D58] tabular-nums">
            {rupees(whole)}
          </p>
          <p className="mt-1 text-xs text-[#34516B]">
            Only you, up to {VEHICLE_SEATS} people.
          </p>
        </div>
      </div>
      <p className="mt-4 text-xs leading-5 text-[#71869A]">
        Estimate for a straight trip of this length. The app prices your exact
        road route before you confirm, and that fare does not change during the
        ride. Pay in cash at the drop.
      </p>
    </div>
  );
}
