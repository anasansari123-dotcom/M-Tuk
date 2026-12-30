"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  BadgeIndianRupee,
  ChevronRight,
  CircleHelp,
  Download,
  FileText,
  History,
  Info,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  MessageCircle,
  Navigation,
  Pencil,
  Phone,
  Share2,
  ShieldCheck,
  Trash2,
  Truck,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { normalizePhone, RiderAuth, type Rider } from "@/components/book/rider-auth";
import { useRider } from "@/components/book/use-rider";
import { rupees } from "@/lib/fares";
import { api, errorText, type RiderRide } from "@/lib/rider-api";
import { brand, company } from "@/lib/site";
import { getBrowserClient } from "@/lib/supabase/browser";
import { cn } from "@/lib/utils";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

// "Install app" when the browser offers it (Android Chrome), so the site opens like an app.
function useInstallPrompt() {
  const [event, setEvent] = useState<InstallEvent | null>(null);
  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);
  return event;
}

const tones = {
  navy: "bg-[#E7F5FD] text-[#063F78]",
  green: "bg-[#E7F8EE] text-[#00A84F]",
  gold: "bg-[#FFF4D9] text-[#8A5A00]",
  red: "bg-red-50 text-red-600",
};

type Item = { href: string; label: string; detail?: string; icon: typeof Info; tone?: keyof typeof tones; external?: boolean };

const groups: { title: string; items: Item[] }[] = [
  {
    title: "Rides",
    items: [
      { href: "/book", label: "Book a ride", detail: "Sharing or Private", icon: Navigation, tone: "green" },
      { href: "/my-rides", label: "My rides", detail: "Trips and receipts", icon: History },
      { href: "/#fares", label: "Fares & calculator", icon: BadgeIndianRupee, tone: "gold" },
      { href: "/#safety", label: "Safety", detail: "OTP, live tracking, verified drivers", icon: ShieldCheck, tone: "green" },
    ],
  },
  {
    title: "Help & support",
    items: [
      { href: `tel:${brand.phoneIntl}`, label: "Call support", detail: `+91 ${brand.phone}`, icon: Phone, tone: "green", external: true },
      { href: brand.whatsapp, label: "Chat on WhatsApp", icon: MessageCircle, tone: "green", external: true },
      { href: `mailto:${brand.email}`, label: "Email us", detail: brand.email, icon: Mail, external: true },
      { href: "/#faq", label: "FAQ", icon: CircleHelp },
    ],
  },
  {
    title: "More",
    items: [
      { href: "/partner", label: "Drive with MTUK", detail: "Earn money with your e-rickshaw", icon: Truck, tone: "gold" },
      { href: "/about", label: "About us", icon: Info },
      { href: "/team", label: "Our team", icon: Users },
      { href: "/login", label: "Admin desk", icon: KeyRound },
    ],
  },
  {
    title: "Legal",
    items: [
      { href: "/terms", label: "Terms & Conditions", icon: FileText },
      { href: "/privacy", label: "Privacy Policy", icon: ShieldCheck },
      { href: "/privacy#delete-account", label: "Delete my account", icon: Trash2, tone: "red" },
    ],
  },
];

function Row({ item }: { item: Item }) {
  const body = (
    <>
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", tones[item.tone ?? "navy"])}>
        <item.icon className="size-[18px]" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn("block truncate font-semibold", item.tone === "red" ? "text-red-600" : "text-[#042D58]")}>{item.label}</span>
        {item.detail ? <span className="block truncate text-xs text-[#71869A]">{item.detail}</span> : null}
      </span>
      <ChevronRight className="size-4 shrink-0 text-[#9AABBC]" aria-hidden />
    </>
  );
  const className = "flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[#F8FAFC] active:bg-[#F4F8FC]";
  return item.external ? (
    <a href={item.href} target={item.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={className}>
      {body}
    </a>
  ) : (
    <Link href={item.href} className={className}>
      {body}
    </Link>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 px-1 text-xs font-semibold tracking-[0.15em] text-[#71869A] uppercase">{title}</h2>
      <div className="divide-y divide-[#EEF3F8] overflow-hidden rounded-3xl border border-[#DCE7F0] bg-white shadow-[0_12px_40px_rgba(6,63,120,0.06)]">
        {children}
      </div>
    </section>
  );
}

// Rides, money spent and distance, from the passenger's own ride list.
function useRiderStats(riderId: string) {
  const [stats, setStats] = useState<{ rides: number; spent: number; km: number } | null>(null);
  useEffect(() => {
    if (!riderId) return;
    let cancelled = false;
    api<{ rides: RiderRide[] }>("/rides/mine")
      .then(({ rides }) => {
        const done = rides.filter((ride) => ride.status === "completed");
        if (!cancelled) {
          setStats({
            rides: done.length,
            spent: done.reduce((sum, ride) => sum + (Number(ride.fare) || 0), 0),
            km: done.reduce((sum, ride) => sum + (Number(ride.distanceKm) || 0), 0),
          });
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [riderId]);
  return stats;
}

function ProfileCard({ rider, onEdit }: { rider: Rider; onEdit: () => void }) {
  const stats = useRiderStats(rider.id);
  const initials = rider.name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const tiles = [
    { label: "Rides", value: stats ? String(stats.rides) : "–" },
    { label: "Spent", value: stats ? rupees(stats.spent) : "–" },
    { label: "Travelled", value: stats ? `${Math.round(stats.km)} km` : "–" },
  ];

  return (
    <div className="relative overflow-hidden rounded-[28px] bg-linear-to-br from-[#063F78] to-[#042D58] p-5 text-white shadow-[0_20px_50px_rgba(4,45,88,0.3)]">
      <div className="absolute -top-16 -right-14 size-44 rounded-full bg-[#00A84F]/30" aria-hidden />
      <div className="absolute -bottom-12 -left-10 size-32 rounded-full bg-[#FFAA00]/15" aria-hidden />
      <div className="relative flex items-center gap-4">
        <span className="grid size-[72px] shrink-0 place-items-center rounded-full border-[3px] border-white/90 bg-[#00A84F] text-2xl font-extrabold">
          {initials || <UserRound className="size-8" aria-hidden />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xl font-extrabold">{rider.name}</p>
          <span className="mt-1.5 inline-flex rounded-full bg-[#E7F8EE] px-2.5 py-0.5 text-[11px] font-bold text-[#047857]">Passenger</span>
        </div>
        <button
          type="button"
          onClick={onEdit}
          aria-label="Edit profile"
          className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/15 transition hover:bg-white/25"
        >
          <Pencil className="size-[18px]" aria-hidden />
        </button>
      </div>
      <div className="relative mt-4 space-y-0.5 text-sm text-white/80">
        <p className="truncate">+91 {rider.phone}</p>
        <p className="truncate">{rider.email}</p>
      </div>
      <div className="relative mt-4 grid grid-cols-3 rounded-2xl border border-white/15 bg-white/10 py-3">
        {tiles.map((tile, index) => (
          <div key={tile.label} className={cn("px-2 text-center", index > 0 && "border-l border-white/15")}>
            <p className="truncate text-lg font-extrabold tabular-nums">{tile.value}</p>
            <p className="text-[11px] text-white/70">{tile.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function EditProfile({ rider, onClose, onSaved }: { rider: Rider; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(rider.name);
  const [phone, setPhone] = useState(rider.phone);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const cleanName = name.trim().replace(/\s+/g, " ");
    const cleanPhone = normalizePhone(phone);
    if (cleanName.length < 2) return setError("Enter your full name.");
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) return setError("Enter a valid 10-digit mobile number.");
    setBusy(true);
    setError("");
    try {
      const { error: updateError } = await getBrowserClient().auth.updateUser({ data: { name: cleanName, phone: cleanPhone } });
      if (updateError) throw new Error("Could not save your profile. Please try again.");
      await api("/passengers/me", { method: "PUT", body: { name: cleanName, phone: cleanPhone, email: rider.email } }).catch(() => undefined);
      onSaved();
      onClose();
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-4 rounded-3xl border border-[#DCE7F0] bg-white p-5 shadow-[0_12px_40px_rgba(6,63,120,0.06)]" noValidate>
      <div>
        <h2 className="text-lg font-extrabold text-[#042D58]">Edit profile</h2>
        <p className="text-sm text-[#71869A]">Drivers see your name and call this number at the pickup.</p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="edit-name">Full name</Label>
        <Input id="edit-name" value={name} maxLength={60} autoComplete="name" onChange={(e) => setName(e.target.value)} className="h-11" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="edit-phone">Mobile number</Label>
        <Input id="edit-phone" value={phone} maxLength={14} inputMode="numeric" autoComplete="tel" onChange={(e) => setPhone(e.target.value)} className="h-11" />
      </div>
      {error ? <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p> : null}
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-[#00A84F] font-semibold text-white disabled:opacity-60">
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
          Save changes
        </button>
        <button type="button" onClick={onClose} className="h-11 flex-1 rounded-2xl border border-[#DCE7F0] font-semibold text-[#34516B]">
          Cancel
        </button>
      </div>
    </form>
  );
}

export function AccountMenu() {
  const { session, refresh, signOut } = useRider();
  const install = useInstallPrompt();
  const [showAuth, setShowAuth] = useState(false);
  const [editing, setEditing] = useState(false);

  async function share() {
    const data = { title: brand.name, text: "Book an e-rickshaw in your nagar with MTUK Nagar Ride", url: window.location.origin };
    try {
      if (navigator.share) await navigator.share(data);
      else await navigator.clipboard.writeText(data.url);
    } catch {
      // The rider closed the share sheet.
    }
  }

  return (
    <div className="space-y-5">
      {session.state === "loading" ? (
        <div className="h-52 animate-pulse rounded-[28px] bg-[#DCE7F0]" aria-label="Loading" />
      ) : session.state === "ready" ? (
        <>
          <ProfileCard rider={session.rider} onEdit={() => setEditing(true)} />
          {editing ? <EditProfile rider={session.rider} onClose={() => setEditing(false)} onSaved={() => void refresh()} /> : null}
          <div className="grid grid-cols-3 gap-3">
            {[
              { href: "/book", label: "Book", icon: Navigation, tone: "green" as const },
              { href: "/my-rides", label: "Rides", icon: History, tone: "navy" as const },
              { href: `tel:${brand.phoneIntl}`, label: "Help", icon: Phone, tone: "gold" as const },
            ].map((tile) => {
              const tileClass =
                "flex flex-col items-center gap-2 rounded-3xl border border-[#DCE7F0] bg-white py-4 text-sm font-semibold text-[#042D58] shadow-[0_12px_40px_rgba(6,63,120,0.06)] active:scale-[0.98]";
              const inner = (
                <>
                  <span className={cn("grid size-11 place-items-center rounded-2xl", tones[tile.tone])}>
                    <tile.icon className="size-5" aria-hidden />
                  </span>
                  {tile.label}
                </>
              );
              return tile.href.startsWith("tel:") ? (
                <a key={tile.label} href={tile.href} className={tileClass}>
                  {inner}
                </a>
              ) : (
                <Link key={tile.label} href={tile.href} className={tileClass}>
                  {inner}
                </Link>
              );
            })}
          </div>
          <div className="flex items-center gap-3 rounded-3xl border border-[#DCE7F0] bg-white p-4">
            <span className={cn("grid size-10 place-items-center rounded-xl", tones.green)}>
              <Wallet className="size-[18px]" aria-hidden />
            </span>
            <div>
              <p className="font-semibold text-[#042D58]">Payment: Cash</p>
              <p className="text-xs text-[#71869A]">Pay the driver at the drop. The fare is fixed at booking.</p>
            </div>
          </div>
        </>
      ) : session.state === "driver" ? (
        <div className="rounded-3xl bg-white p-5 text-sm text-[#34516B]">
          Signed in with an MTUK Captain account. Use the Captain app for driving.
        </div>
      ) : showAuth || session.state === "incomplete" ? (
        <RiderAuth pendingUser={session.state === "incomplete" ? session.user : null} onDone={() => void refresh()} />
      ) : (
        <div className="relative overflow-hidden rounded-[28px] bg-linear-to-br from-[#063F78] to-[#042D58] p-6 text-white">
          <div className="absolute -top-16 -right-14 size-44 rounded-full bg-[#00A84F]/30" aria-hidden />
          <div className="relative flex items-center gap-4">
            <span className="grid size-14 place-items-center rounded-2xl bg-white/15">
              <UserRound className="size-7" aria-hidden />
            </span>
            <div>
              <p className="text-lg font-extrabold">Welcome to {brand.short}</p>
              <p className="text-sm text-white/75">Sign in to book, track and see your rides.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowAuth(true)}
            className="relative mt-5 h-12 w-full rounded-2xl bg-[#00A84F] font-semibold text-white shadow-[0_12px_30px_rgba(0,168,79,0.35)] active:scale-[0.99]"
          >
            Sign in or create account
          </button>
        </div>
      )}

      {install ? (
        <button
          type="button"
          onClick={() => void install.prompt()}
          className="flex w-full items-center gap-3 rounded-3xl border-2 border-dashed border-[#00A84F]/40 bg-[#F3FCF6] p-4 text-left"
        >
          <span className="grid size-10 place-items-center rounded-xl bg-[#00A84F] text-white">
            <Download className="size-5" aria-hidden />
          </span>
          <span>
            <span className="block font-bold text-[#042D58]">Add MTUK to your home screen</span>
            <span className="block text-xs text-[#71869A]">Opens like an app. No download from the store.</span>
          </span>
        </button>
      ) : null}

      {groups.map((group) => (
        <Group key={group.title} title={group.title}>
          {group.items.map((item) => (
            <Row key={item.label} item={item} />
          ))}
          {group.title === "More" ? (
            <button type="button" onClick={() => void share()} className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[#F8FAFC]">
              <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", tones.navy)}>
                <Share2 className="size-[18px]" aria-hidden />
              </span>
              <span className="flex-1 font-semibold text-[#042D58]">Share MTUK with friends</span>
              <ChevronRight className="size-4 text-[#9AABBC]" aria-hidden />
            </button>
          ) : null}
        </Group>
      ))}

      {session.state === "ready" || session.state === "driver" ? (
        <button
          type="button"
          onClick={() => void signOut()}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-red-200 bg-white font-semibold text-red-600 active:scale-[0.99]"
        >
          <LogOut className="size-4" aria-hidden />
          Sign out
        </button>
      ) : null}

      <p className="pb-2 text-center text-xs text-[#9AABBC]">
        {brand.name} · {company}
        <br />
        {brand.hours}
      </p>
    </div>
  );
}
