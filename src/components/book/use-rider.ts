"use client";

import { useCallback, useEffect, useState } from "react";
import type { AuthChangeEvent, User } from "@supabase/supabase-js";
import { isDriverUser, profileIncomplete, riderFrom, type Rider } from "@/components/book/rider-auth";
import { supabaseConfigured } from "@/lib/env";
import { getBrowserClient } from "@/lib/supabase/browser";

export type RiderSession =
  | { state: "loading" }
  | { state: "signed-out" }
  | { state: "incomplete"; user: User }
  | { state: "driver" }
  | { state: "ready"; user: User; rider: Rider };

function sessionFor(user: User | null): RiderSession {
  if (!user) return { state: "signed-out" };
  if (isDriverUser(user)) return { state: "driver" };
  if (profileIncomplete(user)) return { state: "incomplete", user };
  return { state: "ready", user, rider: riderFrom(user) };
}

// The signed-in passenger on the website. getUser() asks Supabase to confirm the token,
// so a hand-edited cookie never counts as signed in.
export function useRider() {
  const [session, setSession] = useState<RiderSession>({ state: supabaseConfigured ? "loading" : "signed-out" });

  const refresh = useCallback(async () => {
    const { data } = await getBrowserClient().auth.getUser();
    setSession(sessionFor(data.user ?? null));
  }, []);

  useEffect(() => {
    // Without the Supabase env values the client throws and takes the whole page down.
    if (!supabaseConfigured) return;
    const supabase = getBrowserClient();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the network call returns
    void refresh();
    const { data } = supabase.auth.onAuthStateChange((event: AuthChangeEvent) => {
      if (event === "SIGNED_OUT") setSession({ state: "signed-out" });
      // Supabase warns against calling it from inside this callback (it can deadlock), so defer.
      else if (event === "SIGNED_IN" || event === "USER_UPDATED") setTimeout(() => void refresh(), 0);
    });
    return () => data.subscription.unsubscribe();
  }, [refresh]);

  const signOut = useCallback(async () => {
    await getBrowserClient().auth.signOut();
    setSession({ state: "signed-out" });
  }, []);

  return { session, refresh, signOut };
}
