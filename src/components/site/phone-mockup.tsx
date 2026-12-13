import { KeyRound, Lock, MapPin, Navigation, Users } from "lucide-react";
import { privateFare, rupees, seatFare } from "@/lib/fares";

const DEMO_KM = 4;

// A drawn preview of the passenger app's booking screen. Fares come from the same
// formula as the calculator, so the picture never shows a wrong price.
export function PhoneMockup() {
  return (
    <div className="relative mx-auto w-[260px] sm:w-[290px]" aria-hidden>
      <div className="absolute -inset-10 -z-10 rounded-full bg-[#00A84F]/15 blur-3xl" />
      <div className="rounded-[44px] bg-[#0B1B2B] p-2.5 shadow-[0_30px_80px_rgba(4,45,88,0.35)]">
        <div className="relative overflow-hidden rounded-[36px] bg-[#F4F8FC]">
          {/* Notch */}
          <div className="absolute top-2 left-1/2 z-20 h-5 w-24 -translate-x-1/2 rounded-full bg-[#0B1B2B]" />

          {/* Map */}
          <div className="relative h-[250px] sm:h-[270px]">
            <svg viewBox="0 0 300 280" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
              <rect width="300" height="280" fill="#E8F1E9" />
              <rect x="18" y="30" width="70" height="55" rx="8" fill="#D6E8D8" />
              <rect x="200" y="160" width="80" height="70" rx="8" fill="#D6E8D8" />
              <rect x="120" y="20" width="60" height="40" rx="6" fill="#F1E9D6" />
              <rect x="30" y="180" width="60" height="50" rx="6" fill="#F1E9D6" />
              <circle cx="240" cy="70" r="26" fill="#CFE6D2" />
              <g stroke="#FFFFFF" strokeLinecap="round" fill="none">
                <path d="M0 120 H300" strokeWidth="16" />
                <path d="M105 0 V280" strokeWidth="14" />
                <path d="M190 0 C 200 100, 170 160, 300 250" strokeWidth="12" />
                <path d="M0 250 C 80 230, 140 260, 210 200" strokeWidth="10" />
              </g>
              <path
                d="M60 215 C 80 205, 100 175, 105 150 S 110 120, 150 120 S 200 110, 215 80"
                stroke="#00A84F"
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M60 215 C 80 205, 100 175, 105 150 S 110 120, 150 120 S 200 110, 215 80"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeDasharray="2 8"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="60" cy="215" r="9" fill="#00A84F" stroke="#fff" strokeWidth="3" />
              <circle cx="215" cy="80" r="9" fill="#042D58" stroke="#fff" strokeWidth="3" />
              {/* Driver on the way */}
              <g transform="translate(140 108)">
                <circle r="13" fill="#FFAA00" stroke="#fff" strokeWidth="3" />
                <path d="M-5 3 L0 -6 L5 3 Z" fill="#fff" />
              </g>
            </svg>
            <div className="absolute top-10 right-3 left-3 rounded-2xl bg-white/95 p-2.5 text-[11px] shadow-sm">
              <p className="flex items-center gap-1.5 font-semibold text-[#042D58]">
                <span className="size-2 rounded-full bg-[#00A84F]" />
                Pickup · Your location
              </p>
              <p className="mt-1.5 flex items-center gap-1.5 font-semibold text-[#042D58]">
                <MapPin className="size-3 text-[#042D58]" />
                Drop · Main Market
              </p>
            </div>
          </div>

          {/* Bottom sheet */}
          <div className="relative -mt-5 rounded-t-3xl bg-white px-3.5 pt-3 pb-5">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#DCE7F0]" />
            <p className="text-[11px] font-semibold text-[#71869A]">{DEMO_KM} km · choose your ride</p>
            <div className="mt-2 space-y-2">
              <div className="flex items-center justify-between rounded-2xl border-2 border-[#00A84F] bg-[#F3FCF6] px-3 py-2">
                <span className="flex items-center gap-2 text-xs font-bold text-[#042D58]">
                  <span className="grid size-7 place-items-center rounded-xl bg-[#00A84F] text-white">
                    <Users className="size-3.5" />
                  </span>
                  Sharing · 1 seat
                </span>
                <span className="text-sm font-extrabold text-[#042D58]">{rupees(seatFare(DEMO_KM))}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-[#DCE7F0] px-3 py-2">
                <span className="flex items-center gap-2 text-xs font-bold text-[#042D58]">
                  <span className="grid size-7 place-items-center rounded-xl bg-[#063F78] text-white">
                    <Lock className="size-3.5" />
                  </span>
                  Private
                </span>
                <span className="text-sm font-extrabold text-[#042D58]">{rupees(privateFare(DEMO_KM))}</span>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between rounded-2xl bg-[#042D58] px-3 py-2.5 text-white">
              <span className="flex items-center gap-1.5 text-[11px] text-white/80">
                <KeyRound className="size-3.5 text-[#FFAA00]" />
                Ride OTP
              </span>
              <span className="font-mono text-sm font-bold tracking-[0.3em]">4 7 2 9</span>
            </div>
            <div className="mt-2 flex h-9 items-center justify-center gap-1.5 rounded-2xl bg-[#00A84F] text-xs font-bold text-white">
              <Navigation className="size-3.5" />
              Driver arriving in 3 min
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
