import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Cookie, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "sunshine-cookie-consent";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      const t = setTimeout(() => setVisible(true), 600);
      return () => clearTimeout(t);
    }
  }, []);

  const decide = (choice: "accepted" | "essential") => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ choice, at: new Date().toISOString() }),
      );
    } catch {}
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[100] px-4 pb-4 sm:px-6 sm:pb-6 pointer-events-none">
      <div
        role="dialog"
        aria-live="polite"
        aria-label="Cookie preferences"
        className="pointer-events-auto mx-auto max-w-2xl glass-card rounded-3xl border border-primary/20 p-5 sm:p-6 shadow-[var(--shadow-glow)] animate-float-up"
      >
        <div className="flex items-start gap-4">
          <div className="hidden sm:flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
            <Cookie className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h2 className="font-display text-lg sm:text-xl text-foreground">
              A little sunlight on cookies
            </h2>
            <p className="mt-1.5 text-sm text-foreground/75 leading-relaxed">
              We use essential cookies to keep the booking flow gentle and secure, and
              optional ones to understand how Sunshine is used. You can change your mind anytime.
              See our{" "}
              <Link to="/privacy" className="story-link text-primary">
                Privacy Policy
              </Link>
              .
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <Button
                onClick={() => decide("accepted")}
                className="btn-hero rounded-full h-10 px-5 text-sm"
              >
                Accept all
              </Button>
              <Button
                onClick={() => decide("essential")}
                variant="outline"
                className="rounded-full h-10 px-5 text-sm border-primary/30 hover:bg-primary/10"
              >
                Essential only
              </Button>
            </div>
          </div>
          <button
            onClick={() => decide("essential")}
            aria-label="Dismiss"
            className="text-foreground/50 hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
