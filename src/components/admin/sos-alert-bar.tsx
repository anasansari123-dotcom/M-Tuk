"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { BellRing, Siren, Volume2, VolumeX } from "lucide-react";
import { timeAgo } from "@/lib/format";
import { getBrowserClient } from "@/lib/supabase/browser";
import { sosColumns, type SosAlert } from "@/lib/types";

// Repeat the alarm while an SOS nobody has acknowledged is waiting.
const repeatMs = 15_000;
// Fallback when Realtime is off or the socket drops.
const pollMs = 20_000;

// Two-tone siren with the Web Audio API (no sound file needed). Browsers allow it once the
// admin has clicked anywhere on the page; before that it fails silently.
function playSiren() {
  try {
    const AudioCtx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const context = new AudioCtx();
    const gain = context.createGain();
    gain.gain.value = 0.18;
    gain.connect(context.destination);
    const oscillator = context.createOscillator();
    oscillator.type = "square";
    for (let step = 0; step < 6; step += 1) {
      oscillator.frequency.setValueAtTime(step % 2 === 0 ? 880 : 620, context.currentTime + step * 0.25);
    }
    oscillator.connect(gain);
    oscillator.start();
    oscillator.stop(context.currentTime + 1.5);
    oscillator.onended = () => void context.close();
  } catch {
    // No audio on this device.
  }
}

function roleLabel(role: SosAlert["role"]) {
  return role === "driver" ? "Captain" : "Passenger";
}

// Red bar on every admin page while an SOS is open, with sound, a desktop notification and a
// flashing tab title. It reads public.sos_alerts directly (admins only, by RLS) over Realtime.
export function SosAlertBar() {
  const pathname = usePathname();
  const [alerts, setAlerts] = useState<SosAlert[]>([]);
  const [muted, setMuted] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("unsupported");
  const [, setTick] = useState(0);
  const seen = useRef<Set<string> | null>(null);
  const mutedRef = useRef(muted);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const load = useCallback(async () => {
    const { data, error } = await getBrowserClient()
      .from("sos_alerts")
      .select(sosColumns)
      .neq("status", "resolved")
      .order("created_at", { ascending: false })
      .limit(20);
    if (error) return; // Table missing until the SQL is run, or offline: keep the last state.
    const rows = (data ?? []) as SosAlert[];
    const known = seen.current;
    const fresh = rows.filter((row) => row.status === "open" && !known?.has(row.id));
    seen.current = new Set(rows.map((row) => row.id));
    setAlerts(rows);
    if (fresh.length > 0) {
      if (!mutedRef.current) playSiren();
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        for (const row of fresh) {
          new Notification(`🚨 SOS: ${row.name || roleLabel(row.role)}`, {
            body: `${roleLabel(row.role)}${row.phone ? ` · ${row.phone}` : ""}. Open the SOS desk now.`,
            tag: `sos-${row.id}`,
            requireInteraction: true,
          });
        }
      }
    }
  }, []);

  useEffect(() => {
    if (typeof Notification !== "undefined") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading a browser-only API after hydration
      setPermission(Notification.permission);
    }
    void load();
    const supabase = getBrowserClient();
    const channel = supabase
      .channel("admin-sos-alerts")
      .on("postgres_changes", { event: "*", schema: "public", table: "sos_alerts" }, () => void load())
      .subscribe();
    const poll = setInterval(() => void load(), pollMs);
    const clock = setInterval(() => setTick((value) => value + 1), 30_000);
    return () => {
      clearInterval(poll);
      clearInterval(clock);
      void supabase.removeChannel(channel);
    };
  }, [load]);

  const open = alerts.filter((alert) => alert.status === "open");

  // Keep ringing until someone acknowledges.
  useEffect(() => {
    if (open.length === 0 || muted) return;
    const timer = setInterval(playSiren, repeatMs);
    return () => clearInterval(timer);
  }, [open.length, muted]);

  // Flash the tab title so a background tab is noticed.
  useEffect(() => {
    if (open.length === 0) return;
    const original = document.title;
    let on = false;
    const timer = setInterval(() => {
      on = !on;
      document.title = on ? `🚨 SOS (${open.length}) · MTUK` : original;
    }, 1000);
    return () => {
      clearInterval(timer);
      document.title = original;
    };
  }, [open.length]);

  if (alerts.length === 0) return null;
  const latest = open[0] ?? alerts[0];
  const onDesk = pathname === "/sos";

  return (
    <div
      role="alert"
      className={
        open.length > 0
          ? "sticky top-14 z-20 flex flex-wrap items-center gap-x-4 gap-y-2 bg-destructive px-4 py-2.5 text-sm text-white sm:px-6 print:hidden"
          : "sticky top-14 z-20 flex flex-wrap items-center gap-x-4 gap-y-2 bg-amber-500 px-4 py-2 text-sm text-black sm:px-6 print:hidden"
      }
    >
      <Siren className={open.length > 0 ? "size-5 shrink-0 animate-pulse" : "size-5 shrink-0"} aria-hidden />
      <p className="min-w-0 flex-1">
        <span className="font-semibold">
          {open.length > 0
            ? `${open.length} SOS ${open.length === 1 ? "alert" : "alerts"} waiting`
            : `${alerts.length} SOS ${alerts.length === 1 ? "alert" : "alerts"} being handled`}
        </span>
        {" · "}
        {latest.name || roleLabel(latest.role)} ({roleLabel(latest.role)}) · {timeAgo(latest.created_at)}
        {latest.phone ? (
          <>
            {" · "}
            <a href={`tel:${latest.phone.replace(/[^\d+]/g, "")}`} className="font-semibold underline underline-offset-2">
              {latest.phone}
            </a>
          </>
        ) : null}
      </p>
      <div className="flex items-center gap-2">
        {permission === "default" ? (
          <button
            type="button"
            onClick={() => void Notification.requestPermission().then(setPermission)}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-current/40 px-2.5 text-xs font-medium hover:bg-white/15"
          >
            <BellRing className="size-3.5" aria-hidden />
            Desktop alerts
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => setMuted((value) => !value)}
          aria-pressed={muted}
          className="inline-flex size-8 items-center justify-center rounded-md border border-current/40 hover:bg-white/15"
          title={muted ? "Turn the alarm sound on" : "Mute the alarm sound"}
        >
          {muted ? <VolumeX className="size-4" aria-hidden /> : <Volume2 className="size-4" aria-hidden />}
          <span className="sr-only">{muted ? "Unmute alarm" : "Mute alarm"}</span>
        </button>
        {onDesk ? null : (
          <Link
            href="/sos"
            className="inline-flex h-8 items-center rounded-md bg-white px-3 text-xs font-semibold text-destructive hover:bg-white/90"
          >
            Open SOS desk
          </Link>
        )}
      </div>
    </div>
  );
}
