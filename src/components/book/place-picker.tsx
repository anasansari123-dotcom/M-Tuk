"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Crosshair, Loader2, MapPin, X } from "lucide-react";
import { api, errorText, newSearchSession, type Stop } from "@/lib/rider-api";
import { cn } from "@/lib/utils";

type Suggestion = { id: string; placeId: string; name: string; area: string };

export function PlacePicker({
  label,
  tone,
  value,
  near,
  allowGps,
  onChange,
}: {
  label: string;
  tone: "pickup" | "drop";
  value: Stop | null;
  near: { lat: number; lng: number } | null;
  allowGps?: boolean;
  onChange: (stop: Stop | null) => void;
}) {
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [error, setError] = useState("");
  const session = useRef(newSearchSession());
  const latest = useRef(0);

  // Debounced search through the backend (the Google key stays on the server).
  useEffect(() => {
    const text = query.trim();
    if (!open || text.length < 3) return;
    const ticket = ++latest.current;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const params = new URLSearchParams({ query: text, session: session.current });
        if (near) {
          params.set("lat", String(near.lat));
          params.set("lng", String(near.lng));
        }
        const result = await api<{ suggestions: Suggestion[] }>(`/maps/places?${params}`);
        if (ticket === latest.current) {
          setSuggestions(result.suggestions ?? []);
          setError("");
        }
      } catch (cause) {
        if (ticket === latest.current) setError(errorText(cause));
      } finally {
        if (ticket === latest.current) setSearching(false);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [query, open, near]);

  async function choose(item: Suggestion) {
    setResolving(true);
    setError("");
    try {
      const result = await api<{ place: { area: string; lat: number; lng: number } }>(
        `/maps/places/${encodeURIComponent(item.placeId)}?session=${session.current}`,
      );
      onChange({ name: item.name, area: item.area || result.place.area, lat: result.place.lat, lng: result.place.lng });
      setQuery("");
      setOpen(false);
      setSuggestions([]);
      session.current = newSearchSession();
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setResolving(false);
    }
  }

  function useGps() {
    if (!("geolocation" in navigator)) {
      setError("This browser cannot share your location. Search for the pickup instead.");
      return;
    }
    setResolving(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        try {
          const result = await api<{ place: { name: string; area: string } }>(`/maps/reverse?lat=${lat}&lng=${lng}`);
          onChange({ name: result.place.name, area: result.place.area, lat, lng });
        } catch {
          onChange({ name: "My current location", area: "", lat, lng });
        } finally {
          setResolving(false);
          setOpen(false);
        }
      },
      (failure) => {
        setResolving(false);
        setError(
          failure.code === failure.PERMISSION_DENIED
            ? "Location permission is off. Allow it in your browser, or search for the pickup."
            : "Could not get your location. Search for the pickup instead.",
        );
      },
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 30_000 },
    );
  }

  const shown = open && query.trim().length >= 3 ? suggestions : [];
  const dot = tone === "pickup" ? "bg-[#00A84F]" : "bg-[#042D58]";

  return (
    <div className="relative">
      <p className="mb-1.5 text-xs font-semibold tracking-wide text-[#71869A] uppercase">{label}</p>
      {value && !open ? (
        <div className="flex items-center gap-3 rounded-2xl border border-[#DCE7F0] bg-white px-3 py-2.5">
          <span className={cn("size-3 shrink-0 rounded-full", dot)} aria-hidden />
          <button type="button" onClick={() => setOpen(true)} className="min-w-0 flex-1 text-left">
            <span className="block truncate font-semibold text-[#042D58]">{value.name}</span>
            {value.area ? <span className="block truncate text-xs text-[#71869A]">{value.area}</span> : null}
          </button>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="grid size-8 place-items-center rounded-full text-[#71869A] hover:bg-[#F4F8FC]"
            aria-label={`Clear ${label.toLowerCase()}`}
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-2xl border border-[#DCE7F0] bg-white px-3 focus-within:border-[#00A84F]">
          <span className={cn("size-3 shrink-0 rounded-full", dot)} aria-hidden />
          <input
            role="combobox"
            aria-expanded={shown.length > 0}
            aria-controls={listId}
            aria-label={label}
            value={query}
            autoComplete="off"
            maxLength={100}
            placeholder={tone === "pickup" ? "Search pickup place" : "Where to?"}
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
            }}
            className="h-12 min-w-0 flex-1 bg-transparent text-[15px] text-[#042D58] outline-none placeholder:text-[#9AABBC]"
          />
          {searching || resolving ? <Loader2 className="size-4 animate-spin text-[#71869A]" aria-hidden /> : null}
          {value ? (
            <button type="button" onClick={() => setOpen(false)} className="text-xs font-semibold text-[#71869A]">
              Cancel
            </button>
          ) : null}
        </div>
      )}

      {allowGps && (!value || open) ? (
        <button
          type="button"
          onClick={useGps}
          disabled={resolving}
          className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#00A84F] disabled:opacity-60"
        >
          <Crosshair className="size-4" aria-hidden />
          Use my current location
        </button>
      ) : null}

      {shown.length > 0 ? (
        <ul id={listId} role="listbox" className="absolute inset-x-0 z-30 mt-1 overflow-hidden rounded-2xl border border-[#DCE7F0] bg-white shadow-xl">
          {shown.map((item) => (
            <li key={item.id} role="option" aria-selected={false}>
              <button
                type="button"
                onClick={() => void choose(item)}
                className="flex w-full items-start gap-3 px-3 py-2.5 text-left hover:bg-[#F4F8FC]"
              >
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#71869A]" aria-hidden />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-[#042D58]">{item.name}</span>
                  <span className="block truncate text-xs text-[#71869A]">{item.area}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {error ? <p className="mt-1.5 text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
