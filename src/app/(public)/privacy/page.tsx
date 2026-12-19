import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/site/legal-page";
import { LEGAL_UPDATED, legalPlace } from "@/lib/legal";
import { brand, company } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: `How ${brand.name} collects, uses, shares and protects the personal data of passengers, drivers and website visitors.`,
  path: "/privacy",
  keywords: ["MTUK privacy policy", "MTUK data deletion", "MTUK Nagar Ride privacy"],
});

const mail = <a href={`mailto:${brand.email}`}>{brand.email}</a>;

const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <>
        <p>
          {brand.name} is run by <strong>{company}</strong>, {legalPlace}. This policy covers the {brand.name} passenger
          app, the MTUK Captain driver app, and this website. In this policy, &quot;we&quot; and &quot;us&quot; mean{" "}
          {company}, and &quot;you&quot; means a passenger, a driver partner, or a visitor.
        </p>
        <p>We handle personal data in line with Indian law, including the Digital Personal Data Protection Act, 2023 and the Information Technology Act, 2000.</p>
      </>
    ),
  },
  {
    id: "what-we-collect",
    title: "What we collect",
    body: (
      <>
        <p>
          <strong>Passengers:</strong>
        </p>
        <ul>
          <li>Name, mobile number, email and app password (the password is stored only in hashed form).</li>
          <li>Pickup and drop places, ride type, seats, fare and ride history.</li>
          <li>Your location while the app is open, to set the pickup and show nearby e-rickshaws.</li>
          <li>An optional profile photo.</li>
        </ul>
        <p>
          <strong>Driver partners:</strong>
        </p>
        <ul>
          <li>Name, mobile number, email, full address, city and pincode.</li>
          <li>A live photo (selfie) taken during the application.</li>
          <li>The last 4 digits of your Aadhaar number. We do not store the full Aadhaar number.</li>
          <li>Driving licence number and validity, vehicle registration number and model.</li>
          <li>Documents you choose to upload: Aadhaar card front and back, driving licence, vehicle photo.</li>
          <li>Your live location while you are online or on a trip, including when the app is closed or in the background (a notification is shown the whole time). Go offline to stop it.</li>
          <li>Trips, fares collected and online hours.</li>
        </ul>
        <p>
          <strong>Everyone:</strong> messages you send us through the contact form, WhatsApp, phone or email; a device
          token for push notifications; and basic technical data (device type, app version, error logs) that keeps the
          service running.
        </p>
      </>
    ),
  },
  {
    id: "how-we-use",
    title: "How we use your data",
    body: (
      <ul>
        <li>To book, match, run and complete rides, and to show the fare before you book.</li>
        <li>To verify drivers before they can take any ride.</li>
        <li>To send ride alerts, OTPs and service messages.</li>
        <li>For safety: SOS alerts, trip sharing, and checking complaints or incidents.</li>
        <li>To answer your questions and resolve disputes.</li>
        <li>To improve the service, for example by studying demand in different areas.</li>
        <li>To follow the law and respond to lawful requests from authorities.</li>
      </ul>
    ),
  },
  {
    id: "sharing",
    title: "Who we share it with",
    body: (
      <>
        <p>We do not sell your personal data. We share it only as needed to run the service:</p>
        <ul>
          <li>
            <strong>Between passenger and driver:</strong> the driver sees the passenger&apos;s name, pickup and drop. The
            passenger sees the driver&apos;s name, photo, vehicle number and live location during the ride.
          </li>
          <li>
            <strong>Traffic police:</strong> while a driver is online, their live location may be shared with local traffic
            police for safety and traffic management.
          </li>
          <li>
            <strong>People you choose:</strong> when you share a trip link or use SOS, the people you send it to can see
            your live trip.
          </li>
          <li>
            <strong>Service providers:</strong> companies that host our database and files (Supabase), send notifications,
            and show maps (Google Maps). They process data only for us.
          </li>
          <li>
            <strong>Authorities:</strong> when the law requires it, or to protect someone&apos;s safety.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "location",
    title: "Location and permissions",
    body: (
      <>
        <p>
          The apps ask for <strong>location</strong> (to find pickups and track rides) and{" "}
          <strong>notifications</strong> (for ride alerts). The driver app also uses the <strong>camera</strong> on this
          website for the live photo. You can turn permissions off in your phone settings, but booking or taking rides
          will not work without location.
          The passenger app can also use the <strong>microphone</strong>, only when you tap the mic to say a place name.
          Your phone&apos;s speech service turns it into text; MTUK does not record, store or share any audio.
        </p>
      </>
    ),
  },
  {
    id: "storage",
    title: "How we keep it safe and for how long",
    body: (
      <>
        <p>
          Data is stored on secure cloud servers. Driver documents are kept in private storage that only MTUK admins can
          open. Access is limited to staff who need it, and admin actions are logged.
        </p>
        <p>
          We keep account data while your account is active. Ride records may be kept for up to 3 years for safety,
          dispute and tax reasons, or longer if the law requires. Rejected driver applications and their documents are
          deleted within 6 months.
        </p>
      </>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights",
    body: (
      <ul>
        <li>See the personal data we hold about you.</li>
        <li>Correct data that is wrong or out of date.</li>
        <li>Withdraw consent and ask us to delete your data.</li>
        <li>Raise a complaint with our grievance contact (below).</li>
      </ul>
    ),
  },
  {
    id: "delete-account",
    title: "Delete your account",
    body: (
      <>
        <p>To delete your passenger or driver account and its personal data:</p>
        <ul>
          <li>
            In the MTUK Nagar Ride or MTUK Captain app: open <strong>Profile</strong> and tap{" "}
            <strong>Delete my account</strong>, or
          </li>
          <li>
            Email {mail} from your registered email with the subject &quot;Delete my account&quot;, or call / WhatsApp +91{" "}
            {brand.phone} from your registered number.
          </li>
          <li>We confirm the request and delete the account within 30 days.</li>
          <li>Some ride and payment records may be kept as described above, where the law requires it.</li>
        </ul>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        You must be 18 or older to create an account. Children may ride with an adult who books the trip. We do not
        knowingly collect data from children.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes and grievances",
    body: (
      <>
        <p>
          We may update this policy. The date at the top shows the latest version, and we will tell you in the app about
          important changes.
        </p>
        <p>
          <strong>Grievance contact:</strong> {company}, {mail}, +91 {brand.phone}. We reply within 7 days and try to solve
          complaints within 30 days. See also our <Link href="/terms">Terms &amp; Conditions</Link>.
        </p>
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      updated={LEGAL_UPDATED}
      intro={
        <p>
          Your trust matters to us. This page explains, in plain language, what data {brand.name} collects, why, who sees
          it, and how you can control or delete it.
        </p>
      }
      sections={sections}
    />
  );
}
