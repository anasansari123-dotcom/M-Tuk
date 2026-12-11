// Traffic control rules: turns the live e-rickshaw list into alerts an officer can act on.
// Pure functions, no React, so the rules are easy to read and change in one place.

export type Point = { lat: number; lng: number };

export type ZoneKind = "no_entry" | "watch";

export type TrafficZone = {
  id: string;
  name: string;
  kind: ZoneKind;
  lat: number;
  lng: number;
  radius_m: number;
  // "HH:MM:SS" in India time, or null for all day.
  active_from: string | null;
  active_to: string | null;
  note: string;
};

export type InsightDriver = {
  provider_id: string;
  name: string;
  vehicle_number: string;
  verification_status: string;
  lat: number | null;
  lng: number | null;
  speed: number | null;
  updated_at: string | null;
  is_live: boolean;
  license_expiry?: string | null;
};

export type AlertKind = "speed" | "unverified" | "licence_expired" | "licence_expiring" | "no_entry" | "gps_lost" | "crowding";

export type Severity = "high" | "medium" | "low";

export type TrafficAlert = {
  id: string;
  kind: AlertKind;
  severity: Severity;
  title: string;
  detail: string;
  providerId?: string;
  point?: Point;
};

// E-rickshaws (L3 category) are limited to 25 km/h in India.
export const SPEED_LIMIT_KMH = 25;
// Speed readings this far above the limit are treated as over speed (GPS noise margin).
const SPEED_MARGIN_KMH = 3;
// Online but no GPS fix for this long: the phone lost signal or the app was killed.
const GPS_LOST_MS = 3 * 60_000;
const LICENCE_WARN_DAYS = 30;
// This many online e-rickshaws within CROWD_RADIUS_M of each other is a crowding alert.
export const CROWD_MIN = 5;
const CROWD_RADIUS_M = 120;

export function metersBetween(a: Point, b: Point) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.sqrt(h));
}

// Minutes since midnight in India time.
function istMinutes(now: number) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(now));
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
  return hour * 60 + minute;
}

function timeMinutes(value: string) {
  const [hour, minute] = value.split(":").map(Number);
  return (hour || 0) * 60 + (minute || 0);
}

export function zoneHoursLabel(zone: Pick<TrafficZone, "active_from" | "active_to">) {
  if (!zone.active_from || !zone.active_to) return "All day";
  return `${zone.active_from.slice(0, 5)}–${zone.active_to.slice(0, 5)}`;
}

export function isZoneActive(zone: Pick<TrafficZone, "active_from" | "active_to">, now: number) {
  if (!zone.active_from || !zone.active_to) return true;
  const current = istMinutes(now);
  const from = timeMinutes(zone.active_from);
  const to = timeMinutes(zone.active_to);
  if (from === to) return true;
  return from < to ? current >= from && current < to : current >= from || current < to;
}

export function isInsideZone(point: Point, zone: TrafficZone) {
  return metersBetween(point, { lat: zone.lat, lng: zone.lng }) <= zone.radius_m;
}

function speedKmh(speed: number | null) {
  return speed === null || speed < 0 ? null : speed * 3.6;
}

function daysUntil(date: string, now: number) {
  return Math.floor((new Date(`${date}T23:59:59+05:30`).getTime() - now) / 86_400_000);
}

export type Crowd = { id: string; point: Point; count: number; vehicles: string[] };

// Groups online e-rickshaws standing close together (e.g. a crowd at a chowk).
export function findCrowds(drivers: InsightDriver[]): Crowd[] {
  const live = drivers.filter(
    (driver): driver is InsightDriver & Point => driver.is_live && driver.lat !== null && driver.lng !== null,
  );
  const used = new Set<string>();
  const crowds: Crowd[] = [];
  for (const seed of live) {
    if (used.has(seed.provider_id)) continue;
    const near = live.filter(
      (other) => !used.has(other.provider_id) && metersBetween(seed, other) <= CROWD_RADIUS_M,
    );
    if (near.length < CROWD_MIN) continue;
    near.forEach((driver) => used.add(driver.provider_id));
    const point = {
      lat: near.reduce((sum, driver) => sum + driver.lat, 0) / near.length,
      lng: near.reduce((sum, driver) => sum + driver.lng, 0) / near.length,
    };
    crowds.push({ id: `crowd-${seed.provider_id}`, point, count: near.length, vehicles: near.map((d) => d.vehicle_number) });
  }
  return crowds;
}

const severityRank: Record<Severity, number> = { high: 0, medium: 1, low: 2 };

export function buildAlerts(drivers: InsightDriver[], zones: TrafficZone[], now: number): TrafficAlert[] {
  const alerts: TrafficAlert[] = [];
  const activeNoEntry = zones.filter((zone) => zone.kind === "no_entry" && isZoneActive(zone, now));

  for (const driver of drivers) {
    if (!driver.is_live) continue;
    const vehicle = driver.vehicle_number || "No number";
    const point = driver.lat !== null && driver.lng !== null ? { lat: driver.lat, lng: driver.lng } : undefined;
    const base = { providerId: driver.provider_id, point };

    const kmh = speedKmh(driver.speed);
    if (kmh !== null && kmh > SPEED_LIMIT_KMH + SPEED_MARGIN_KMH) {
      alerts.push({
        ...base,
        id: `speed-${driver.provider_id}`,
        kind: "speed",
        severity: "high",
        title: `Over speed · ${Math.round(kmh)} km/h`,
        detail: `${vehicle} · ${driver.name} · limit ${SPEED_LIMIT_KMH} km/h`,
      });
    }
    if (driver.verification_status !== "approved") {
      alerts.push({
        ...base,
        id: `unverified-${driver.provider_id}`,
        kind: "unverified",
        severity: "high",
        title: "Unverified driver online",
        detail: `${vehicle} · ${driver.name} · status: ${driver.verification_status}`,
      });
    }
    if (driver.license_expiry) {
      const days = daysUntil(driver.license_expiry, now);
      if (days < 0) {
        alerts.push({
          ...base,
          id: `licence-${driver.provider_id}`,
          kind: "licence_expired",
          severity: "high",
          title: "Driving licence expired",
          detail: `${vehicle} · ${driver.name} · expired ${driver.license_expiry}`,
        });
      } else if (days <= LICENCE_WARN_DAYS) {
        alerts.push({
          ...base,
          id: `licence-${driver.provider_id}`,
          kind: "licence_expiring",
          severity: "low",
          title: `Licence expires in ${days} day${days === 1 ? "" : "s"}`,
          detail: `${vehicle} · ${driver.name}`,
        });
      }
    }
    if (point) {
      for (const zone of activeNoEntry) {
        if (!isInsideZone(point, zone)) continue;
        alerts.push({
          ...base,
          id: `zone-${zone.id}-${driver.provider_id}`,
          kind: "no_entry",
          severity: "high",
          title: `Inside no-entry zone · ${zone.name}`,
          detail: `${vehicle} · ${driver.name} · ${zoneHoursLabel(zone)}`,
        });
      }
    }
    if (driver.updated_at && now - new Date(driver.updated_at).getTime() > GPS_LOST_MS) {
      alerts.push({
        ...base,
        id: `gps-${driver.provider_id}`,
        kind: "gps_lost",
        severity: "low",
        title: "GPS signal lost",
        detail: `${vehicle} · ${driver.name} · online but no update for ${Math.round((now - new Date(driver.updated_at).getTime()) / 60_000)} min`,
      });
    }
  }

  for (const crowd of findCrowds(drivers)) {
    alerts.push({
      id: crowd.id,
      kind: "crowding",
      severity: "medium",
      title: `Crowding · ${crowd.count} e-rickshaws together`,
      detail: crowd.vehicles.slice(0, 4).join(", ") + (crowd.vehicles.length > 4 ? ` +${crowd.vehicles.length - 4}` : ""),
      point: crowd.point,
    });
  }

  return alerts.sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);
}

// Spreadsheet of the e-rickshaws currently listed (for a report or a challan register).
export function toCsv(rows: Record<string, string | number | null | undefined>[]) {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const cell = (value: string | number | null | undefined) => {
    const text = value === null || value === undefined ? "" : String(value);
    // Quote everything and neutralise spreadsheet formulas.
    const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  return [headers.map(cell).join(","), ...rows.map((row) => headers.map((header) => cell(row[header])).join(","))].join("\r\n");
}
