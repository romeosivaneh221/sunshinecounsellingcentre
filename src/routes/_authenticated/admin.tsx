import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Check, X, Plus, KeyRound, LogOut, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import sunLogo from "@/assets/sun-logo.png";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — Sunshine Counselling Center" }] }),
  component: AdminPage,
});

type Booking = {
  id: string; full_name: string; email: string; address: string; phone: string;
  session_type: string; preferred_date: string; preferred_time: string;
  status: "pending" | "accepted" | "declined"; created_at: string;
};
type SessionType = { id: string; name: string; created_at: string };

function AdminPage() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [types, setTypes] = useState<SessionType[]>([]);
  const [loading, setLoading] = useState(true);
  const [newType, setNewType] = useState("");
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    const [b, s] = await Promise.all([
      supabase.from("bookings").select("*").order("created_at", { ascending: false }),
      supabase.from("session_types").select("*").order("created_at"),
    ]);
    if (b.data) setBookings(b.data as Booking[]);
    if (s.data) setTypes(s.data as SessionType[]);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id: string, status: Booking["status"]) => {
    const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success(status === "accepted" ? "Booking accepted" : "Booking declined");
    load();
  };

  const addType = async () => {
    if (newType.trim().length < 2) return toast.error("Enter a session type name");
    const { error } = await supabase.from("session_types").insert({ name: newType.trim() });
    if (error) { toast.error(error.message); return; }
    setNewType("");
    toast.success("Session type added");
    load();
  };

  const deleteBooking = async (id: string) => {
    const { error } = await supabase.from("bookings").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Booking deleted");
    load();
  };

  const removeType = async (id: string) => {
    const { error } = await supabase.from("session_types").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Removed");
    load();
  };

  const changePassword = async () => {
    if (pw.next.length < 8) return toast.error("New password must be at least 8 characters");
    if (pw.next !== pw.confirm) return toast.error("Passwords don't match");
    setPwLoading(true);
    const { data: u } = await supabase.auth.getUser();
    const email = u.user?.email;
    if (!email) { setPwLoading(false); return toast.error("Not signed in"); }

    // Verify current password
    const { error: signErr } = await supabase.auth.signInWithPassword({ email, password: pw.current });
    if (signErr) { setPwLoading(false); return toast.error("Current password is incorrect"); }

    const { error } = await supabase.auth.updateUser({ password: pw.next });
    setPwLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Password updated");
    setPw({ current: "", next: "", confirm: "" });
    setPwOpen(false);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  const pending = bookings.filter((b) => b.status === "pending");
  const reviewed = bookings.filter((b) => b.status !== "pending");

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/40">
      <header className="border-b border-border/60 bg-background/60 backdrop-blur sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={sunLogo} alt="" className="h-9 w-9" width={36} height={36} />
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-primary/70">Sunshine • Admin</p>
              <h1 className="font-display text-xl">Counselor dashboard</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Dialog open={pwOpen} onOpenChange={setPwOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="rounded-full">
                  <KeyRound className="h-4 w-4 mr-2" /> Change password
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Change password</DialogTitle>
                  <DialogDescription>Enter your current password, then choose a new one.</DialogDescription>
                </DialogHeader>
                <div className="space-y-3">
                  <div>
                    <Label>Current password</Label>
                    <Input type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
                  </div>
                  <div>
                    <Label>New password</Label>
                    <Input type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
                  </div>
                  <div>
                    <Label>Confirm new password</Label>
                    <Input type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={changePassword} disabled={pwLoading} className="btn-hero rounded-full">
                    {pwLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Update password
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Button variant="ghost" size="sm" onClick={signOut}>
              <LogOut className="h-4 w-4 mr-2" /> Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <Tabs defaultValue="pending" className="w-full">
          <TabsList className="rounded-full">
            <TabsTrigger value="pending" className="rounded-full">Pending ({pending.length})</TabsTrigger>
            <TabsTrigger value="reviewed" className="rounded-full">Reviewed ({reviewed.length})</TabsTrigger>
            <TabsTrigger value="types" className="rounded-full">Session types</TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="mt-6 space-y-4">
            {loading && <p className="text-muted-foreground">Loading…</p>}
            {!loading && pending.length === 0 && <EmptyState text="No pending bookings right now." />}
            {pending.map((b) => (
              <BookingCard key={b.id} b={b}
                onAccept={() => updateStatus(b.id, "accepted")}
                onDecline={() => updateStatus(b.id, "declined")}
              />
            ))}
          </TabsContent>

          <TabsContent value="reviewed" className="mt-6 space-y-4">
            {!loading && reviewed.length === 0 && <EmptyState text="No reviewed bookings yet." />}
            {reviewed.map((b) => (
              <BookingCard key={b.id} b={b} onDelete={() => deleteBooking(b.id)} />
            ))}
          </TabsContent>

          <TabsContent value="types" className="mt-6">
            <div className="glass-card rounded-3xl p-6 mb-6">
              <Label className="text-xs uppercase tracking-widest text-primary/70">Add a session type</Label>
              <div className="flex gap-2 mt-2">
                <Input value={newType} onChange={(e) => setNewType(e.target.value)} placeholder="e.g. Family / Keluarga" className="h-12" />
                <Button onClick={addType} className="btn-hero rounded-full h-12 px-6">
                  <Plus className="h-4 w-4 mr-2" /> Add
                </Button>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {types.map((t) => (
                <div key={t.id} className="glass-card rounded-2xl px-5 py-4 flex items-center justify-between">
                  <span className="font-display text-lg">{t.name}</span>
                  <Button variant="ghost" size="icon" onClick={() => removeType(t.id)} className="text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function BookingCard({ b, onAccept, onDecline, onDelete }: { b: Booking; onAccept?: () => void; onDecline?: () => void; onDelete?: () => void }) {
  return (
    <div className="glass-card rounded-3xl p-6 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-glow)] animate-float-up relative">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div>
          <h3 className="font-display text-2xl">{b.full_name}</h3>
          <p className="text-sm text-muted-foreground">{b.session_type}</p>
        </div>
        <StatusBadge status={b.status} />
      </div>
      <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
        <Info label="Email" v={b.email} />
        <Info label="Phone" v={b.phone} />
        <Info label="Date" v={format(new Date(b.preferred_date), "EEE, d MMM yyyy")} />
        <Info label="Time" v={b.preferred_time} />
        <Info label="Address" v={b.address} className="sm:col-span-2" />
      </div>
      {onAccept && onDecline && (
        <div className="flex gap-2 mt-5">
          <Button onClick={onAccept} className="btn-hero rounded-full"><Check className="h-4 w-4 mr-2" /> Accept</Button>
          <Button onClick={onDecline} variant="outline" className="rounded-full"><X className="h-4 w-4 mr-2" /> Decline</Button>
        </div>
      )}
      {onDelete && (
        <div className="flex justify-end mt-5">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="rounded-full border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive">
                <Trash2 className="h-4 w-4 mr-2" /> Delete booking
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="glass-card border-border/60">
              <AlertDialogHeader>
                <AlertDialogTitle className="font-display text-2xl">Delete this booking?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently remove <span className="font-medium text-foreground">{b.full_name}</span>'s
                  {" "}booking for {format(new Date(b.preferred_date), "d MMM yyyy")} at {b.preferred_time}.
                  This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-full">Keep it</AlertDialogCancel>
                <AlertDialogAction
                  onClick={onDelete}
                  className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Yes, delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </div>
  );
}
    </div>
  );
}

function Info({ label, v, className = "" }: { label: string; v: string; className?: string }) {
  return (
    <div className={className}>
      <span className="text-xs uppercase tracking-widest text-muted-foreground">{label}</span>
      <p className="font-medium">{v}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: Booking["status"] }) {
  const map: Record<Booking["status"], string> = {
    pending: "bg-amber-100 text-amber-900 border-amber-200",
    accepted: "bg-emerald-100 text-emerald-900 border-emerald-200",
    declined: "bg-rose-100 text-rose-900 border-rose-200",
  };
  return <Badge variant="outline" className={`capitalize ${map[status]}`}>{status}</Badge>;
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="glass-card rounded-3xl p-12 text-center text-muted-foreground">
      {text}
    </div>
  );
}
