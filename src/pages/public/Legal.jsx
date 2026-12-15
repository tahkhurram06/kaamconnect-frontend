import { Link } from "react-router-dom";
import { Head } from "../../components/ui.jsx";
import { SITE } from "../../data/site.js";

const UPDATED = "15 December 2026";

const Doc = ({ eyebrow, title, intro, children }) => (
  <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
    <Head eyebrow={eyebrow} title={title} sub={intro} />
    <p className="-mt-4 mb-8 text-xs text-muted">Last updated: {UPDATED}</p>
    <div className="grid gap-8">{children}</div>
  </div>
);

const Section = ({ title, children }) => (
  <section>
    <h2 className="text-lg font-extrabold">{title}</h2>
    <div className="mt-2 grid gap-2 text-sm leading-relaxed text-muted">{children}</div>
  </section>
);

const List = ({ items }) => (
  <ul className="grid list-disc gap-1 pl-5">
    {items.map((t) => (
      <li key={t}>{t}</li>
    ))}
  </ul>
);

const ContactLine = () => (
  <p>
    Questions about this page, or a request about your data? Write to us on the{" "}
    <Link to="/contact" className="font-bold text-brand">
      Contact page
    </Link>
    {SITE.email && (
      <>
        {" "}or email{" "}
        <a href={`mailto:${SITE.email}`} className="font-bold text-brand">
          {SITE.email}
        </a>
      </>
    )}
    .
  </p>
);

export function Privacy() {
  return (
    <Doc
      eyebrow="Privacy Policy"
      title="How KaamConnect handles your information"
      intro="KaamConnect is a house-shifting service in beta, launching in Karachi. This page explains what we collect, why, and who can see it."
    >
      <Section title="What we collect">
        <p>
          <b className="text-ink">Everyone:</b> name, email address, mobile number,
          password (stored only in scrambled, hashed form), and optionally a home
          address, gender and profile photo.
        </p>
        <p>
          <b className="text-ink">Customers:</b> pickup and destination addresses
          (including locations you pick on the map), floors, moving dates, the
          items you list for QR tracking, price estimates, ratings and comments,
          damage reports with photos, and complaints you send us.
        </p>
        <p>
          <b className="text-ink">Crew members and drivers:</b> to get verified you
          submit your full name, CNIC number, photos of the front and back of your
          CNIC, a selfie (crew) or vehicle photo (drivers), home address, and for
          drivers a driving licence number, vehicle registration and vehicle type.
          While a job is in progress, a driver&apos;s phone shares its live GPS
          location so the customer can follow the move.
        </p>
        <p>
          <b className="text-ink">Contact form:</b> the name, email and message you
          send us.
        </p>
      </Section>

      <Section title="Why we use it">
        <List
          items={[
            "To create your account and let you log in.",
            "To run bookings: confirm them, assign a team, show progress and track items.",
            "To check that crew members and drivers are who they say they are before they accept jobs.",
            "To send you updates about your bookings (in the app and, when switched on, on WhatsApp).",
            "To reset your password, answer your messages and look into complaints and damage reports.",
            "To find and fix errors and keep the service safe.",
          ]}
        />
        <p>We do not sell your information and we do not use it for advertising.</p>
      </Section>

      <Section title="Who can see it">
        <List
          items={[
            "A customer and the crew and driver assigned to their booking can see each other's name and phone number for that job, so they can coordinate.",
            "While a job is in progress, the customer can see the driver's live location on a map.",
            "Verification documents (CNIC photos, selfie, licence and vehicle details) are visible to you and to our admin team only. They are reviewed manually and are not checked against any government database.",
            "A rating and comment you receive is shown to you, and our team can see all ratings.",
            "Our admin team can see accounts, bookings, complaints and messages as needed to run the service.",
          ]}
        />
      </Section>

      <Section title="Services we rely on">
        <p>
          We use these providers to run KaamConnect, and they handle your data on
          our behalf. Some are optional and only used once switched on.
        </p>
        <List
          items={[
            "Neon: database that stores your account and booking records.",
            "Railway and Vercel: hosting for the server and the website.",
            "Mapbox: map display and address search (the places you search for and pick are sent to Mapbox).",
            "Resend: delivers password-reset emails.",
            "WhatsApp (Meta): when enabled, sends booking updates to the phone number on your account as a WhatsApp message. We share the message text and your phone number with Meta to deliver it. WhatsApp is run by Meta and has its own privacy terms.",
            "Sentry: records technical error reports so we can fix bugs.",
          ]}
        />
      </Section>

      <Section title="How long we keep it">
        <p>
          We keep your information while your account is active. Booking, complaint
          and damage records may be kept after that where we need them to settle a
          dispute or keep the service safe. You can delete your account yourself
          from your Profile page. That removes your name, phone, address, photo,
          saved addresses and any ID documents you uploaded, and locks the
          account for good. Finished bookings, reviews and complaints stay in our
          records without your personal details, because other people's records
          depend on them. You cannot delete while you have bookings or jobs in
          progress.
        </p>
      </Section>

      <Section title="Keeping it safe">
        <p>
          Passwords are hashed, the site uses an encrypted (HTTPS) connection, and
          access to verification documents is limited to our admin team. No online
          service is perfectly secure, and the service is still in beta, so please
          use a strong, unique password and tell us straight away if you think your
          account has been misused.
        </p>
      </Section>

      <Section title="Your choices">
        <p>
          You can edit your name, phone, address and photo from your profile, and
          remove saved addresses. You can ask us for a copy of your information, to
          correct it, or to delete it (or use the delete button on your Profile page).
        </p>
      </Section>

      <Section title="Children">
        <p>KaamConnect is for people aged 18 and over.</p>
      </Section>

      <Section title="Changes">
        <p>
          If we change this policy we will update the date above, and will take
          reasonable steps to let you know about significant changes.
        </p>
        <ContactLine />
      </Section>
    </Doc>
  );
}

export function Terms() {
  return (
    <Doc
      eyebrow="Terms of Service"
      title="The rules for using KaamConnect"
      intro="By creating an account or making a booking you agree to these terms. KaamConnect is in beta, so some things may change."
    >
      <Section title="What KaamConnect is">
        <p>
          KaamConnect is a platform that connects customers who are moving house
          with crew members and drivers, and helps track items during the move.
          Crew members and drivers are independent partners, not KaamConnect
          employees. Our team reviews each partner&apos;s documents before they can
          accept jobs, but we cannot guarantee the conduct of any individual or how
          every job will turn out.
        </p>
      </Section>

      <Section title="Your account">
        <List
          items={[
            "You must be 18 or over and give us accurate details.",
            "Keep your password private. You are responsible for what happens under your account.",
            "One person, one account. Tell us if you think someone else is using yours.",
            "We may suspend or block accounts that break these terms or put others at risk.",
          ]}
        />
      </Section>

      <Section title="Bookings and prices">
        <p>
          Prices shown in the app are estimates based on house size, services,
          distance and vehicle, and include the platform fee shown at booking. If
          the job turns out different from what was booked (for example more
          items or a longer distance), the price may change. Agree any change
          with the crew or driver before they start, and contact us if you are
          unsure.
        </p>
        <p>
          A booking moves through Pending, Confirmed, Assigned, In Progress and
          Completed. We may decline or cancel a booking, for example if we cannot
          assign a team.
        </p>
      </Section>

      <Section title="Payment">
        <p>
          KaamConnect does not currently take payments online. You pay the crew
          or driver directly when the job is complete (for example in cash, or by
          JazzCash, Easypaisa or bank transfer), and the partner marks the job as
          paid in the app. Keep your receipt or transfer record.
        </p>
      </Section>

      <Section title="Cancelling">
        <p>
          You can cancel a booking from the app until the move has started, even
          after a partner has accepted it. Please cancel as early as you can,
          because crew and drivers set aside their day for your job. We may
          introduce cancellation fees in future and will tell you before we do.
        </p>
      </Section>

      <Section title="Customer responsibilities">
        <List
          items={[
            "Give correct addresses, floors, dates and item lists.",
            "Make sure someone can give access at pickup and delivery.",
            "Do not ask the team to move illegal or dangerous goods.",
            "Keep cash, jewellery, important documents and other irreplaceable valuables with you rather than in the move.",
          ]}
        />
      </Section>

      <Section title="Crew member and driver responsibilities">
        <List
          items={[
            "Submit only genuine documents and keep your details up to date.",
            "Only accept jobs you intend to do, arrive on time, and handle customers' belongings with care.",
            "Update job status honestly, and turn on location sharing during a job as the app asks.",
            "Treat customers and colleagues with respect.",
          ]}
        />
      </Section>

      <Section title="Damage and complaints">
        <p>
          If an item is damaged or missing, report it from the item card in the app
          with photos, or raise a complaint from Help &amp; Support. Our team reviews
          every report and will try to help resolve it. Whether any compensation is
          due depends on what happened, and we cannot promise a particular outcome.
        </p>
      </Section>

      <Section title="Things you must not do">
        <List
          items={[
            "Use KaamConnect for anything unlawful, or to harass or threaten anyone.",
            "Post false reviews or false damage reports.",
            "Submit fake or someone else's documents.",
            "Try to break, overload or get around the security of the service.",
          ]}
        />
      </Section>

      <Section title="Our responsibility">
        <p>
          KaamConnect is a beta service provided &quot;as is&quot;. To the extent the
          law allows, we are not liable for indirect or consequential losses, or
          for what a customer or partner does or fails to do. Nothing in these terms
          limits any right you have under law that cannot be limited.
        </p>
      </Section>

      <Section title="Changes and governing law">
        <p>
          We may update these terms as the service grows; the date above shows the
          latest version, and continuing to use KaamConnect means you accept the
          update. These terms are governed by the laws of Pakistan, and disputes
          are handled by the courts of Karachi.
        </p>
        <p>
          Our handling of your personal information is described in the{" "}
          <Link to="/privacy" className="font-bold text-brand">
            Privacy Policy
          </Link>
          .
        </p>
        <ContactLine />
      </Section>
    </Doc>
  );
}
