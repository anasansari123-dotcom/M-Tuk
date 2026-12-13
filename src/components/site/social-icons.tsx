import type { SVGProps } from "react";
import { brand, socials } from "@/lib/site";

// lucide-react no longer ships brand icons, so these two are drawn here (24x24, currentColor).
function FacebookIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9Z" />
    </svg>
  );
}

function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function WhatsAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.2 21.8l4.9-1.3A9.8 9.8 0 1 0 12 2.2Zm0 17.8a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 20Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9s.8 2.2.9 2.4c.1.1 1.6 2.5 4 3.5 1.5.6 2.1.7 2.8.6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.4-.2Z" />
    </svg>
  );
}

export const socialIcon = { facebook: FacebookIcon, instagram: InstagramIcon } as const;

// Floating buttons on the right edge of every public page; they stay in view while scrolling.
export function FloatingContact() {
  const instagram = socials.find((item) => item.id === "instagram");
  const buttons = [
    {
      key: "whatsapp",
      label: "Chat with us on WhatsApp",
      href: brand.whatsapp,
      Icon: WhatsAppIcon,
      className: "bg-[#25D366] shadow-[0_10px_24px_rgba(37,211,102,0.4)]",
    },
    ...(instagram
      ? [
          {
            key: "instagram",
            label: "Follow us on Instagram",
            href: instagram.href,
            Icon: InstagramIcon,
            className:
              "bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fdf497_5%,#fd5949_45%,#d6249f_60%,#285AEB_90%)] shadow-[0_10px_24px_rgba(214,36,159,0.35)]",
          },
        ]
      : []),
  ];
  return (
    <nav
      aria-label="Contact us"
      className="fixed right-3 bottom-5 z-50 hidden flex-col gap-3 sm:right-5 sm:bottom-8 md:flex print:hidden"
    >
      {buttons.map(({ key, label, href, Icon, className }) => (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${label} (opens in a new tab)`}
          title={label}
          className={`grid size-12 place-items-center rounded-full text-white transition-transform hover:scale-110 focus-visible:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#042D58] sm:size-14 ${className}`}
        >
          <Icon className="size-6 sm:size-7" />
        </a>
      ))}
    </nav>
  );
}

export function SocialLinks({ className = "", tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const look =
    tone === "dark"
      ? "bg-white/10 text-white hover:bg-white/20"
      : "bg-[#E7F8EE] text-[#00A84F] hover:bg-[#00A84F] hover:text-white";
  return (
    <ul className={`flex gap-2 ${className}`}>
      {socials.map((item) => {
        const Icon = socialIcon[item.id];
        return (
          <li key={item.id}>
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${item.label} (opens in a new tab)`}
              className={`grid size-10 place-items-center rounded-xl transition-colors ${look}`}
            >
              <Icon className="size-5" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
