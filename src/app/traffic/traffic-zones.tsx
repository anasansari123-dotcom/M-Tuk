"use client";

import { useEffect, useRef, useState } from "react";
import { AdvancedMarker, AdvancedMarkerAnchorPoint, useMap } from "@vis.gl/react-google-maps";
import { Ban, Eye, Loader2, MousePointerClick, Pencil, Plus, Trash2, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { type Crowd, isZoneActive, type Point, type TrafficZone, type ZoneKind, zoneHoursLabel } from "./traffic-insights";

const ZONE_STYLE = {
  no_entry: { stroke: "#DC2626", fill: "#DC2626" },
  watch: { stroke: "#079BE5", fill: "#079BE5" },
  inactive: { stroke: "#94A3B8", fill: "#94A3B8" },
};

// A zone drawn on the map as a circle. Red = no-entry now, blue = watch, grey = outside its hours.
export function ZoneCircle({
  zone,
  now,
  selected,
  onClick,
}: {
  zone: Pick<TrafficZone, "lat" | "lng" | "radius_m" | "kind" | "active_from" | "active_to">;
  now: number;
  selected?: boolean;
  onClick?: () => void;
}) {
  const map = useMap();
  const clickRef = useRef(onClick);
  useEffect(() => {
    clickRef.current = onClick;
  });
  const active = isZoneActive(zone, now);
  const style = !active ? ZONE_STYLE.inactive : ZONE_STYLE[zone.kind];

  useEffect(() => {
    if (!map || typeof google === "undefined") return;
    const circle = new google.maps.Circle({
      map,
      center: { lat: zone.lat, lng: zone.lng },
      radius: zone.radius_m,
      strokeColor: style.stroke,
      strokeOpacity: 0.9,
      strokeWeight: selected ? 3 : 2,
      fillColor: style.fill,
      fillOpacity: selected ? 0.22 : 0.12,
      clickable: Boolean(clickRef.current),
      zIndex: 1,
    });
    const listener = circle.addListener("click", () => clickRef.current?.());
    return () => {
      listener.remove();
      circle.setMap(null);
    };
  }, [map, zone.lat, zone.lng, zone.radius_m, style.stroke, style.fill, selected]);

  return null;
}

export function ZoneLabel({ zone, now }: { zone: TrafficZone; now: number }) {
  const active = isZoneActive(zone, now);
  return (
    <AdvancedMarker position={{ lat: zone.lat, lng: zone.lng }} anchorPoint={AdvancedMarkerAnchorPoint.CENTER} zIndex={5}>
      <span
        className={cn(
          "pointer-events-none inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-white shadow",
          !active ? "bg-slate-500" : zone.kind === "no_entry" ? "bg-red-600" : "bg-[#079BE5]",
        )}
      >
        {zone.kind === "no_entry" ? <Ban className="size-3" aria-hidden /> : <Eye className="size-3" aria-hidden />}
        {zone.name}
      </span>
    </AdvancedMarker>
  );
}

export function CrowdMarker({ crowd, onClick }: { crowd: Crowd; onClick: () => void }) {
  return (
    <AdvancedMarker
      position={crowd.point}
      anchorPoint={AdvancedMarkerAnchorPoint.CENTER}
      zIndex={600}
      onClick={onClick}
      title={`${crowd.count} e-rickshaws together`}
    >
      <span className="relative grid size-12 place-items-center">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-orange-500/30" aria-hidden />
        <span className="relative grid size-9 place-items-center rounded-full border-2 border-white bg-orange-500 text-sm font-extrabold text-white shadow-lg">
          {crowd.count}
        </span>
      </span>
    </AdvancedMarker>
  );
}

export type ZoneDraft = {
  id: string | null;
  name: string;
  kind: ZoneKind;
  center: Point | null;
  radius_m: number;
  allDay: boolean;
  from: string;
  to: string;
  note: string;
};

export function emptyDraft(): ZoneDraft {
  return { id: null, name: "", kind: "no_entry", center: null, radius_m: 200, allDay: true, from: "08:00", to: "20:00", note: "" };
}

export function draftFromZone(zone: TrafficZone): ZoneDraft {
  return {
    id: zone.id,
    name: zone.name,
    kind: zone.kind,
    center: { lat: zone.lat, lng: zone.lng },
    radius_m: zone.radius_m,
    allDay: !zone.active_from || !zone.active_to,
    from: zone.active_from?.slice(0, 5) ?? "08:00",
    to: zone.active_to?.slice(0, 5) ?? "20:00",
    note: zone.note,
  };
}

export function ZoneEditor({
  draft,
  onChange,
  onSave,
  onCancel,
  saving,
  error,
}: {
  draft: ZoneDraft;
  onChange: (draft: ZoneDraft) => void;
  onSave: () => void;
  onCancel: () => void;
  saving: boolean;
  error: string | null;
}) {
  const set = <K extends keyof ZoneDraft>(key: K, value: ZoneDraft[K]) => onChange({ ...draft, [key]: value });
  return (
    <div className="space-y-3 p-3">
      <p className="text-sm font-semibold">{draft.id ? "Edit zone" : "New zone"}</p>
      <p
        className={cn(
          "flex items-start gap-2 rounded-lg px-3 py-2 text-xs",
          draft.center ? "bg-muted text-muted-foreground" : "bg-amber-50 text-amber-900",
        )}
      >
        <MousePointerClick className="mt-0.5 size-4 shrink-0" aria-hidden />
        {draft.center
          ? "Click the map again to move the centre."
          : "Click on the map where the zone should be (e.g. the main market or a busy chowk)."}
      </p>
      <label className="block text-xs font-medium">
        Name
        <input
          value={draft.name}
          onChange={(event) => set("name", event.target.value)}
          placeholder="e.g. Shiv Chowk main market"
          maxLength={80}
          className="mt-1 h-9 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-[#00A84F]/40"
        />
      </label>
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Zone type">
        {(
          [
            { value: "no_entry", label: "No entry", hint: "Alert if an e-rickshaw is inside", icon: Ban },
            { value: "watch", label: "Watch", hint: "Only count e-rickshaws", icon: Eye },
          ] as const
        ).map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={draft.kind === option.value}
            onClick={() => set("kind", option.value)}
            className={cn(
              "rounded-lg border p-2 text-left text-xs",
              draft.kind === option.value ? "border-[#00A84F] bg-[#00A84F]/5" : "hover:bg-muted",
            )}
          >
            <span className="flex items-center gap-1 font-semibold">
              <option.icon className="size-3.5" aria-hidden /> {option.label}
            </span>
            <span className="text-muted-foreground">{option.hint}</span>
          </button>
        ))}
      </div>
      <label className="block text-xs font-medium">
        Radius: {draft.radius_m} m
        <input
          type="range"
          min={50}
          max={2000}
          step={50}
          value={draft.radius_m}
          onChange={(event) => set("radius_m", Number(event.target.value))}
          className="mt-1 w-full accent-[#00A84F]"
        />
      </label>
      <label className="flex items-center gap-2 text-xs font-medium">
        <input type="checkbox" checked={draft.allDay} onChange={(event) => set("allDay", event.target.checked)} />
        Active all day
      </label>
      {!draft.allDay ? (
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs font-medium">
            From
            <input
              type="time"
              value={draft.from}
              onChange={(event) => set("from", event.target.value)}
              className="mt-1 h-9 w-full rounded-lg border bg-background px-2 text-sm"
            />
          </label>
          <label className="text-xs font-medium">
            To
            <input
              type="time"
              value={draft.to}
              onChange={(event) => set("to", event.target.value)}
              className="mt-1 h-9 w-full rounded-lg border bg-background px-2 text-sm"
            />
          </label>
          <p className="col-span-2 text-[11px] text-muted-foreground">India time. A later From than To means overnight.</p>
        </div>
      ) : null}
      <label className="block text-xs font-medium">
        Note (optional)
        <input
          value={draft.note}
          onChange={(event) => set("note", event.target.value)}
          placeholder="e.g. No e-rickshaws on the main road during market hours"
          maxLength={300}
          className="mt-1 h-9 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-[#00A84F]/40"
        />
      </label>
      {error ? <p role="alert" className="text-xs text-destructive">{error}</p> : null}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onSave}
          disabled={saving || !draft.center || draft.name.trim().length < 2}
          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#00A84F] text-sm font-semibold text-white hover:bg-[#059669] disabled:opacity-50"
        >
          {saving ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null} Save zone
        </button>
        <button type="button" onClick={onCancel} className="h-9 rounded-lg border px-3 text-sm font-medium hover:bg-muted">
          Cancel
        </button>
      </div>
    </div>
  );
}

export function ZoneList({
  zones,
  now,
  insideCount,
  onAdd,
  onEdit,
  onDelete,
  onFocus,
  available,
}: {
  zones: TrafficZone[];
  now: number;
  insideCount: (zone: TrafficZone) => number;
  onAdd: () => void;
  onEdit: (zone: TrafficZone) => void;
  onDelete: (zone: TrafficZone) => Promise<void>;
  onFocus: (zone: TrafficZone) => void;
  available: boolean;
}) {
  const [deleting, setDeleting] = useState<string | null>(null);
  if (!available) {
    return (
      <p className="px-4 py-8 text-center text-sm text-muted-foreground">
        Zones are not set up yet. Run supabase/traffic-v3.sql in Supabase.
      </p>
    );
  }
  return (
    <div>
      <div className="border-b p-3">
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#042D58] text-sm font-semibold text-white hover:bg-[#063F78]"
        >
          <Plus className="size-4" aria-hidden /> Add zone
        </button>
        <p className="mt-2 text-[11px] text-muted-foreground">
          No-entry zones raise an alert when an online e-rickshaw is inside during the zone&apos;s hours.
        </p>
      </div>
      {zones.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-muted-foreground">No zones yet. Add a market, main road or school area.</p>
      ) : (
        <ul className="max-h-[55dvh] divide-y overflow-y-auto">
          {zones.map((zone) => {
            const active = isZoneActive(zone, now);
            const inside = insideCount(zone);
            return (
              <li key={zone.id} className="flex items-center gap-2 px-3 py-2.5">
                <button type="button" onClick={() => onFocus(zone)} className="min-w-0 flex-1 text-left">
                  <span className="flex items-center gap-1.5">
                    {zone.kind === "no_entry" ? (
                      <Ban className={cn("size-3.5 shrink-0", active ? "text-red-600" : "text-slate-400")} aria-hidden />
                    ) : (
                      <Eye className="size-3.5 shrink-0 text-[#079BE5]" aria-hidden />
                    )}
                    <span className="truncate text-sm font-semibold">{zone.name}</span>
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {zone.kind === "no_entry" ? "No entry" : "Watch"} · {zone.radius_m} m · {zoneHoursLabel(zone)}
                    {active ? "" : " · not active now"}
                  </span>
                </button>
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold tabular-nums",
                    inside > 0 && zone.kind === "no_entry" && active ? "bg-red-100 text-red-700" : "bg-muted",
                  )}
                  title="Online e-rickshaws inside now"
                >
                  <Users className="size-3" aria-hidden /> {inside}
                </span>
                <button type="button" onClick={() => onEdit(zone)} className="rounded p-1.5 text-muted-foreground hover:bg-muted" aria-label={`Edit ${zone.name}`}>
                  <Pencil className="size-3.5" />
                </button>
                <button
                  type="button"
                  disabled={deleting === zone.id}
                  onClick={async () => {
                    if (!window.confirm(`Delete the zone "${zone.name}"?`)) return;
                    setDeleting(zone.id);
                    await onDelete(zone);
                    setDeleting(null);
                  }}
                  className="rounded p-1.5 text-muted-foreground hover:bg-red-50 hover:text-red-600"
                  aria-label={`Delete ${zone.name}`}
                >
                  {deleting === zone.id ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
