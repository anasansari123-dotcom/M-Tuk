import Link from "next/link";
import { ButtonLink, wrap } from "@/components/site/blocks";
import { Logo } from "@/components/site/logo";
import { SocialLinks } from "@/components/site/social-icons";
import { brand, company, footerNav } from "@/lib/site";
import { cn } from "@/lib/utils";

// Phones use the bottom tab bar and the Account page links instead.
export function SiteFooter() {
  return (
    <footer className="hidden bg-navy text-white md:block print:hidden">
      <div className={cn(wrap, "grid gap-12 py-16 lg:grid-cols-[1.4fr_2fr]")}>
        <div>
          <Logo className="rounded-xl bg-white px-3 py-2" />
          <p className="mt-6 text-2xl font-bold tracking-tight">{brand.tagline}</p>
          <p className="mt-3 leading-7 text-white/80">
            Every day, {brand.hours.split(" · ")[0]}
            <br />
            <a href={`tel:${brand.phoneIntl}`} className="hover:underline">
              +91 {brand.phone}
            </a>
            <br />
            <a href={`mailto:${brand.email}`} className="hover:underline">
              {brand.email}
            </a>
          </p>
          <SocialLinks tone="dark" className="mt-5" />
        </div>
        <div className="grid grid-cols-3 gap-8">
          {footerNav.map((group) => (
            <div key={group.title}>
              <p className="font-bold">{group.title}</p>
              <ul className="mt-4 space-y-3 text-white/80">
                {group.links.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="hover:text-white hover:underline">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <ButtonLink href="/book" className="col-span-3 justify-self-start bg-leaf-deep">
            Book a ride
          </ButtonLink>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className={cn(wrap, "flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-5 pr-24 text-sm text-white/75")}>
          <p>
            © {new Date().getFullYear()} {company}
          </p>
          <p className="flex flex-wrap gap-x-6">
            <Link href="/terms" className="hover:text-white">
              Terms &amp; Conditions
            </Link>
            <Link href="/privacy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/privacy#delete-account" className="hover:text-white">
              Delete account
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
