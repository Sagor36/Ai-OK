import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getServerTime = createServerFn({ method: "GET" }).handler(async () => {
  return { now: new Date().toISOString() };
});

export const getAdminStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { assertAdmin } = await import("./admin.server");
    const admin = await assertAdmin(context.supabase as any, context.userId);

    const { data: profiles } = await admin.from("profiles").select("status");

    return {
      total: profiles?.length || 0,
      pending: profiles?.filter((p: any) => p.status === "pending").length || 0,
      approved: profiles?.filter((p: any) => p.status === "approved").length || 0,
      suspended: profiles?.filter((p: any) => p.status === "suspended").length || 0,
    };
  });

export const getAllUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { assertAdmin, listUsersWithRoles } = await import("./admin.server");
    await assertAdmin(context.supabase as any, context.userId);
    return listUsersWithRoles();
  });

export const updateUserStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) =>
    z
      .object({
        userId: z.string().uuid(),
        status: z.enum(["pending", "approved", "suspended"]),
        expiryMinutes: z.number().int().positive().optional(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { assertAdmin, applyStatus } = await import("./admin.server");
    await assertAdmin(context.supabase as any, context.userId);
    return applyStatus(data.userId, data.status, data.expiryMinutes);
  });

export const setAdminRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) =>
    z.object({ userId: z.string().uuid(), makeAdmin: z.boolean() }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { assertAdmin, setUserRole } = await import("./admin.server");
    await assertAdmin(context.supabase as any, context.userId);
    if (data.userId === context.userId && !data.makeAdmin) {
      throw new Error("You cannot remove your own admin access.");
    }
    return setUserRole(data.userId, data.makeAdmin);
  });

export const changeUserPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) =>
    z
      .object({ userId: z.string().uuid().optional(), newPassword: z.string().min(6) })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { assertAdmin, setUserPassword } = await import("./admin.server");
    await assertAdmin(context.supabase as any, context.userId);
    return setUserPassword(data.userId ?? context.userId, data.newPassword);
  });

export const deleteUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => z.object({ userId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { assertAdmin } = await import("./admin.server");
    const admin = await assertAdmin(context.supabase as any, context.userId);
    if (data.userId === context.userId) throw new Error("You cannot delete your own account.");
    const { error } = await admin.from("profiles").delete().eq("id", data.userId);
    if (error) throw error;
    await admin.auth.admin.deleteUser(data.userId).catch(() => {});
    return { success: true };
  });
