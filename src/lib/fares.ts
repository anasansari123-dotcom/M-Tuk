// Public fare rules shown on the website. Keep in sync with the app and the server:
// fareFor / priceFor in e-ride/backend/src/index.ts and rideFare in e-ride/src/data.ts.
export const fareSlabs = { shortKm: 3, shortFare: 10, midKm: 5, midFare: 15, extraPerKm: 5 };
export const VEHICLE_SEATS = 4;
export const MAX_SHARING_SEATS = 4;
export const PRIVATE_FARE_MULTIPLIER = 4;

// One sharing seat for a trip of this length.
export function seatFare(distanceKm: number) {
  if (distanceKm <= fareSlabs.shortKm) return fareSlabs.shortFare;
  if (distanceKm <= fareSlabs.midKm) return fareSlabs.midFare;
  return fareSlabs.midFare + Math.ceil(distanceKm - fareSlabs.midKm - 1e-9) * fareSlabs.extraPerKm;
}

export function sharingFare(distanceKm: number, seats: number) {
  return seatFare(distanceKm) * Math.min(MAX_SHARING_SEATS, Math.max(1, seats));
}

export function privateFare(distanceKm: number) {
  return seatFare(distanceKm) * PRIVATE_FARE_MULTIPLIER;
}

export function rupees(value: number) {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}
