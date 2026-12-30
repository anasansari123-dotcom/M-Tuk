"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { IndianRupee, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { Logo } from "@/components/site/logo";
import { signOutToWebsite } from "@/lib/actions";
import { nav } from "@/lib/site";
import { cn } from "@/lib/utils";

export function SiteHeader({ adminEmail }: { adminEmail: string | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const onPartner = pathname === "/partner";
  const signedIn = adminEmail !== null;
  // Come back to this same page after signing in.
  const loginHref = pathname && pathname !== "/" ? `/login?next=${encodeURIComponent(pathname)}` : "/login";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="mx-auto flex h-14 max-w-[76rem] items-center justify-between gap-3 px-5 sm:h-[4.5rem] sm:px-8">
        <Logo compact className="min-w-0" />
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-[15px] font-medium transition-colors",
                  active ? "bg-mist text-navy" : "text-slate-ink hover:text-navy",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          {signedIn ? (
            <>
              <Link
                href="/dashboard"
                title={adminEmail || "Administrator"}
                className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm font-semibold text-navy hover:bg-mist"
              >
                <LayoutDashboard className="size-4" aria-hidden />
                Dashboard
              </Link>
              <form action={signOutToWebsite}>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-slate-ink hover:text-navy"
                >
                  <LogOut className="size-4" aria-hidden />
                  Sign out
                </button>
              </form>
            </>
          ) : null}
          <Link
            href="/book"
            className="ml-2 inline-flex h-11 items-center rounded-xl bg-leaf-deep px-5 font-semibold text-white transition-colors hover:bg-[#00652f]"
          >
            Book a ride
          </Link>
        </div>
        <div className="flex items-center gap-1.5 lg:hidden">
          <Link
            href={onPartner ? "/partner#apply" : "/partner"}
            onClick={() => setOpen(false)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-marigold px-3.5 text-sm font-bold whitespace-nowrap text-navy transition-colors hover:bg-[#ffbd38] active:scale-[0.98]"
          >
            <IndianRupee className="size-4" aria-hidden />
            {onPartner ? "Apply now" : "Drive & earn"}
          </Link>
          <button
            type="button"
            className="-mr-2 hidden size-11 place-items-center rounded-xl text-navy hover:bg-mist md:grid"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((current) => !current)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open ? (
        <div className="max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-line bg-white px-4 py-4 lg:hidden">
          <nav className="grid gap-1">
            {nav
              .filter((item) => item.href !== "/partner")
              .map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-base font-medium text-navy hover:bg-mist"
              >
                {item.label}
              </Link>
            ))}
            {signedIn ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-3 text-base font-semibold text-navy hover:bg-mist"
                >
                  <LayoutDashboard className="size-5" aria-hidden />
                  Admin dashboard
                </Link>
                <form action={signOutToWebsite}>
                  <button
                    type="submit"
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-3 text-left text-base text-slate-ink hover:bg-mist"
                  >
                    <LogOut className="size-5" aria-hidden />
                    Sign out{adminEmail ? ` (${adminEmail})` : ""}
                  </button>
                </form>
              </>
            ) : (
              <Link href={loginHref} onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-base text-slate-ink">
                Admin sign in
              </Link>
            )}
            <Link
              href="/book"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex h-12 items-center justify-center rounded-2xl bg-leaf-deep text-sm font-semibold text-white"
            >
              Book a ride
            </Link>
            <Link
              href="/partner"
              onClick={() => setOpen(false)}
              className="inline-flex h-12 items-center justify-center rounded-2xl border border-line text-sm font-semibold text-navy"
            >
              Drive with MTUK, earn money
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
