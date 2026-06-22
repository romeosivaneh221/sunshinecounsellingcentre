import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Clock, Sun, Sparkles, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { sunshineBgs } from "@/lib/sunshine-bgs";
import sunLogo from "@/assets/sun-logo.png";
import { toast } from "sonner";

type SessionType = { id: string; name: string };

const schema = z.object({
  full_name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Enter a valid email").max(255),
  address: z.string().trim().min(4, "Please enter your address").max(500),
  phone: z.string().trim().min(6, "Please enter your phone number").max(40),
  session_type: z.string().min(1),
  preferred_date: z.date(),
  preferred_time: z.string().min(1),
});

const steps = [
  "name",
  "email",
  "address",
  "phone",
  "session",
  "date",
  "time",
  "review",
  "done",
] as const;
type Step = (typeof steps)[number];

export function BookingFlow({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<Step>("name");
  const [bgIdx, setBgIdx] = useState(0);
  const [sessionTypes, setSessionTypes] = useState<SessionType[]>([]);
  const [customSessionMode, setCustomSessionMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    address: "",
    phone: "",
    session_type: "",
    preferred_date: undefined as Date | undefined,
    hour: 9,
    minute: 0,
    meridiem: "AM" as "AM" | "PM",
  });

  useEffect(() => {
    supabase.from("session_types").select("id,name").order("created_at").then(({ data }) => {
      if (data) setSessionTypes(data);
    });
  }, []);

  const advance = (next: Step) => {
    setBgIdx((i) => (i + 1) % sunshineBgs.length);
    setStep(next);
  };

  const preferred_time = useMemo(
    () => `${String(form.hour).padStart(2, "0")}:${String(form.minute).padStart(2, "0")} ${form.meridiem}`,
    [form.hour, form.minute, form.meridiem],
  );

  const submit = async () => {
    const parsed = schema.safeParse({
      ...form,
      preferred_date: form.preferred_date,
      preferred_time,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please check your details");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("bookings").insert({
      full_name: form.full_name.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      phone: form.phone.trim(),
      session_type: form.session_type,
      preferred_date: format(form.preferred_date!, "yyyy-MM-dd"),
      preferred_time,
    });
    setSubmitting(false);
    if (error) {
      toast.error("Could not send booking. Please try again.");
      return;
    }
    advance("done");
  };

  const isPM = form.meridiem === "PM";

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Animated background stack */}
      {sunshineBgs.map((src, i) => (
        <img
          key={i}
          src={src}
          alt=""
          aria-hidden
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-[1400ms] ease-out",
            i === bgIdx ? "opacity-100 animate-ken-burns" : "opacity-0",
          )}
        />
      ))}
      <div className="absolute inset-0 veil" />

      {/* Close */}
      <button
        onClick={onClose}
        className="absolute top-6 right-6 z-10 rounded-full glass-dark px-4 py-2 text-sm text-white/90 hover:text-white transition-all hover:scale-105"
      >
        Close
      </button>

      {/* Progress */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-white/10 z-10">
        <div
          className="h-full bg-gradient-to-r from-[oklch(0.72_0.19_340)] to-[oklch(0.86_0.17_85)] transition-all duration-700"
          style={{ width: `${((steps.indexOf(step) + 1) / steps.length) * 100}%` }}
        />
      </div>

      <div className="relative h-full w-full flex items-center justify-center px-4 py-10">
        <div
          key={step}
          className="w-full max-w-xl glass-card rounded-3xl p-8 sm:p-10 animate-float-up"
        >
          <div className="flex items-center gap-3 mb-6">
            <img src={sunLogo} alt="" className="h-9 w-9 animate-float-soft" width={36} height={36} />
            <p className="text-xs uppercase tracking-[0.25em] text-primary/70">Sunshine • Booking</p>
          </div>

          {step === "name" && (
            <Field
              title="What's your name?"
              subtitle="Full Name / Nama Penuh"
              onNext={() => form.full_name.trim().length >= 2 ? advance("email") : toast.error("Please enter your name")}
            >
              <Input
                autoFocus
                placeholder="e.g. Aisha binti Rahman"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="h-14 text-lg"
              />
            </Field>
          )}

          {step === "email" && (
            <Field
              title="Where can Mrs Tilaga reach you?"
              subtitle="Email Address / Alamat Email"
              onBack={() => advance("name")}
              onNext={() => z.string().email().safeParse(form.email.trim()).success ? advance("address") : toast.error("Enter a valid email")}
            >
              <Input
                autoFocus
                type="email"
                placeholder="you@email.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="h-14 text-lg"
              />
            </Field>
          )}

          {step === "address" && (
            <Field
              title="Your address"
              subtitle="Address / Alamat"
              onBack={() => advance("email")}
              onNext={() => form.address.trim().length >= 4 ? advance("phone") : toast.error("Please enter your address")}
            >
              <Textarea
                autoFocus
                placeholder="House, street, city, postcode"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="min-h-28 text-base"
              />
            </Field>
          )}

          {step === "phone" && (
            <Field
              title="Phone number"
              subtitle="Phone Number / No. Telefon"
              onBack={() => advance("address")}
              onNext={() => form.phone.trim().length >= 6 ? advance("session") : toast.error("Please enter your phone number")}
            >
              <Input
                autoFocus
                type="tel"
                placeholder="+60 12 345 6789"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="h-14 text-lg"
              />
            </Field>
          )}

          {step === "session" && (
            <Field
              title="What kind of session?"
              subtitle="Session Type / Jenis Session"
              onBack={() => advance("phone")}
              onNext={() => form.session_type.trim().length >= 2 ? advance("date") : toast.error("Please choose a session type")}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {sessionTypes.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => { setCustomSessionMode(false); setForm({ ...form, session_type: s.name }); }}
                    className={cn(
                      "rounded-2xl px-5 py-4 text-left transition-all duration-500 ease-out border",
                      form.session_type === s.name && !customSessionMode
                        ? "ring-glow border-transparent bg-gradient-to-br from-primary/15 to-primary-glow/20 scale-[1.02]"
                        : "border-border bg-white/50 hover:bg-white/80 hover:scale-[1.01]"
                    )}
                  >
                    <span className="font-display text-lg">{s.name}</span>
                  </button>
                ))}
                <button
                  onClick={() => { setCustomSessionMode(true); setForm({ ...form, session_type: "" }); }}
                  className={cn(
                    "rounded-2xl px-5 py-4 text-left transition-all border",
                    customSessionMode
                      ? "ring-glow border-transparent bg-gradient-to-br from-primary/15 to-primary-glow/20"
                      : "border-dashed border-border bg-white/40 hover:bg-white/70"
                  )}
                >
                  <span className="font-display text-lg">Other</span>
                  <span className="block text-xs text-muted-foreground">Tell us what you need</span>
                </button>
              </div>
              {customSessionMode && (
                <Input
                  autoFocus
                  placeholder="Describe your preferred session"
                  value={form.session_type}
                  onChange={(e) => setForm({ ...form, session_type: e.target.value })}
                  className="mt-4 h-12"
                />
              )}
            </Field>
          )}

          {step === "date" && (
            <Field
              title="Preferred date"
              subtitle="Preferred Date / Tarikh Pilihan"
              onBack={() => advance("session")}
              onNext={() => form.preferred_date ? advance("time") : toast.error("Please pick a date")}
            >
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="h-14 w-full justify-start text-lg font-normal">
                    <CalendarIcon className="mr-2 h-5 w-5" />
                    {form.preferred_date ? format(form.preferred_date, "EEEE, d MMMM yyyy") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 pointer-events-auto" align="start">
                  <Calendar
                    mode="single"
                    selected={form.preferred_date}
                    onSelect={(d) => setForm({ ...form, preferred_date: d ?? undefined })}
                    disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                    initialFocus
                    className="p-3 pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </Field>
          )}

          {step === "time" && (
            <Field
              title="Preferred time"
              subtitle="Preferred Time / Masa Pilihan"
              onBack={() => advance("date")}
              onNext={() => advance("review")}
            >
              <div className={cn(
                "rounded-3xl p-6 transition-all duration-700 ease-out relative overflow-hidden",
                isPM
                  ? "bg-gradient-to-br from-[oklch(0.32_0.12_295)] to-[oklch(0.5_0.18_310)] text-white"
                  : "bg-gradient-to-br from-[oklch(0.96_0.06_85)] to-[oklch(0.88_0.14_55)] text-foreground"
              )}>
                <div className="absolute -right-10 -top-10 opacity-30">
                  <Sun className={cn("h-40 w-40 animate-ray-spin", isPM ? "text-yellow-200/60" : "text-amber-500")} />
                </div>
                <div className="relative">
                  <p className="text-xs uppercase tracking-widest mb-4 opacity-80">
                    {isPM ? "Afternoon / Evening" : "Morning"}
                  </p>
                  <div className="flex items-center gap-3 text-6xl font-display">
                    <NumberSpinner value={form.hour} min={1} max={12} onChange={(v) => setForm({ ...form, hour: v })} />
                    <span className="opacity-60">:</span>
                    <NumberSpinner value={form.minute} min={0} max={55} step={5} pad onChange={(v) => setForm({ ...form, minute: v })} />
                  </div>
                  <div className="mt-6 inline-flex rounded-full glass-dark p-1">
                    {(["AM", "PM"] as const).map((m) => (
                      <button
                        key={m}
                        onClick={() => setForm({ ...form, meridiem: m })}
                        className={cn(
                          "px-5 py-2 rounded-full text-sm font-medium transition-all",
                          form.meridiem === m ? "bg-white text-foreground shadow" : "text-white/80"
                        )}
                      >{m}</button>
                    ))}
                  </div>
                </div>
              </div>
            </Field>
          )}

          {step === "review" && (
            <Field
              title="Everything look right?"
              subtitle="Review your booking"
              onBack={() => advance("time")}
              nextLabel={submitting ? "Sending..." : "Confirm booking"}
              onNext={submit}
              nextDisabled={submitting}
            >
              <ul className="space-y-2 text-sm">
                <Row k="Name" v={form.full_name} />
                <Row k="Email" v={form.email} />
                <Row k="Address" v={form.address} />
                <Row k="Phone" v={form.phone} />
                <Row k="Session" v={form.session_type} />
                <Row k="Date" v={form.preferred_date ? format(form.preferred_date, "d MMM yyyy") : ""} />
                <Row k="Time" v={preferred_time} />
              </ul>
            </Field>
          )}

          {step === "done" && (
            <div className="text-center py-6 animate-sun-burst">
              <div className="mx-auto h-24 w-24 rounded-full bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center animate-pulse-glow mb-6">
                <Check className="h-12 w-12 text-white" strokeWidth={3} />
              </div>
              <h2 className="text-3xl font-display mb-2">Booking has been sent!</h2>
              <p className="text-muted-foreground mb-6">
                Please wait for response — Mrs Tilaga will get back to you very soon.
              </p>
              <div className="flex items-center justify-center gap-2 text-sm text-primary">
                <Sparkles className="h-4 w-4" /> Thank you for choosing Sunshine
              </div>
              <Button onClick={onClose} className="mt-8 btn-hero rounded-full px-8 h-12">
                Done
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({
  title, subtitle, children, onBack, onNext, nextLabel = "Continue", nextDisabled,
}: {
  title: string; subtitle: string; children: React.ReactNode;
  onBack?: () => void; onNext?: () => void; nextLabel?: string; nextDisabled?: boolean;
}) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.2em] text-primary/80 mb-2">{subtitle}</p>
      <h2 className="text-3xl sm:text-4xl font-display mb-6">{title}</h2>
      <div className="mb-8">{children}</div>
      <div className="flex items-center justify-between gap-3">
        {onBack ? (
          <Button variant="ghost" onClick={onBack} className="text-muted-foreground">Back</Button>
        ) : <span />}
        {onNext && (
          <Button onClick={onNext} disabled={nextDisabled} className="btn-hero rounded-full px-8 h-12 text-base">
            {nextDisabled && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {nextLabel}
          </Button>
        )}
      </div>
    </div>
  );
}

function NumberSpinner({
  value, min, max, step = 1, pad, onChange,
}: { value: number; min: number; max: number; step?: number; pad?: boolean; onChange: (v: number) => void }) {
  const inc = () => onChange(value + step > max ? min : value + step);
  const dec = () => onChange(value - step < min ? max : value - step);
  return (
    <div className="flex flex-col items-center select-none">
      <button onClick={inc} className="text-2xl opacity-50 hover:opacity-100 transition">▲</button>
      <span className="tabular-nums">{pad ? String(value).padStart(2, "0") : value}</span>
      <button onClick={dec} className="text-2xl opacity-50 hover:opacity-100 transition">▼</button>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <li className="flex justify-between gap-4 py-2 border-b border-border/60">
      <span className="text-muted-foreground">{k}</span>
      <span className="font-medium text-right">{v}</span>
    </li>
  );
}
