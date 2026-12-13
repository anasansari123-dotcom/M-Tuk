"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { History, House, Navigation, Phone, UserRound } from "lucide-react";
import { brand } from "@/lib/site";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/", label: "Home", icon: House, match: (path: string) => path === "/" },
  { href: "/my-rides", label: "Rides", icon: History, match: (path: string) => path.startsWith("/my-rides") || path.startsWith("/ride/") },
  { href: "/account", label: "Account", icon: UserRound, match: (path: string) => path.startsWith("/account") },
];

// App-style bottom navigation, phones only. Book sits in the middle as the main action.
export function MobileTabBar() {
  const pathname = usePathname() ?? "/";
  const bookActive = pathname.startsWith("/book");

  const tab = (item: (typeof tabs)[number]) => {
    const active = item.match(pathname);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition-colors active:scale-95",
          active ? "text-[#00A84F]" : "text-[#71869A]",
        )}
      >
        <item.icon className={cn("size-[22px]", active ? "stroke-[2.4]" : "stroke-2")} aria-hidden />
        {item.label}
      </Link>
    );
  };

  return (
    <nav
      aria-label="App navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#DCE7F0] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden print:hidden"
    >
      <div className="mx-auto flex h-16 max-w-md items-stretch px-2">
        {tab(tabs[0])}
        {tab(tabs[1])}
        <Link
          href="/book"
          aria-current={bookActive ? "page" : undefined}
          className="flex flex-1 flex-col items-center justify-end gap-0.5 pb-2 text-[11px] font-bold text-[#00A84F] active:scale-95"
        >
          <span
            className={cn(
              "-mt-6 grid size-14 place-items-center rounded-full border-4 border-white text-white shadow-[0_10px_24px_rgba(0,168,79,0.45)]",
              bookActive ? "bg-[#047857]" : "bg-[#00A84F]",
            )}
          >
            <Navigation className="size-6" aria-hidden />
          </span>
          Book
        </Link>
        {tab(tabs[2])}
        <a
          href={`tel:${brand.phoneIntl}`}
          className="flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold text-[#71869A] active:scale-95"
        >
          <Phone className="size-[22px]" aria-hidden />
          Help
        </a>
      </div>
    </nav>
  );
}
