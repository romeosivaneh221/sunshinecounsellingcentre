import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Sun, Heart, Users, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BookingFlow } from "@/components/BookingFlow";
import sunLogo from "@/assets/sun-logo.png";
import heroBg from "@/assets/sunshine-1.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sunshine Counselling Center — Book a session with Mrs Tilaga" },
      { name: "description", content: "A calm, sunlit space for healing. Book individual, couple, group, or custom counselling sessions with Mrs Tilaga." },
      { property: "og:title", content: "Sunshine Counselling Center" },
      { property: "og:description", content: "Book a counselling session with Mrs Tilaga at Sunshine Counselling Center." },
    ],
  }),
  component: Index,
});

function Index() {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Hero background */}
      <img
        src={heroBg}
        alt="Warm sunrise sky"
        className="absolute inset-0 h-full w-full object-cover animate-ken-burns"
        width={1920}
        height={1280}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/55 to-background" />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 sm:px-12 py-6 animate-float-up">
        <Link to="/" className="flex items-center gap-3">
          <img src={sunLogo} alt="Sunshine logo" className="h-10 w-10 animate-float-soft" width={40} height={40} />
          <span className="font-display text-xl tracking-tight">Sunshine Counselling Center</span>
        </Link>
        <Link
          to="/auth"
          className="text-sm text-foreground/70 hover:text-foreground transition-colors story-link"
        >
          Counselor sign in
        </Link>
      </nav>

      {/* Hero */}
      <section className="relative z-10 px-6 sm:px-12 pt-16 sm:pt-24 pb-32 max-w-6xl mx-auto">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-primary mb-6 animate-float-up">
            <Sparkles className="h-3.5 w-3.5" /> Where light meets healing
          </p>
          <h1 className="font-display text-5xl sm:text-7xl leading-[1.05] tracking-tight mb-6 animate-float-up delay-100">
            A gentle space, <span className="gradient-text">held in sunshine.</span>
          </h1>
          <p className="text-lg sm:text-xl text-foreground/75 max-w-2xl mb-10 animate-float-up delay-200">
            Personalised counselling sessions with Mrs Tilaga — for individuals, couples and groups.
            Tell us what you need, choose your time, and step into the light.
          </p>
          <div className="flex flex-wrap items-center gap-4 animate-float-up delay-300">
            <Button
              onClick={() => setOpen(true)}
              className="btn-hero rounded-full h-14 px-9 text-base"
            >
              <Sun className="mr-2 h-5 w-5" /> Book a session
            </Button>
            <a href="#what-we-offer" className="text-sm text-foreground/70 hover:text-foreground story-link">
              What we offer
            </a>
          </div>
        </div>
      </section>

      {/* Offerings */}
      <section id="what-we-offer" className="relative z-10 px-6 sm:px-12 pb-32 max-w-6xl mx-auto">
        <div className="grid sm:grid-cols-3 gap-5">
          {[
            { icon: Heart, title: "Individual", sub: "Individu", desc: "One-to-one space to listen, untangle, and grow." },
            { icon: Users, title: "Couple", sub: "Berpasangan", desc: "Reconnect, repair, and learn together." },
            { icon: Sparkles, title: "Group", sub: "Kelompok", desc: "Shared healing in small, safe circles." },
          ].map((c, i) => (
            <div
              key={c.title}
              className="glass-card rounded-3xl p-7 transition-all duration-700 hover:-translate-y-1 hover:shadow-[var(--shadow-glow)] animate-float-up"
              style={{ animationDelay: `${300 + i * 120}ms` }}
            >
              <c.icon className="h-7 w-7 text-primary mb-4" />
              <h3 className="font-display text-2xl">{c.title}</h3>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3">{c.sub}</p>
              <p className="text-sm text-foreground/75">{c.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-20 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-primary/70 mb-3">A note from Mrs Tilaga</p>
          <p className="font-display text-2xl sm:text-3xl max-w-2xl mx-auto text-foreground/85">
            "Every conversation begins with a small ray of light. I am here, whenever you are ready."
          </p>
        </div>
      </section>

      <footer className="relative z-10 border-t border-border/40 py-8 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} Sunshine Counselling Center</p>
        <Link to="/privacy" className="story-link text-foreground/70 hover:text-foreground mt-2 inline-block">
          Privacy Policy
        </Link>
      </footer>

      {open && <BookingFlow onClose={() => setOpen(false)} />}
    </div>
  );
}
