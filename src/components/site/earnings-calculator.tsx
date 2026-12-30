"use client";

import { useId, useState } from "react";
import { IndianRupee } from "lucide-react";
import { privateFare, rupees, seatFare, VEHICLE_SEATS } from "@/lib/fares";

function Slider({
  label,
  value,
  min,
  max,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-slate-ink">
          {label}
        </label>
        <span className="text-lg font-extrabold text-navy tabular-nums">
          {value} {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-2 h-2 w-full cursor-pointer accent-leaf-deep"
      />
    </div>
  );
}

// Rough monthly fare estimate for a driver, using the same fare rules as the app.
export function EarningsCalculator() {
  const [trips, setTrips] = useState(15);
  const [km, setKm] = useState(4);
  const [riders, setRiders] = useState(3);
  const [privatePct, setPrivatePct] = useState(20);
  const [days, setDays] = useState(26);

  const privateTrips = Math.round((trips * privatePct) / 100);
  const sharingTrips = trips - privateTrips;
  const perDay = sharingTrips * riders * seatFare(km) + privateTrips * privateFare(km);
  const perMonth = perDay * days;

  return (
    <div className="rounded-3xl bg-white p-5 self-start sm:p-8">
      <div className="grid gap-5">
        <Slider label="Trips a day" value={trips} min={5} max={40} unit="trips" onChange={setTrips} />
        <Slider label="Average trip" value={km} min={1} max={12} unit="km" onChange={setKm} />
        <Slider
          label="Passengers on a Sharing trip"
          value={riders}
          min={1}
          max={VEHICLE_SEATS}
          unit={riders === 1 ? "seat" : "seats"}
          onChange={setRiders}
        />
        <Slider label="Private rides" value={privatePct} min={0} max={100} unit="%" onChange={setPrivatePct} />
        <Slider label="Days on the road" value={days} min={10} max={30} unit="days" onChange={setDays} />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-mist p-4">
          <p className="text-sm font-semibold text-slate-ink">Per day</p>
          <p className="mt-1 text-2xl font-extrabold text-navy tabular-nums" aria-live="polite">
            {rupees(perDay)}
          </p>
          <p className="mt-1 text-xs text-slate-ink">
            {sharingTrips} Sharing · {privateTrips} Private
          </p>
        </div>
        <div className="rounded-2xl bg-navy p-4 text-white">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-white/75">
            <IndianRupee className="size-4 text-[#FFAA00]" aria-hidden />
            Per month
          </p>
          <p className="mt-1 text-3xl font-extrabold tabular-nums" aria-live="polite">
            {rupees(perMonth)}
          </p>
          <p className="mt-1 text-xs text-white/70">{days} days on the road</p>
        </div>
      </div>
      <p className="mt-4 text-xs leading-5 text-slate-ink">
        An estimate of the fares you collect in cash, before charging and running costs. Real earnings depend on demand
        in your area and the hours you stay online.
      </p>
    </div>
  );
}
