import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { SidebarLayout } from "@/components/layout/SidebarLayout";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Calendar, Users, UserCheck, Clock, UserX, ArrowRight, ShieldCheck, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getAdminStats, getAllUsers, updateUserStatus, deleteUser, setAdminRole, changeUserPassword } from "@/lib/admin.functions";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { format } from "date-fns";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

const DURATIONS = [
  { label: "1 Hour", minutes: 60 },
  { label: "6 Hours", minutes: 360 },
  { label: "24 Hours", minutes: 1440 },
  { label: "3 Days", minutes: 4320 },
  { label: "7 Days", minutes: 10080 },
  { label: "1 Month (30 days)", minutes: 43200 },
];

function AdminDashboard() {
  const statsFn = useServerFn(getAdminStats);
  const usersFn = useServerFn(getAllUsers);
  const updateStatusFn = useServerFn(updateUserStatus);
  const deleteUserFn = useServerFn(deleteUser);
  const setAdminRoleFn = useServerFn(setAdminRole);
  const changePasswordFn = useServerFn(changeUserPassword);

  const [pwTarget, setPwTarget] = useState<{ id?: string; label: string }>({ label: "My admin account" });
  const [newPassword, setNewPassword] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  const { data: stats, refetch: refetchStats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => statsFn(),
  });

  const { data: users, refetch: refetchUsers } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => usersFn(),
  });

  const handleStatusChange = async (userId: string, status: "pending" | "approved" | "suspended", expiryMinutes?: number) => {
    try {
      const res: any = await updateStatusFn({ data: { userId, status, expiryMinutes } });
      toast.success(
        res?.expires_at
          ? `Approved until ${format(new Date(res.expires_at), "MMM d, h:mm a")}`
          : `User status updated to ${status}`,
      );
      refetchStats();
      refetchUsers();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleRole = async (userId: string, makeAdmin: boolean) => {
    try {
      await setAdminRoleFn({ data: { userId, makeAdmin } });
      toast.success(makeAdmin ? "User promoted to admin" : "Admin access removed");
      refetchUsers();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handlePasswordChange = async () => {
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setSavingPw(true);
    try {
      await changePasswordFn({ data: { userId: pwTarget.id, newPassword } });
      toast.success(`Password updated for ${pwTarget.label}`);
      setNewPassword("");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setSavingPw(false);
    }
  };

  const handleDelete = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    try {
      await deleteUserFn({ data: { userId } });
      toast.success("User deleted");
      refetchStats();
      refetchUsers();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <SidebarLayout>
      <div className="space-y-8 animate-in fade-in duration-700">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-6">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
              Admin Control Center
            </h1>
            <p className="text-lg text-muted-foreground mt-2 max-w-2xl">
              Overview of system performance, user approvals, and platform health.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => { refetchStats(); refetchUsers(); }}>
              Refresh Data
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Total Users" value={stats?.total || 0} icon={Users} color="text-indigo-600" bgColor="bg-indigo-50" />
          <StatCard title="Pending Review" value={stats?.pending || 0} icon={Clock} color="text-amber-600" bgColor="bg-amber-50" />
          <StatCard title="Active Access" value={stats?.approved || 0} icon={UserCheck} color="text-emerald-600" bgColor="bg-emerald-50" />
          <StatCard title="Suspended" value={stats?.suspended || 0} icon={UserX} color="text-rose-600" bgColor="bg-rose-50" />
        </div>

        <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none">
          <CardHeader className="border-b bg-slate-50/50 dark:bg-slate-900/50">
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-indigo-600" /> Password Management
            </CardTitle>
            <CardDescription>
              Change your own admin password, or pick "Change password" from any user's actions menu.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">Target account:</span>
              <span className="font-bold text-slate-900 dark:text-slate-100">{pwTarget.label}</span>
              {pwTarget.id && (
                <Button variant="ghost" size="sm" onClick={() => { setPwTarget({ label: "My admin account" }); setNewPassword(""); }}>
                  Reset to my account
                </Button>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
              <div className="flex-1 space-y-2">
                <Label htmlFor="new-password">New password</Label>
                <Input
                  id="new-password"
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <Button onClick={handlePasswordChange} disabled={savingPw} className="bg-gradient-to-r from-indigo-600 to-violet-600">
                {savingPw ? "Updating..." : "Update Password"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden">
          <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-bold">User Management</CardTitle>
                <CardDescription>Review and manage access for all registered accounts</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/30 hover:bg-slate-50/30 border-none">
                    <TableHead className="font-bold text-slate-700 dark:text-slate-300 py-4 px-6">Identity</TableHead>
                    <TableHead className="font-bold text-slate-700 dark:text-slate-300 py-4 px-6">Status</TableHead>
                    <TableHead className="font-bold text-slate-700 dark:text-slate-300 py-4 px-6 text-right">Administrative Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="h-32 text-center text-muted-foreground">
                        No users found in the system.
                      </TableCell>
                    </TableRow>
                  ) : (
                    users?.map((user) => (
                      <TableRow key={user.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors border-slate-100">
                        <TableCell className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500">
                              {user.full_name?.charAt(0) || 'U'}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                {user.full_name || 'Anonymous User'}
                                {user.is_admin && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">ADMIN</span>
                                )}
                              </span>
                              <span className="text-[11px] text-muted-foreground">{user.email || 'No email'}</span>
                              <span className="text-[10px] text-muted-foreground">{user.phone || 'No phone'}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="py-4 px-6">
                          <div className="flex flex-col gap-1">
                            <span className={`inline-flex items-center w-fit px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                              user.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                              user.status === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-100' : 
                              'bg-rose-50 text-rose-700 border-rose-100'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                                user.status === 'approved' ? 'bg-emerald-500' : 
                                user.status === 'pending' ? 'bg-amber-500' : 
                                'bg-rose-500'
                              }`} />
                              {user.status.toUpperCase()}
                            </span>
                            {user.expires_at && (
                              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                <Clock className="w-2.5 h-2.5" /> Expires: {format(new Date(user.expires_at), "MMM d, h:mm a")}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="py-4 px-6 text-right">
                          <div className="flex gap-2 justify-end">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button size="sm" variant="outline" className="gap-2">
                                  Actions <ArrowRight className="w-3 h-3" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-56">
                                <DropdownMenuLabel>Status Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                {user.status !== 'approved' || user.expires_at ? (
                                  <>
                                    <DropdownMenuItem onClick={() => handleStatusChange(user.id, 'approved')}>
                                      Approve (Permanent)
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuLabel className="text-xs text-muted-foreground flex items-center gap-1">
                                      <Calendar className="w-3 h-3" /> Approve for duration
                                    </DropdownMenuLabel>
                                    {DURATIONS.map((d) => (
                                      <DropdownMenuItem key={d.minutes} onClick={() => handleStatusChange(user.id, 'approved', d.minutes)}>
                                        {d.label}
                                      </DropdownMenuItem>
                                    ))}
                                  </>
                                ) : (
                                  <>
                                    <DropdownMenuLabel className="text-xs text-muted-foreground flex items-center gap-1">
                                      <Calendar className="w-3 h-3" /> Set access duration
                                    </DropdownMenuLabel>
                                    {DURATIONS.map((d) => (
                                      <DropdownMenuItem key={d.minutes} onClick={() => handleStatusChange(user.id, 'approved', d.minutes)}>
                                        {d.label}
                                      </DropdownMenuItem>
                                    ))}
                                  </>
                                )}
                                {user.status !== 'suspended' && (
                                  <DropdownMenuItem className="text-rose-600" onClick={() => handleStatusChange(user.id, 'suspended')}>
                                    Suspend
                                  </DropdownMenuItem>
                                )}
                                {user.status === 'suspended' && (
                                  <DropdownMenuItem onClick={() => handleStatusChange(user.id, 'pending')}>
                                    Re-activate
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuSeparator />
                                <DropdownMenuLabel>Role & Security</DropdownMenuLabel>
                                {user.is_admin ? (
                                  <DropdownMenuItem onClick={() => handleRole(user.id, false)}>
                                    Remove admin access
                                  </DropdownMenuItem>
                                ) : (
                                  <DropdownMenuItem onClick={() => handleRole(user.id, true)}>
                                    <ShieldCheck className="w-3.5 h-3.5 mr-2" /> Make admin
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem
                                  onClick={() => {
                                    setPwTarget({ id: user.id, label: user.email || user.full_name || user.id });
                                    setNewPassword("");
                                    window.scrollTo({ top: 0, behavior: "smooth" });
                                  }}
                                >
                                  <KeyRound className="w-3.5 h-3.5 mr-2" /> Change password
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="text-rose-600" onClick={() => handleDelete(user.id)}>
                                  Delete Account
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </SidebarLayout>
  );
}

function StatCard({ title, value, icon: Icon, color, bgColor }: any) {
  return (
    <Card className="border-none shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <CardContent className="p-0">
        <div className="flex items-stretch">
          <div className={`w-2 ${color.replace('text', 'bg')}`} />
          <div className="p-6 flex items-center justify-between w-full">
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{title}</p>
              <h3 className="text-3xl font-black mt-1 text-slate-900 dark:text-slate-100">{value}</h3>
            </div>
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${bgColor}`}>
              <Icon className={`w-6 h-6 ${color}`} />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}