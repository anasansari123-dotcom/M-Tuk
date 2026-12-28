import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/site/legal-page";
import { legalPlace, PRIVACY_UPDATED, PRIVACY_VERSION } from "@/lib/legal";
import { brand, company } from "@/lib/site";
import { pageMetadata, siteUrl } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: `How ${brand.name} collects, uses, shares and protects the personal data of passengers, drivers and website visitors.`,
  path: "/privacy",
  keywords: ["MTUK privacy policy", "MTUK data deletion", "MTUK Nagar Ride privacy"],
});

const mail = <a href={`mailto:${brand.email}`}>{brand.email}</a>;
const phone = <a href={`tel:${brand.phoneIntl}`}>+91 {brand.phone}</a>;

// This page must describe what the apps, website and backend really do (Google Play checks it
// against the Data Safety form). Update it when a feature changes what is collected or shared.
// The apps link to #location and #delete-account: keep those ids.
const sections: LegalSection[] = [
  {
    id: "introduction",
    title: "Introduction",
    body: (
      <>
        <p>
          {brand.name} (&quot;M-TUK&quot;, &quot;MTUK&quot;, &quot;Platform&quot;, &quot;we&quot;, &quot;our&quot; or
          &quot;us&quot;) is a local mobility platform that connects customers with independent e-rickshaw drivers. It is
          operated by <strong>{company}</strong>, {legalPlace}.
        </p>
        <p>
          This Privacy Policy explains how we collect, use, store, share and protect personal information when you use our
          apps, website and related services. By using the Platform, you acknowledge that you have read and understood this
          policy.
        </p>
      </>
    ),
  },
  {
    id: "scope",
    title: "Who this policy applies to",
    body: (
      <>
        <ul>
          <li>Customers using the {brand.name} app or booking on this website.</li>
          <li>Drivers using the MTUK Captain app, and people applying to become a driver partner.</li>
          <li>Visitors to this website.</li>
          <li>Anyone who contacts us for support or other services.</li>
        </ul>
        <p>It covers information you give us directly and information created when you use our services.</p>
      </>
    ),
  },
  {
    id: "definitions",
    title: "Definitions",
    body: (
      <ul>
        <li>
          <strong>Customer</strong> (or passenger): a person who uses MTUK to search for or book a ride.
        </li>
        <li>
          <strong>Driver</strong> (or captain): an independent transport provider registered, or applying to register, on
          MTUK.
        </li>
        <li>
          <strong>Personal information:</strong> information that identifies or relates to an identifiable person.
        </li>
        <li>
          <strong>Location information:</strong> GPS location, and pickup and drop places you type or select.
        </li>
        <li>
          <strong>Platform:</strong> the {brand.name} app, the MTUK Captain app, this website and related services.
        </li>
        <li>
          <strong>Service providers:</strong> other companies that help us run the Platform, such as hosting, maps and
          notifications.
        </li>
      </ul>
    ),
  },
  {
    id: "what-we-collect",
    title: "Information we collect",
    body: (
      <>
        <h3>4.1 Customer information</h3>
        <ul>
          <li>Name, mobile number and email address.</li>
          <li>Login information. Passwords are stored only in hashed form.</li>
          <li>A profile photo, if you add one.</li>
          <li>Pickup and drop places, ride type, seats, fare and ride history.</li>
          <li>Ratings, feedback and support messages.</li>
        </ul>
        <h3>4.2 Driver information</h3>
        <ul>
          <li>Name, mobile number, email, full address, city and pincode.</li>
          <li>A live photo (selfie) taken during the application.</li>
          <li>Driving licence number and validity, vehicle registration number and vehicle model.</li>
          <li>The last 4 digits of your Aadhaar number. We do not store the full number you type in the form.</li>
          <li>
            Documents you choose to upload: Aadhaar card front and back, driving licence and vehicle photo. An uploaded
            Aadhaar image shows whatever is printed on the card.
          </li>
          <li>Verification status, online hours, trips, fares and ratings.</li>
        </ul>
        <h3>4.3 Location information</h3>
        <p>
          Current GPS location when you allow it, pickup and drop places you enter, and driver location while online or on a
          trip. See <a href="#location">Location services and permissions</a>.
        </p>
        <h3>4.4 Device and technical information</h3>
        <p>
          Device type, operating system, app version, IP address, a device token for push notifications, and error and
          server logs that keep the service running.
        </p>
        <h3>4.5 Payment information</h3>
        <p>
          Rides are paid in cash directly to the driver. We record the ride fare, but we do not collect card details, UPI
          PINs, bank account details or banking passwords. If we add online payments, an authorised payment provider will
          process them and we will update this policy first.
        </p>
        <h3>4.6 Communication information</h3>
        <p>Details you send through the contact form, WhatsApp, phone or email, including complaints and feedback.</p>
      </>
    ),
  },
  {
    id: "how-we-collect",
    title: "How we collect information",
    body: (
      <ul>
        <li>Directly from you, when you register, edit your profile or enter a pickup or drop.</li>
        <li>When you book, accept, take or rate a ride.</li>
        <li>Through GPS and other device permissions you allow.</li>
        <li>From driver applications and document uploads.</li>
        <li>When you contact support.</li>
        <li>From technical logs created when the apps and website are used.</li>
      </ul>
    ),
  },
  {
    id: "how-we-use",
    title: "Why we use your information",
    body: (
      <>
        <ul>
          <li>To create and manage accounts.</li>
          <li>To connect customers with nearby drivers, and to book, run and complete rides.</li>
          <li>To set pickup and drop places, show maps and calculate fares.</li>
          <li>To send OTPs, ride alerts and service messages.</li>
          <li>To verify drivers and vehicles before they can take rides.</li>
          <li>For safety: SOS alerts, trip sharing, and checking complaints or incidents.</li>
          <li>To prevent fraud, misuse and unauthorised access.</li>
          <li>To give support and resolve complaints and disputes.</li>
          <li>To improve the service, for example by studying demand in different areas.</li>
          <li>To keep operational, financial and legal records, and follow the law.</li>
        </ul>
        <p>
          We do not use personal information for unrelated purposes without your consent or another legal basis, where the
          law requires one.
        </p>
      </>
    ),
  },
  {
    id: "location",
    title: "Location services and permissions",
    body: (
      <>
        <h3>7.1 Customer location</h3>
        <p>
          We use your location while the app or booking page is open, to set your pickup and show nearby e-rickshaws. You can
          also enter the pickup and drop yourself. The passenger app does not collect location in the background.
        </p>
        <h3>7.2 Driver location</h3>
        <p>
          The MTUK Captain app collects a driver&apos;s live location while the driver is <strong>online or on a trip</strong>,{" "}
          <strong>including when the app is closed or not in use</strong>. It is used to send nearby ride requests, show the
          passenger where the driver is, and track trips. A notification is shown the whole time. Going offline stops it.
        </p>
        <h3>7.3 Your choices and other permissions</h3>
        <ul>
          <li>
            <strong>Location:</strong> you can turn it off in your phone settings, but some features, such as going online as
            a driver, will not work without it.
          </li>
          <li>
            <strong>Notifications:</strong> used for ride alerts and updates.
          </li>
          <li>
            <strong>Camera:</strong> used for the driver&apos;s live photo and documents during the application.
          </li>
          <li>
            <strong>Microphone</strong> (passenger app, optional): used only when you tap the mic to say a place name. Your
            phone&apos;s speech service turns it into text. MTUK does not record, store or share the audio.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Who we share information with",
    body: (
      <>
        <p>We do not sell your personal information. We share it only where needed and allowed by law:</p>
        <ul>
          <li>
            <strong>Customers and drivers:</strong> the driver sees the passenger&apos;s name, mobile number, pickup and
            drop. The passenger sees the driver&apos;s name, mobile number, vehicle details and live location during
            the ride.
          </li>
          <li>
            <strong>Traffic police:</strong> while a driver is online, their live location may be shared with local traffic
            police for safety and traffic management.
          </li>
          <li>
            <strong>People you choose:</strong> when you share a trip or use SOS, the people you send it to can see the
            details you share.
          </li>
          <li>
            <strong>Technology providers:</strong> companies that provide our database, file storage and hosting (such as
            Supabase), maps and place search (Google Maps), and push notifications (Expo and Google Firebase).
          </li>
          <li>
            <strong>Verification and legal authorities:</strong> where needed to verify a driver or vehicle, to follow the
            law, a court order or a lawful government request, or to protect someone&apos;s safety.
          </li>
          <li>
            <strong>Business transfers:</strong> if the Platform is reorganised, transferred or acquired, information may be
            transferred with appropriate safeguards and as the law requires.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "security",
    title: "Data security",
    body: (
      <>
        <p>We use reasonable technical and organisational safeguards, including:</p>
        <ul>
          <li>Encrypted connections (HTTPS) between the apps, website and our servers.</li>
          <li>Sign-in checks and access limited to people who need it.</li>
          <li>Private storage for driver documents, which only MTUK admins can open.</li>
          <li>Logs of admin actions.</li>
        </ul>
        <p>
          No digital platform can guarantee absolute security. Keep your password and OTPs private, and tell us at once if
          you think someone else has used your account.
        </p>
      </>
    ),
  },
  {
    id: "storage",
    title: "How long we keep information",
    body: (
      <>
        <p>We keep personal information only as long as reasonably necessary for the purposes in this policy:</p>
        <ul>
          <li>
            <strong>Account data:</strong> while your account is active.
          </li>
          <li>
            <strong>Ride records:</strong> up to 3 years for safety, dispute and tax reasons, or longer if the law requires.
          </li>
          <li>
            <strong>Rejected driver applications and documents:</strong> deleted within 6 months.
          </li>
        </ul>
        <p>When information is no longer needed, we delete it or make it anonymous.</p>
      </>
    ),
  },
  {
    id: "delete-account",
    title: "Delete your account and data",
    body: (
      <>
        <p>To delete your passenger or driver account and its personal data:</p>
        <ul>
          <li>
            In the {brand.name} or MTUK Captain app, open <strong>Profile</strong> and tap <strong>Delete my account</strong>,
            or
          </li>
          <li>
            Email {mail} from your registered email with the subject &quot;Delete my account&quot;, or call / WhatsApp {phone}{" "}
            from your registered number.
          </li>
        </ul>
        <p>
          We confirm the request and delete the account within 30 days. Some records may be kept where needed for legal
          compliance, financial records, disputes or fraud prevention. They are used only for that purpose and kept only for
          the required period.
        </p>
      </>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights",
    body: (
      <>
        <p>Subject to applicable law, you may:</p>
        <ul>
          <li>Ask what personal information we hold about you and how we use it.</li>
          <li>Correct, complete or update your information.</li>
          <li>Ask us to delete your information.</li>
          <li>Withdraw consent, where we rely on your consent.</li>
          <li>Raise a grievance about your personal information.</li>
          <li>Nominate another person to use your rights, where the law provides for it.</li>
        </ul>
        <p>
          To make a request, use the <a href="#grievance">grievance and privacy contact</a> below.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and similar technologies",
    body: (
      <p>
        This website uses cookies and browser storage to keep you signed in, keep the site secure and remember preferences.
        We do not use advertising cookies. Google Maps may use its own cookies or storage when a map is shown. You can block
        or clear cookies in your browser settings, but sign-in and booking may then stop working.
      </p>
    ),
  },
  {
    id: "communications",
    title: "Messages and notifications",
    body: (
      <p>
        We may contact you by push notification, in-app message, email, phone, SMS or WhatsApp about account verification,
        bookings, ride updates, security, support and important policy changes. These service messages may be necessary to
        run the Platform. We send promotional messages only as consent and communication rules allow.
      </p>
    ),
  },
  {
    id: "children",
    title: "Children's privacy",
    body: (
      <p>
        You must be 18 or older to create an account. Children may ride with an adult who books the trip. We do not knowingly
        collect personal information from children. If you believe a child has given us information, contact us and we will
        take appropriate steps, including deleting it.
      </p>
    ),
  },
  {
    id: "third-parties",
    title: "Third-party websites and services",
    body: (
      <p>
        The Platform links to or uses services run by others, such as Google Maps, WhatsApp, Facebook and Instagram. They have
        their own terms and privacy policies, and we do not control their privacy practices. Please read their policies
        before using them.
      </p>
    ),
  },
  {
    id: "data-breach",
    title: "Personal data breaches",
    body: (
      <>
        <p>If a personal data breach happens, we will act as the law requires. This may include:</p>
        <ul>
          <li>Investigating the incident and limiting its impact.</li>
          <li>Fixing the security problem.</li>
          <li>Informing affected people and the relevant authorities where the law requires it.</li>
          <li>Keeping records of the incident.</li>
        </ul>
      </>
    ),
  },
  {
    id: "international",
    title: "Processing outside India",
    body: (
      <p>
        Some of our technology providers may process information on servers outside India. Where this happens, we follow the
        applicable legal requirements and restrictions and take appropriate steps to protect your information.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        We may update this policy when our features, business, technology or legal duties change. The latest version will
        always be on this page with its version and date, and we will tell you in the app about important changes.
      </p>
    ),
  },
  {
    id: "grievance",
    title: "Grievance and privacy contact",
    body: (
      <>
        <p>
          Contact us about account access, correction, deletion, privacy concerns, unauthorised use of your information or any
          other complaint:
        </p>
        <ul>
          <li>
            <strong>Platform:</strong> {brand.name} (M-TUK)
          </li>
          <li>
            <strong>Operator:</strong> {company}
          </li>
          <li>
            <strong>Email:</strong> {mail}
          </li>
          <li>
            <strong>Phone:</strong> {phone} ({brand.hours})
          </li>
          <li>
            <strong>Location:</strong> {legalPlace}
          </li>
          <li>
            <strong>Website:</strong> <a href={siteUrl}>{siteUrl.replace(/^https?:\/\//, "")}</a>
          </li>
        </ul>
        <p>
          We reply within 7 days and try to solve complaints within 30 days, or sooner where the law requires it.
        </p>
      </>
    ),
  },
  {
    id: "law",
    title: "Governing law",
    body: (
      <>
        <p>This policy is governed by the laws of India, including, wherever applicable:</p>
        <ul>
          <li>Information Technology Act, 2000.</li>
          <li>Digital Personal Data Protection Act, 2023, and its rules, as they come into force.</li>
          <li>Consumer Protection Act, 2019.</li>
          <li>Consumer Protection (E-Commerce) Rules, 2020.</li>
          <li>Motor vehicle and transport regulations.</li>
        </ul>
        <p>Disputes about this policy are subject to the competent courts in India, as applicable law allows.</p>
      </>
    ),
  },
  {
    id: "commitment",
    title: "Our privacy commitment",
    body: (
      <p>
        We aim to be open about what we collect and why, and to protect the information customers and drivers trust us with.
        Please also read our <Link href="/terms">Terms &amp; Conditions</Link>.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      updated={`${PRIVACY_UPDATED} · Version ${PRIVACY_VERSION}`}
      intro={
        <p>
          Your trust matters to us. This page explains, in plain language, what data {brand.name} collects, why, who sees
          it, and how you can control or delete it. It is effective from {PRIVACY_UPDATED}.
        </p>
      }
      sections={sections}
    />
  );
}
