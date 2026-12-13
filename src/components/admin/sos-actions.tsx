"use client";

import { useActionState, useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateSosAlert } from "@/lib/actions";
import type { SosStatus } from "@/lib/types";

// "We are on it" (acknowledge, stops the alarm) and "Resolved", with an optional note.
export function SosActions({ alertId, status }: { alertId: string; status: SosStatus }) {
  const [state, action, pending] = useActionState(updateSosAlert, null);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state) return;
    if (state.ok) {
      toast.success(state.message);
      form.current?.reset();
    } else {
      toast.error(state.message);
    }
  }, [state]);

  return (
    <form ref={form} action={action} className="grid gap-2 sm:flex sm:items-center">
      <input type="hidden" name="alertId" value={alertId} />
      <label htmlFor={`sos-note-${alertId}`} className="sr-only">
        Note
      </label>
      <Input
        id={`sos-note-${alertId}`}
        name="note"
        maxLength={500}
        placeholder="Note (who called, what happened)…"
        className="sm:max-w-xs"
        disabled={pending}
      />
      {status === "open" ? (
        <Button type="submit" name="status" value="acknowledged" variant="destructive" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
          We are on it
        </Button>
      ) : null}
      <Button type="submit" name="status" value="resolved" variant="outline" disabled={pending}>
        Mark resolved
      </Button>
    </form>
  );
}
