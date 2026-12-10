import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { FloatingContact } from "@/components/site/social-icons";
import { checkAdmin } from "@/lib/auth";
import { supabaseConfigured } from "@/lib/env";
import { organizationJsonLd } from "@/lib/seo";

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  // A signed-in admin keeps their session on the website and sees a Dashboard link.
  const admin = supabaseConfigured ? await checkAdmin().catch(() => null) : null;

  return (
    <div className="flex min-h-full flex-col overflow-x-hidden bg-[#F4F8FC]">
      <script
        type="application/ld+json"
        // Static, site-owned data: escape "<" so the JSON can never close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()).replace(/</g, "\\u003c") }}
      />
      <SiteHeader adminEmail={admin?.email ?? null} />
      <div className="flex-1">{children}</div>
      <SiteFooter />
      <FloatingContact />
    </div>
  );
}
