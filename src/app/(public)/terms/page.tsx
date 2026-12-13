import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/site/legal-page";
import { fareSlabs, PRIVATE_FARE_MULTIPLIER, rupees, VEHICLE_SEATS } from "@/lib/fares";
import { LEGAL_UPDATED, legalCourts, legalPlace } from "@/lib/legal";
import { brand, company } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Terms & Conditions",
  description: `The rules for using ${brand.name}: booking, fares, cancellations, safety, and driver partner terms.`,
  path: "/terms",
  keywords: ["MTUK terms and conditions", "MTUK Nagar Ride terms", "MTUK driver terms"],
});

const mail = <a href={`mailto:${brand.email}`}>{brand.email}</a>;

const sections: LegalSection[] = [
  {
    id: "about",
    title: "About these terms",
    body: (
      <>
        <p>
          These terms apply when you use the {brand.name} passenger app, the MTUK Captain driver app, or this website.
          The service is run by <strong>{company}</strong>, {legalPlace}. By creating an account or booking a ride, you
          agree to these terms and to our <Link href="/privacy">Privacy Policy</Link>.
        </p>
        <p>
          {brand.name} is a technology platform that connects passengers with independent, verified e-rickshaw drivers.
          The ride itself is provided by the driver partner.
        </p>
      </>
    ),
  },
  {
    id: "accounts",
    title: "Your account",
    body: (
      <ul>
        <li>You must be 18 or older and give true, current details.</li>
        <li>Keep your password and OTPs private. You are responsible for activity on your account.</li>
        <li>One person, one account. Do not use someone else&apos;s account.</li>
        <li>We may suspend or close an account that breaks these terms or puts others at risk.</li>
      </ul>
    ),
  },
  {
    id: "booking",
    title: "Booking a ride",
    body: (
      <ul>
        <li>
          <strong>Sharing:</strong> you pay per seat (1 to {VEHICLE_SEATS} seats). The driver may pick up other passengers
          going the same way. Your fare does not go up when others join.
        </li>
        <li>
          <strong>Private:</strong> the whole e-rickshaw is booked for you, for up to {VEHICLE_SEATS} people.
        </li>
        <li>A ride starts only after you share your 4-digit OTP with the driver. Never share it before you are in the right e-rickshaw.</li>
        <li>Rides depend on drivers being available. We do not promise a ride at every time or place.</li>
        <li>Service hours: {brand.hours}.</li>
      </ul>
    ),
  },
  {
    id: "fares",
    title: "Fares and payment",
    body: (
      <>
        <ul>
          <li>
            A Sharing seat costs {rupees(fareSlabs.shortFare)} up to {fareSlabs.shortKm} km, {rupees(fareSlabs.midFare)} up
            to {fareSlabs.midKm} km, then {rupees(fareSlabs.extraPerKm)} for every extra km. Private costs{" "}
            {PRIVATE_FARE_MULTIPLIER} × the seat fare.
          </li>
          <li>The app shows the fare before you book. That fare is fixed for the trip: no surge, no meter.</li>
          <li>If you change the drop or ride type after booking, the app shows the new fare before you confirm.</li>
          <li>Pay the driver in cash at the drop. Please carry change where you can.</li>
        </ul>
        <p>We may change fare rules in the future. New fares apply only to rides booked after the change.</p>
      </>
    ),
  },
  {
    id: "cancellation",
    title: "Cancellations",
    body: (
      <ul>
        <li>You can cancel from the ride screen until the driver reaches your pickup. There is no cancellation fee right now.</li>
        <li>A driver may cancel if the passenger is not at the pickup, gives a wrong OTP, or behaves unsafely.</li>
        <li>Repeated cancellations or no-shows can lead to limits on your account.</li>
      </ul>
    ),
  },
  {
    id: "conduct",
    title: "Rules for everyone",
    body: (
      <ul>
        <li>Treat drivers and fellow passengers with respect. No abuse, harassment or violence.</li>
        <li>No illegal goods, weapons, or anything dangerous in the e-rickshaw.</li>
        <li>Do not damage the vehicle. You may have to pay for damage you cause.</li>
        <li>Do not misuse SOS, the app, or our support lines, or try to break or copy the app.</li>
      </ul>
    ),
  },
  {
    id: "drivers",
    title: "Terms for driver partners",
    body: (
      <ul>
        <li>Drivers are independent partners, not employees of {company}.</li>
        <li>You must hold a valid driving licence and vehicle papers, and keep them valid. You may go online only after MTUK verifies you.</li>
        <li>Documents and photos must be your own and genuine. False documents lead to permanent removal and may be reported to authorities.</li>
        <li>Charge only the fare shown in the app. Start each ride only with the passenger&apos;s OTP.</li>
        <li>Follow traffic rules, keep the e-rickshaw clean and safe, and do not carry more than {VEHICLE_SEATS} passengers.</li>
        <li>While you are online, your live location is shared with the MTUK team and may be shared with local traffic police.</li>
        <li>MTUK may pause or remove a partner for safety complaints, fare overcharging, or breaking these terms.</li>
      </ul>
    ),
  },
  {
    id: "safety",
    title: "Safety",
    body: (
      <p>
        Use SOS in the app in an emergency, and call 112 for police or medical help. Report any problem to us at +91{" "}
        {brand.phone} or {mail}. We check every report and may share details with the police when needed.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Our responsibility",
    body: (
      <>
        <p>
          We work hard to keep the apps and website running and accurate, but they are provided &quot;as is&quot;. Maps,
          distances and arrival times are estimates.
        </p>
        <p>
          To the extent the law allows, {company} is not responsible for indirect losses, for delays caused by traffic,
          weather or network problems, or for items left in a vehicle. This does not limit any right you have under Indian
          consumer law.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes, law and disputes",
    body: (
      <>
        <p>
          We may update these terms. The date at the top shows the latest version. If you keep using the service after a
          change, the new terms apply.
        </p>
        <p>
          These terms are governed by the laws of India. Please contact us first at {mail} so we can try to solve any
          problem. If that does not work, courts at {legalCourts} will have jurisdiction.
        </p>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms & Conditions"
      updated={LEGAL_UPDATED}
      intro={
        <p>
          Please read these terms before you book or drive with {brand.name}. They are written in plain language so that
          passengers and drivers both know what to expect.
        </p>
      }
      sections={sections}
    />
  );
}
