import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { MobileTabBar } from "@/components/site/mobile-tab-bar";
import { FloatingContact } from "@/components/site/social-icons";
import { checkAdmin } from "@/lib/auth";
import { supabaseConfigured } from "@/lib/env";
import { organizationJsonLd } from "@/lib/seo";

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  // A signed-in admin keeps their session on the website and sees a Dashboard link.
  const admin = supabaseConfigured ? await checkAdmin().catch(() => null) : null;

  return (
    // overflow-x-clip, not hidden: hidden makes a scroll container and breaks the sticky header.
    // Phones get an app-style bottom tab bar; the page leaves room for it.
    <div className="site flex min-h-full flex-col overflow-x-clip bg-mist pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      <script
        type="application/ld+json"
        // Static, site-owned data: escape "<" so the JSON can never close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()).replace(/</g, "\\u003c") }}
      />
      <SiteHeader adminEmail={admin?.email ?? null} />
      <div className="flex-1">{children}</div>
      <SiteFooter />
      <FloatingContact />
      <MobileTabBar />
    </div>
  );
}
