import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { EmptyState, PageHeader, Section } from "@/components/admin/blocks";
import { AddDeletionRequestForm, DeleteAccountForm, DeleteExpiredApplicationsForm } from "@/components/admin/deletion-forms";
import { Notice } from "@/components/admin/notice";
import { listDeletionRequests } from "@/lib/data";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Delete requests" };

const DAY_MS = 86_400_000;

// The privacy policy promises deletion within 30 days of the request.
function deadline(requestedAt: string) {
  return new Date(new Date(requestedAt).getTime() + 30 * DAY_MS).toISOString();
}

export default async function DeletionRequestsPage() {
  const { data, error } = await listDeletionRequests();

  return (
    <>
      <PageHeader
        title="Delete requests"
        description="Passengers and captains who asked to delete their account. The privacy policy promises this within 30 days."
      />
      {error ? (
        <Notice tone="error" className="mb-6" title="Could not load the requests">
          {error} If this is a new setup, run supabase/account-deletion-admin.sql in the Supabase SQL editor.
        </Notice>
      ) : null}
      <Notice tone="info" className="mb-6" title="What gets deleted">
        Login, profile, documents, photos, saved location, ratings and messages are removed for good. Past rides stay for
        accounts and disputes, without the person&apos;s name or number.
      </Notice>

      <Section title={`Waiting (${data.requests.length})`}>
        {data.requests.length === 0 ? (
          <EmptyState title="No waiting requests" body="New requests from the apps appear here." icon={ShieldCheck} />
        ) : (
          <ul className="grid gap-3">
            {data.requests.map((request) => (
              <li key={request.user_id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-4">
                <div className="min-w-0 text-sm">
                  <p className="text-base font-semibold">
                    {request.name || "No name"}{" "}
                    <span className="font-normal text-muted-foreground">· {request.role === "driver" ? "Captain" : "Passenger"}</span>
                  </p>
                  <p className="text-muted-foreground">{request.email}</p>
                  <p className="text-muted-foreground">
                    Asked {formatDateTime(request.requested_at)} · delete before {formatDateTime(deadline(request.requested_at))}
                  </p>
                  {request.reason ? <p className="text-muted-foreground">Reason: {request.reason}</p> : null}
                  {request.open_rides > 0 ? <p className="font-medium text-destructive">Has an open ride. Finish or cancel it first.</p> : null}
                  {request.is_staff ? (
                    <p className="font-medium text-destructive">Admin or traffic police account. Remove that access first.</p>
                  ) : null}
                </div>
                <DeleteAccountForm userId={request.user_id} disabled={request.open_rides > 0 || request.is_staff} />
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section
        title="Request by email, phone or WhatsApp"
        description="First check that the message came from the registered email or number. Then add it here."
        className="mt-8"
      >
        <AddDeletionRequestForm />
      </Section>

      <Section
        title="Old rejected applications"
        description="Rejected partner applications and their documents must be deleted within 6 months. They appear here after 5 months."
        className="mt-8"
      >
        <DeleteExpiredApplicationsForm count={data.expiredApplications} />
      </Section>
    </>
  );
}
