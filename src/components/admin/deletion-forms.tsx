"use client";

import { useActionState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addDeletionRequest, deleteExpiredApplications, deleteRequestedAccount, type ActionState } from "@/lib/actions";

function useResultToast(state: ActionState) {
  useEffect(() => {
    if (!state) return;
    if (state.ok) toast.success(state.message);
    else toast.error(state.message);
  }, [state]);
}

export function DeleteAccountForm({ userId, disabled }: { userId: string; disabled: boolean }) {
  const [state, action, pending] = useActionState(deleteRequestedAccount, null);
  useResultToast(state);
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="userId" value={userId} />
      <label htmlFor={`confirm-${userId}`} className="sr-only">
        Type DELETE to confirm
      </label>
      <Input
        id={`confirm-${userId}`}
        name="confirm"
        placeholder="Type DELETE"
        autoComplete="off"
        required
        className="w-36"
        disabled={disabled || pending}
      />
      <Button type="submit" variant="destructive" disabled={disabled || pending}>
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
        Delete account
      </Button>
    </form>
  );
}

export function AddDeletionRequestForm() {
  const [state, action, pending] = useActionState(addDeletionRequest, null);
  useResultToast(state);
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <label htmlFor="deletion-email" className="sr-only">
        Registered email
      </label>
      <Input id="deletion-email" name="email" type="email" required placeholder="Registered email" className="w-72" disabled={pending} />
      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
        Add request
      </Button>
    </form>
  );
}

export function DeleteExpiredApplicationsForm({ count }: { count: number }) {
  const [state, action, pending] = useActionState(deleteExpiredApplications, null);
  useResultToast(state);
  return (
    <form action={action}>
      <Button type="submit" variant="destructive" disabled={pending || count === 0}>
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
        Delete {count} old application{count === 1 ? "" : "s"}
      </Button>
    </form>
  );
}
