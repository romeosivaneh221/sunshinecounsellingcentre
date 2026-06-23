import { createFileRoute, Link } from "@tanstack/react-router";
import { Sun, ArrowLeft } from "lucide-react";
import sunLogo from "@/assets/sun-logo.png";
import heroBg from "@/assets/sunshine-3.jpg";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Sunshine Counselling Center" },
      {
        name: "description",
        content:
          "How Sunshine Counselling Center collects, uses, and protects your information when you book a session with Mrs Tilaga.",
      },
      { property: "og:title", content: "Privacy Policy — Sunshine Counselling Center" },
      { property: "og:url", content: "https://sunshinecounsellingcentre.lovable.app/privacy" },
    ],
    links: [
      { rel: "canonical", href: "https://sunshinecounsellingcentre.lovable.app/privacy" },
    ],
  }),
  component: PrivacyPage,
});

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="glass-card rounded-3xl p-7 sm:p-9 animate-float-up">
      <h2 className="font-display text-2xl sm:text-3xl text-foreground mb-3">{title}</h2>
      <div className="text-[15px] leading-relaxed text-foreground/80 space-y-3">{children}</div>
    </section>
  );
}

function PrivacyPage() {
  const updated = "June 2026";
  return (
    <div className="min-h-screen relative overflow-hidden">
      <img
        src={heroBg}
        alt=""
        aria-hidden
        className="absolute inset-0 h-full w-full object-cover opacity-60"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/85 to-background" />

      <nav className="relative z-10 flex items-center justify-between px-6 sm:px-12 py-6">
        <Link to="/" className="flex items-center gap-3">
          <img src={sunLogo} alt="Sunshine logo" className="h-10 w-10" width={40} height={40} />
          <span className="font-display text-xl tracking-tight">Sunshine Counselling Center</span>
        </Link>
        <Link to="/" className="text-sm text-foreground/70 hover:text-foreground story-link inline-flex items-center gap-1.5">
          <ArrowLeft className="h-4 w-4" /> Back home
        </Link>
      </nav>

      <main className="relative z-10 px-6 sm:px-12 pb-24 max-w-3xl mx-auto">
        <header className="text-center mt-8 mb-12 animate-float-up">
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-primary mb-4">
            <Sun className="h-3.5 w-3.5" /> Held with care
          </p>
          <h1 className="font-display text-5xl sm:text-6xl tracking-tight mb-4">
            Privacy <span className="gradient-text">Policy</span>
          </h1>
          <p className="text-sm text-muted-foreground">Last updated: {updated}</p>
        </header>

        <div className="space-y-5">
          <Section title="Our promise">
            <p>
              Sunshine Counselling Center is a sanctuary. What you share with Mrs Tilaga — in a
              booking form or in a session — is treated with discretion, warmth, and the
              confidentiality your healing deserves.
            </p>
          </Section>

          <Section title="What we collect">
            <p>When you book a session, we collect only what we need to hold space for you:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Your name, email address, phone number and address.</li>
              <li>The session type you choose (individual, couple, group, or custom).</li>
              <li>Your preferred date and time, and any notes you share with us.</li>
              <li>Basic technical information (device, browser, anonymised usage) to keep the site safe and gentle.</li>
            </ul>
          </Section>

          <Section title="How we use your information">
            <ul className="list-disc pl-5 space-y-1.5">
              <li>To confirm, schedule, and follow up on your counselling sessions.</li>
              <li>To respond to questions you send us directly.</li>
              <li>To improve the safety, performance, and clarity of this website.</li>
            </ul>
            <p>We do not sell your information. Ever.</p>
          </Section>

          <Section title="Cookies">
            <p>
              We use a small set of cookies and similar storage on this site:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Essential</strong> — required for the booking flow, sign-in, and security.
                These cannot be switched off.
              </li>
              <li>
                <strong>Preferences</strong> — remember your cookie choice so we don't ask again.
              </li>
              <li>
                <strong>Analytics (optional)</strong> — anonymised insight into how the site is used,
                only if you select "Accept all".
              </li>
            </ul>
            <p>
              You can change your choice anytime by clearing this site's storage in your browser
              settings.
            </p>
          </Section>

          <Section title="How we keep it safe">
            <p>
              Your information is stored on secure, encrypted infrastructure with strict access
              controls. Only authorised counselling staff may view booking details, and only to
              serve you.
            </p>
          </Section>

          <Section title="Sharing">
            <p>
              We share information only with trusted service providers who help us run the site
              (hosting, database, email), all bound by confidentiality. We may disclose information
              if required by law or to protect someone's safety.
            </p>
          </Section>

          <Section title="Your rights">
            <p>You can ask us at any time to:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>See the information we hold about you.</li>
              <li>Correct anything that is wrong.</li>
              <li>Delete your booking and personal information.</li>
              <li>Withdraw a previously given consent.</li>
            </ul>
          </Section>

          <Section title="Children">
            <p>
              Sessions are arranged with adults. For anyone under 18, please book with a parent or
              guardian's consent.
            </p>
          </Section>

          <Section title="Get in touch">
            <p>
              For any privacy questions, please reach out through the booking page and mark your
              message "Privacy". We'll respond with the care you'd expect.
            </p>
          </Section>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-12">
          This policy may be updated to reflect improvements. We'll always show the latest date above.
        </p>
      </main>
    </div>
  );
}
