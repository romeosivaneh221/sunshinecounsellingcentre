import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { seedAdmin } from "@/lib/admin.functions";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Sun, Loader2 } from "lucide-react";
import sunLogo from "@/assets/sun-logo.png";
import bg from "@/assets/sunshine-4.png";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Counselor sign in — Sunshine Counselling Center" }] }),
  component: AuthPage,
});

const ADMIN_EMAIL = "tilagavathi@sunshine.local";

function AuthPage() {
  const navigate = useNavigate();
  const seed = useServerFn(seedAdmin);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    seed().catch(() => {});
  }, [seed]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/admin" });
    });
  }, [navigate]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Map "Tilagavathi" username to internal email
    const email = username.trim().toLowerCase() === "tilagavathi" ? ADMIN_EMAIL : username.trim();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast.error("Invalid username or password");
      return;
    }
    navigate({ to: "/admin" });
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 overflow-hidden">
      <img src={bg} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover animate-ken-burns" />
      <div className="absolute inset-0 veil" />

      <form
        onSubmit={onSubmit}
        className="relative z-10 w-full max-w-md glass-card rounded-3xl p-8 sm:p-10 animate-float-up"
      >
        <div className="flex items-center gap-3 mb-8">
          <img src={sunLogo} alt="" className="h-10 w-10 animate-float-soft" width={40} height={40} />
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-primary/70">Sunshine</p>
            <h1 className="font-display text-2xl">Counselor sign in</h1>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              className="h-12 mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-12 mt-1.5"
            />
          </div>
        </div>

        <Button type="submit" disabled={loading} className="btn-hero rounded-full w-full h-12 mt-8">
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sun className="mr-2 h-4 w-4" />}
          Sign in
        </Button>

        <button
          type="button"
          onClick={() => navigate({ to: "/" })}
          className="mt-6 text-xs text-muted-foreground hover:text-foreground transition-colors w-full text-center"
        >
          ← Back to home
        </button>
      </form>
    </div>
  );
}
