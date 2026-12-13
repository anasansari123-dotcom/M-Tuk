import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Phone, Route, ShieldCheck } from "lucide-react";
import { EmptyState, PageHeader, Section } from "@/components/admin/blocks";
import { Notice } from "@/components/admin/notice";
import { SosActions } from "@/components/admin/sos-actions";
import { listSosAlerts } from "@/lib/data";
import { formatDateTime, shortId, timeAgo } from "@/lib/format";
import type { SosAlert } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "SOS alerts" };

function mapsLink(lat: number, lng: number) {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

const statusStyle: Record<SosAlert["status"], { label: string; className: string }> = {
  open: { label: "Waiting", className: "bg-destructive text-white" },
  acknowledged: { label: "Being handled", className: "bg-amber-500 text-black" },
  resolved: { label: "Resolved", className: "bg-muted text-muted-foreground" },
};

function AlertCard({ alert }: { alert: SosAlert }) {
  const style = statusStyle[alert.status];
  return (
    <li
      className={cn(
        "grid gap-3 rounded-lg border bg-card p-4",
        alert.status === "open" && "border-destructive ring-2 ring-destructive/30",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-base font-semibold">
            {alert.name || "Unknown user"}{" "}
            <span className="font-normal text-muted-foreground">· {alert.role === "driver" ? "Captain" : "Passenger"}</span>
          </p>
          <p className="text-sm text-muted-foreground">
            {formatDateTime(alert.created_at)} ({timeAgo(alert.created_at)})
            {alert.updated_at !== alert.created_at ? ` · location updated ${timeAgo(alert.updated_at)}` : ""}
          </p>
        </div>
        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", style.className)}>{style.label}</span>
      </div>

      <div className="flex flex-wrap gap-2 text-sm">
        {alert.phone ? (
          <a
            href={`tel:${alert.phone.replace(/[^\d+]/g, "")}`}
            className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-medium hover:bg-muted"
          >
            <Phone className="size-4" aria-hidden />
            Call {alert.phone}
          </a>
        ) : null}
        {alert.lat !== null && alert.lng !== null ? (
          <a
            href={mapsLink(alert.lat, alert.lng)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-medium hover:bg-muted"
          >
            <MapPin className="size-4" aria-hidden />
            Open location ({alert.lat.toFixed(5)}, {alert.lng.toFixed(5)})
          </a>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-md border border-dashed px-2.5 py-1.5 text-muted-foreground">
            <MapPin className="size-4" aria-hidden />
            Location not shared
          </span>
        )}
        {alert.ride_id ? (
          <Link
            href={`/rides/${alert.ride_id}`}
            className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-medium hover:bg-muted"
          >
            <Route className="size-4" aria-hidden />
            Ride {shortId(alert.ride_id)} (driver, vehicle, route)
          </Link>
        ) : null}
      </div>

      {alert.note ? <p className="rounded-md bg-muted px-3 py-2 text-sm">Note: {alert.note}</p> : null}
      {alert.status === "resolved" ? (
        <p className="text-xs text-muted-foreground">Resolved {formatDateTime(alert.resolved_at)}</p>
      ) : (
        <SosActions alertId={alert.id} status={alert.status} />
      )}
    </li>
  );
}

export default async function SosPage() {
  const result = await listSosAlerts();
  const { active, resolved } = result.data;

  return (
    <>
      <PageHeader
        title="SOS alerts"
        description="Raised from the SOS button in the passenger and captain apps during a ride. New alerts appear here instantly with an alarm."
      />
      {result.error ? (
        <Notice tone="error" className="mb-6" title="Could not load SOS alerts">
          {result.error} If this is a new setup, run supabase/sos-and-live-tracking.sql in the Supabase SQL editor.
        </Notice>
      ) : null}
      <Notice tone="info" className="mb-6" title="What to do">
        Call the person first. If they do not answer or are in danger, call Police (112) and share the location link. Press
        &ldquo;We are on it&rdquo; to stop the alarm for every admin, then &ldquo;Mark resolved&rdquo; with a short note.
      </Notice>

      <Section title={`Active (${active.length})`}>
        {active.length === 0 ? (
          <EmptyState title="No active SOS" body="Everything is calm right now." icon={ShieldCheck} />
        ) : (
          <ul className="grid gap-3">
            {active.map((alert) => (
              <AlertCard key={alert.id} alert={alert} />
            ))}
          </ul>
        )}
      </Section>

      {resolved.length > 0 ? (
        <Section title="Recently resolved" className="mt-8">
          <ul className="grid gap-3">
            {resolved.map((alert) => (
              <AlertCard key={alert.id} alert={alert} />
            ))}
          </ul>
        </Section>
      ) : null}
    </>
  );
}
