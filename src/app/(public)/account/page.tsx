import type { Metadata } from "next";
import { AccountMenu } from "@/components/book/account-menu";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: true },
};

export default function AccountPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-12">
      <h1 className="mb-5 text-2xl font-extrabold tracking-tight text-[#042D58] sm:text-3xl">Account</h1>
      <AccountMenu />
    </main>
  );
}
