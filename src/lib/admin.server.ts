import type { SupabaseClient } from "@supabase/supabase-js";

export async function assertAdmin(supabase: SupabaseClient<any>, userId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const { data: roleRow } = await supabaseAdmin
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();

  if (roleRow) return supabaseAdmin;

  // Fallback: the seeded root admin account.
  const { data: userRes } = await supabaseAdmin.auth.admin.getUserById(userId);
  if (userRes?.user?.email === "admin@gmail.com") return supabaseAdmin;

  throw new Error("You are not authorized to perform this action.");
}

export async function listUsersWithRoles() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const [{ data: profiles, error }, { data: roles }, authList] = await Promise.all([
    supabaseAdmin.from("profiles").select("*").order("created_at", { ascending: false }),
    supabaseAdmin.from("user_roles").select("user_id, role"),
    supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
  ]);

  if (error) throw error;

  const emailById = new Map<string, string>();
  for (const u of authList.data?.users ?? []) {
    if (u.email) emailById.set(u.id, u.email);
  }
  const adminIds = new Set((roles ?? []).filter((r: any) => r.role === "admin").map((r: any) => r.user_id));

  return (profiles ?? []).map((p: any) => ({
    ...p,
    email: emailById.get(p.id) ?? null,
    is_admin: adminIds.has(p.id) || emailById.get(p.id) === "admin@gmail.com",
    server_now: new Date().toISOString(),
  }));
}

export async function setUserRole(userId: string, makeAdmin: boolean) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  if (makeAdmin) {
    const { error } = await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: userId, role: "admin" }, { onConflict: "user_id,role" });
    if (error) throw error;
  } else {
    const { error } = await supabaseAdmin
      .from("user_roles")
      .delete()
      .eq("user_id", userId)
      .eq("role", "admin");
    if (error) throw error;
  }
  return { success: true };
}

export async function setUserPassword(userId: string, password: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.auth.admin.updateUserById(userId, { password });
  if (error) throw error;
  return { success: true };
}

export async function applyStatus(
  userId: string,
  status: "pending" | "approved" | "suspended",
  expiryMinutes?: number,
) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const expires_at =
    status === "approved" && expiryMinutes && expiryMinutes > 0
      ? new Date(Date.now() + expiryMinutes * 60_000).toISOString()
      : null;

  const { error } = await supabaseAdmin
    .from("profiles")
    .update({ status, expires_at })
    .eq("id", userId);
  if (error) throw error;
  return { success: true, expires_at };
}
