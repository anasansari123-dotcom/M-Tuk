"use client";

import { env } from "@/lib/env";
import { getBrowserClient } from "@/lib/supabase/browser";

// Browser-side calls from the website's booking pages to the same backend the passenger app
// uses. The backend checks the Supabase token on every call and prices every ride itself,
// so nothing the browser sends (fare, passenger id, status) is trusted.

export type RideType = "sharing" | "private";
export type RiderRideStatus = "requested" | "accepted" | "arriving" | "ongoing" | "completed" | "cancelled";

export type Stop = { name: string; area: string; lat: number; lng: number };

export type Quote = {
  distanceKm: number;
  minutes: number;
  polyline: string;
  fares: { sharing: number; private: number };
  seats: { vehicle: number; maxSharing: number };
};

export type RiderRide = {
  id: string;
  driverName: string | null;
  driverPhone: string | null;
  vehicleNumber: string | null;
  vehicleModel: string | null;
  pickup: string;
  pickupArea: string | null;
  pickupLat: number;
  pickupLng: number;
  drop: string;
  dropArea: string | null;
  dropLat: number;
  dropLng: number;
  fare: number;
  distanceKm: number;
  minutes: number;
  rideType: RideType;
  seats: number;
  status: RiderRideStatus;
  otp: string;
  createdAt: string;
};

export type Tracking = {
  status: RiderRideStatus;
  target?: "pickup" | "drop";
  driver: { lat: number; lng: number; heading: number | null; updatedAt: string } | null;
  meters?: number;
  minutes?: number;
  polyline?: string;
  coRiders?: number | null;
};

export const OPEN_STATUSES: RiderRideStatus[] = ["requested", "accepted", "arriving", "ongoing"];

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

export const bookingConfigured = Boolean(env.apiUrl && env.supabaseUrl && env.supabaseKey);

async function accessToken() {
  const { data } = await getBrowserClient().auth.getSession();
  return data.session?.access_token ?? "";
}

export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  if (!env.apiUrl) throw new ApiError("Online booking is not set up yet. Please use the app or call us.", 503);
  const token = await accessToken();
  if (!token) throw new ApiError("Please sign in again.", 401);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  let response: Response;
  try {
    response = await fetch(`${env.apiUrl}${path}`, {
      method: init.method ?? "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        ...(init.body !== undefined ? { "Content-Type": "application/json" } : null),
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      signal: controller.signal,
      cache: "no-store",
    });
  } catch {
    throw new ApiError("No connection to MTUK. Check your internet and try again.", 0);
  } finally {
    clearTimeout(timer);
  }

  const body = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const message =
      typeof body.error === "string" && body.error
        ? body.error
        : response.status === 401
          ? "Please sign in again."
          : "Something went wrong. Please try again.";
    throw new ApiError(message, response.status, body);
  }
  return body as T;
}

export function errorText(error: unknown) {
  return error instanceof Error && error.message ? error.message : "Something went wrong. Please try again.";
}

// One token per place search, as the backend expects (keeps Google billing per session).
export function newSearchSession() {
  return crypto.randomUUID().replace(/-/g, "");
}

export function isOpen(status: RiderRideStatus) {
  return OPEN_STATUSES.includes(status);
}

// Accepts only real ride ids before they go into a URL.
export function isRideId(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}
