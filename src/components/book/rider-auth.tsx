"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { Loader2, Lock, Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, errorText } from "@/lib/rider-api";
import { supabaseConfigured } from "@/lib/env";
import { brand } from "@/lib/site";
import { getBrowserClient } from "@/lib/supabase/browser";
import { cn } from "@/lib/utils";

export type Rider = { id: string; name: string; phone: string; email: string };

function meta(user: User) {
  return (user.user_metadata ?? {}) as Record<string, unknown>;
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function isDriverUser(user: User) {
  return meta(user).role === "driver";
}

export function profileIncomplete(user: User) {
  const data = meta(user);
  return data.signup_incomplete === true || text(data.name).length < 2 || normalizePhone(text(data.phone)).length !== 10;
}

export function riderFrom(user: User): Rider {
  const data = meta(user);
  return { id: user.id, name: text(data.name), phone: text(data.phone), email: user.email ?? "" };
}

// Same rule as the app (e-ride/src/data.ts): store a plain 10-digit Indian mobile number.
export function normalizePhone(input: string) {
  let digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits;
}

function authError(message: string) {
  const t = message.toLowerCase();
  if (t.includes("invalid login")) return "Email or password does not match.";
  if (t.includes("email not confirmed")) return "Confirm your email first, then sign in.";
  if (t.includes("rate limit") || t.includes("security purposes")) return "Too many attempts. Please wait a minute and try again.";
  if (t.includes("signups not allowed") || t.includes("user not found")) return "No account found for this email. Create one first.";
  if (t.includes("expired") || t.includes("invalid") || t.includes("token")) return "That code is wrong or has expired. Request a new one.";
  if (t.includes("password")) return "Password must be at least 6 characters.";
  if (t.includes("fetch") || t.includes("network")) return "No internet connection. Please try again.";
  return "Could not sign in. Please try again.";
}

const EMAIL = /^\S+@\S+\.\S+$/;

type Step = "signin" | "code-email" | "code-verify" | "profile";

// Sign in / create a passenger account. Same Supabase accounts as the MTUK Nagar Ride app:
// email OTP to prove the email, then name, mobile and password.
type RiderAuthProps = {
  // A signed-in user who still has to finish their profile (opens the profile step).
  pendingUser: User | null;
  onDone: () => void;
};

export function RiderAuth(props: RiderAuthProps) {
  // The form needs a Supabase client. Without the env values, creating one throws and fails the build.
  if (!supabaseConfigured) {
    return (
      <p className="text-center text-slate-ink">
        Sign in is not available right now. Please call{" "}
        <a href={`tel:${brand.phoneIntl}`} className="font-semibold text-leaf-deep">
          +91 {brand.phone}
        </a>
        .
      </p>
    );
  }
  return <RiderAuthForm {...props} />;
}

function RiderAuthForm({ pendingUser, onDone }: RiderAuthProps) {
  const supabase = getBrowserClient();
  const [step, setStep] = useState<Step>(pendingUser ? "profile" : "signin");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState(pendingUser?.email ?? "");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState(pendingUser ? text(meta(pendingUser).name) : "");
  const [phone, setPhone] = useState(pendingUser ? text(meta(pendingUser).phone) : "");
  const [newPassword, setNewPassword] = useState("");
  const [passwordRequired, setPasswordRequired] = useState(pendingUser ? meta(pendingUser).signup_incomplete === true : false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function finishSession(user: User) {
    if (isDriverUser(user)) {
      await supabase.auth.signOut();
      setStep("signin");
      setError("This is an MTUK Captain (driver) account. Sign in with a passenger account to book a ride.");
      return;
    }
    if (profileIncomplete(user)) {
      setName(text(meta(user).name));
      setPhone(text(meta(user).phone));
      setPasswordRequired(meta(user).signup_incomplete === true);
      setStep("profile");
      return;
    }
    onDone();
  }

  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(false);
    }
  }

  function signIn(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      const cleaned = email.trim().toLowerCase();
      if (!EMAIL.test(cleaned)) return setError("Enter a valid email.");
      if (!password) return setError("Enter your password.");
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email: cleaned, password });
      if (signInError || !data.user) return setError(authError(signInError?.message ?? ""));
      await finishSession(data.user);
    });
  }

  function sendCode(event?: FormEvent) {
    event?.preventDefault();
    void run(async () => {
      const cleaned = email.trim().toLowerCase();
      if (!EMAIL.test(cleaned)) return setError("Enter a valid email.");
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: cleaned,
        options: {
          shouldCreateUser: mode === "signup",
          data: mode === "signup" ? { role: "passenger", signup_incomplete: true } : undefined,
        },
      });
      if (otpError) return setError(authError(otpError.message));
      setCode("");
      setCooldown(60);
      setStep("code-verify");
    });
  }

  function verifyCode(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      const cleaned = email.trim().toLowerCase();
      const token = code.replace(/\s/g, "");
      if (!/^\d{6,8}$/.test(token)) return setError("Enter the code from your email.");
      const types = mode === "signup" ? (["email", "magiclink", "signup"] as const) : (["email", "magiclink"] as const);
      let last = "";
      for (const type of types) {
        const { data, error: verifyError } = await supabase.auth.verifyOtp({ email: cleaned, token, type });
        if (verifyError) last = verifyError.message;
        if (verifyError || !data.user) continue;
        if (mode === "signup" && !profileIncomplete(data.user) && !isDriverUser(data.user)) {
          // An existing complete account: just sign them in.
          onDone();
          return;
        }
        await finishSession(data.user);
        return;
      }
      setError(authError(last));
    });
  }

  function saveProfile(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      const cleanName = name.trim().replace(/\s+/g, " ");
      const cleanPhone = normalizePhone(phone);
      if (cleanName.length < 2) return setError("Enter your full name.");
      if (!/^[6-9]\d{9}$/.test(cleanPhone)) return setError("Enter a valid 10-digit mobile number. The driver will call you on it.");
      const { data: current } = await supabase.auth.getUser();
      if (!current.user) {
        setStep("signin");
        return setError("Your session ended. Please sign in again.");
      }
      if (isDriverUser(current.user)) return finishSession(current.user);
      const needsPassword = meta(current.user).signup_incomplete === true;
      if (needsPassword && newPassword.length < 6) return setError("Create a password of at least 6 characters.");
      const { data, error: updateError } = await supabase.auth.updateUser({
        ...(newPassword ? { password: newPassword } : null),
        data: { name: cleanName, phone: cleanPhone, role: "passenger", signup_incomplete: false },
      });
      if (updateError || !data.user) return setError(authError(updateError?.message ?? ""));
      // Passenger profile row, as the app keeps it. Booking still works if this fails once.
      await api("/passengers/me", {
        method: "PUT",
        body: { name: cleanName, phone: cleanPhone, email: data.user.email ?? "" },
      }).catch(() => undefined);
      onDone();
    });
  }

  const tabs = (
    <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[#F4F8FC] p-1" role="tablist">
      {(["login", "signup"] as const).map((value) => (
        <button
          key={value}
          type="button"
          role="tab"
          aria-selected={mode === value}
          onClick={() => {
            setMode(value);
            setError("");
            setStep(value === "login" ? "signin" : "code-email");
          }}
          className={cn(
            "h-10 rounded-xl text-sm font-semibold transition-colors",
            mode === value ? "bg-white text-[#042D58] shadow-sm" : "text-[#71869A] hover:text-[#042D58]",
          )}
        >
          {value === "login" ? "Sign in" : "Create account"}
        </button>
      ))}
    </div>
  );

  const submit = (label: string) => (
    <button
      type="submit"
      disabled={busy}
      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#00A84F] font-semibold text-white hover:bg-[#059669] disabled:opacity-60"
    >
      {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
      {label}
    </button>
  );

  return (
    <div className="mx-auto w-full max-w-md rounded-3xl bg-white p-5 shadow-[0_16px_50px_rgba(6,63,120,0.08)] sm:p-8">
      {step !== "profile" ? tabs : null}

      {step === "signin" ? (
        <form onSubmit={signIn} className="mt-6 space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="rider-email">Email</Label>
            <Input id="rider-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rider-password">Password</Label>
            <Input id="rider-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11" />
          </div>
          {submit("Sign in")}
          <button
            type="button"
            onClick={() => {
              setError("");
              setStep("code-email");
            }}
            className="w-full text-center text-sm font-semibold text-[#00A84F] hover:underline"
          >
            Forgot password? Sign in with an email code
          </button>
        </form>
      ) : null}

      {step === "code-email" ? (
        <form onSubmit={sendCode} className="mt-6 space-y-4" noValidate>
          <p className="text-sm leading-6 text-[#34516B]">
            {mode === "signup"
              ? "Enter your email. We will send a code to confirm it is yours."
              : "We will email you a code to sign in without your password."}
          </p>
          <div className="space-y-1.5">
            <Label htmlFor="rider-code-email">Email</Label>
            <Input id="rider-code-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11" />
          </div>
          {submit("Send code")}
        </form>
      ) : null}

      {step === "code-verify" ? (
        <form onSubmit={verifyCode} className="mt-6 space-y-4" noValidate>
          <p className="flex items-start gap-2 text-sm leading-6 text-[#34516B]">
            <Mail className="mt-1 size-4 shrink-0 text-[#00A84F]" aria-hidden />
            <span>
              We sent a code to <strong className="text-[#042D58]">{email.trim().toLowerCase()}</strong>. Check spam too.
            </span>
          </p>
          <div className="space-y-1.5">
            <Label htmlFor="rider-code">Code</Label>
            <Input
              id="rider-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={8}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              className="h-12 text-center text-xl tracking-[0.4em]"
            />
          </div>
          {submit("Verify")}
          <div className="flex items-center justify-between text-sm">
            <button type="button" onClick={() => setStep("code-email")} className="font-semibold text-[#71869A] hover:text-[#042D58]">
              Change email
            </button>
            <button
              type="button"
              disabled={cooldown > 0 || busy}
              onClick={() => sendCode()}
              className="font-semibold text-[#00A84F] disabled:text-[#71869A]"
            >
              {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
            </button>
          </div>
        </form>
      ) : null}

      {step === "profile" ? (
        <form onSubmit={saveProfile} className="space-y-4" noValidate>
          <div>
            <h2 className="text-xl font-extrabold text-[#042D58]">Almost done</h2>
            <p className="mt-1 text-sm text-[#71869A]">The driver sees your name and calls this number at the pickup.</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rider-name">Full name</Label>
            <Input id="rider-name" autoComplete="name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} className="h-11" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rider-phone">Mobile number</Label>
            <Input id="rider-phone" inputMode="numeric" autoComplete="tel" maxLength={14} value={phone} onChange={(e) => setPhone(e.target.value)} className="h-11" placeholder="98765 43210" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rider-new-password">
              {passwordRequired ? "Create a password" : "New password (optional)"}
            </Label>
            <Input id="rider-new-password" type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="h-11" />
            <p className="text-xs text-[#71869A]">Use the same email and password in the MTUK Nagar Ride app.</p>
          </div>
          {submit("Save and continue")}
        </form>
      ) : null}

      {error ? (
        <p role="alert" className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </p>
      ) : null}

      <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-[#71869A]">
        <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        <span>
          By continuing you agree to the <Link href="/terms" className="font-semibold text-[#00A84F]">Terms</Link> and{" "}
          <Link href="/privacy" className="font-semibold text-[#00A84F]">Privacy Policy</Link>.
        </span>
      </p>
    </div>
  );
}
