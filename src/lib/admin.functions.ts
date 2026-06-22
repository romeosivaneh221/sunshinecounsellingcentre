import { createServerFn } from "@tanstack/react-start";

const ADMIN_EMAIL = "tilagavathi@sunshine.local";
const ADMIN_PASSWORD = "Tilagavathi123#";

/**
 * Idempotently seeds the admin user and grants the admin role.
 * Safe to call from anywhere — does nothing if the user already exists.
 */
export const seedAdmin = createServerFn({ method: "POST" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  // Find existing user
  const { data: list, error: listErr } = await supabaseAdmin.auth.admin.listUsers({
    page: 1,
    perPage: 200,
  });
  if (listErr) throw listErr;

  let userId = list.users.find((u) => u.email === ADMIN_EMAIL)?.id;

  if (!userId) {
    const { data: created, error: createErr } = await supabaseAdmin.auth.admin.createUser({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      email_confirm: true,
    });
    if (createErr) throw createErr;
    userId = created.user!.id;
  }

  // Ensure admin role
  const { error: roleErr } = await supabaseAdmin
    .from("user_roles")
    .upsert({ user_id: userId, role: "admin" }, { onConflict: "user_id,role" });
  if (roleErr) throw roleErr;

  return { ok: true };
});
