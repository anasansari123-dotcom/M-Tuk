"use client";

import { useEffect, useState } from "react";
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
  Phone,
  ShieldCheck,
  Trash2,
  Truck,
  UserRound,
  Users,
} from "lucide-react";
import { RiderAuth } from "@/components/book/rider-auth";
import { useRider } from "@/components/book/use-rider";
import { brand, company } from "@/lib/site";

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

type Item = { href: string; label: string; icon: typeof Info; external?: boolean };

const groups: { title: string; items: Item[] }[] = [
  {
    title: "Rides",
    items: [
      { href: "/book", label: "Book a ride", icon: Navigation },
      { href: "/my-rides", label: "My rides", icon: History },
      { href: "/#fares", label: "Fares & calculator", icon: BadgeIndianRupee },
      { href: "/#safety", label: "Safety", icon: ShieldCheck },
    ],
  },
  {
    title: "Help",
    items: [
      { href: `tel:${brand.phoneIntl}`, label: `Call +91 ${brand.phone}`, icon: Phone, external: true },
      { href: brand.whatsapp, label: "Chat on WhatsApp", icon: MessageCircle, external: true },
      { href: `mailto:${brand.email}`, label: brand.email, icon: Mail, external: true },
      { href: "/#faq", label: "FAQ", icon: CircleHelp },
      { href: "/contact", label: "Contact us", icon: Info },
    ],
  },
  {
    title: "MTUK",
    items: [
      { href: "/partner", label: "Become a driver partner", icon: Truck },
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
      { href: "/privacy#delete-account", label: "Delete my account", icon: Trash2 },
    ],
  },
];

function Row({ item }: { item: Item }) {
  const body = (
    <>
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#F4F8FC] text-[#063F78]">
        <item.icon className="size-[18px]" aria-hidden />
      </span>
      <span className="min-w-0 flex-1 truncate font-medium text-[#042D58]">{item.label}</span>
      <ChevronRight className="size-4 shrink-0 text-[#9AABBC]" aria-hidden />
    </>
  );
  const className = "flex items-center gap-3 px-4 py-3 transition-colors active:bg-[#F4F8FC] hover:bg-[#F8FAFC]";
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

export function AccountMenu() {
  const { session, refresh, signOut } = useRider();
  const install = useInstallPrompt();
  const [showAuth, setShowAuth] = useState(false);

  return (
    <div className="space-y-5">
      {session.state === "loading" ? (
        <div className="grid h-24 place-items-center rounded-3xl bg-white">
          <Loader2 className="size-5 animate-spin text-[#71869A]" aria-label="Loading" />
        </div>
      ) : session.state === "ready" ? (
        <div className="flex items-center gap-4 rounded-3xl bg-[#042D58] p-5 text-white">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#00A84F] text-xl font-extrabold">
            {session.rider.name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-lg font-bold">{session.rider.name}</p>
            <p className="truncate text-sm text-white/75">+91 {session.rider.phone}</p>
            <p className="truncate text-sm text-white/75">{session.rider.email}</p>
          </div>
        </div>
      ) : session.state === "driver" ? (
        <div className="rounded-3xl bg-white p-5 text-sm text-[#34516B]">
          Signed in with an MTUK Captain account. Use the Captain app for driving.
        </div>
      ) : showAuth || session.state === "incomplete" ? (
        <RiderAuth pendingUser={session.state === "incomplete" ? session.user : null} onDone={() => void refresh()} />
      ) : (
        <div className="rounded-3xl bg-white p-5 shadow-[0_12px_40px_rgba(6,63,120,0.06)]">
          <div className="flex items-center gap-4">
            <span className="grid size-14 place-items-center rounded-2xl bg-[#F4F8FC] text-[#71869A]">
              <UserRound className="size-7" aria-hidden />
            </span>
            <div>
              <p className="font-bold text-[#042D58]">Welcome to {brand.short}</p>
              <p className="text-sm text-[#71869A]">Sign in to book and track rides.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowAuth(true)}
            className="mt-4 h-12 w-full rounded-2xl bg-[#00A84F] font-semibold text-white active:scale-[0.99]"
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
        <section key={group.title}>
          <h2 className="mb-2 px-1 text-xs font-semibold tracking-[0.15em] text-[#71869A] uppercase">{group.title}</h2>
          <div className="divide-y divide-[#EEF3F8] overflow-hidden rounded-3xl bg-white shadow-[0_12px_40px_rgba(6,63,120,0.06)]">
            {group.items.map((item) => (
              <Row key={item.label} item={item} />
            ))}
          </div>
        </section>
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
