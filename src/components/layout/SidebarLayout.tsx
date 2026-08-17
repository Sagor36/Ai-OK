import { Link, useNavigate, useRouterState, useLocation } from "@tanstack/react-router";
import { LayoutDashboard, MessageSquare, MessageCircle, History, User, LogOut, ShieldAlert, KeyRound, Sparkles, Lock, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getServerTime } from "@/lib/admin.functions";

interface SidebarLayoutProps {
  children: ReactNode;
}

export function SidebarLayout({ children }: SidebarLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;
  const serverTimeFn = useServerFn(getServerTime);

  const { data: profile } = useQuery({
    queryKey: ["sidebar-profile"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;
      console.log("Profile fetched for:", user.email);
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
      return { ...data, email: user.email };
    },
  });

  const { data: role } = useQuery({
    queryKey: ["user-role"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return "user";
      
      const { data: userRole } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();
        
      console.log("Role for", user.email, "is", userRole?.role);
      return userRole?.role || "user";
    },
  });

  const isAdmin = profile?.email === 'admin@gmail.com' || role === "admin" || (profile as any)?.status === 'admin';










  const [timeLeft, setTimeLeft] = useState<string | null>(null);
  const [expiredNow, setExpiredNow] = useState(false);
  // Offset between this device's clock and the server clock (ms).
  const [clockOffset, setClockOffset] = useState(0);

  useEffect(() => {
    let cancelled = false;
    serverTimeFn()
      .then((res: { now: string }) => {
        if (!cancelled) setClockOffset(new Date(res.now).getTime() - Date.now());
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const calculateTimeLeft = () => {
      if (!profile?.expires_at) {
        setTimeLeft(null);
        setExpiredNow(false);
        return;
      }

      const now = Date.now() + clockOffset;
      const expiry = new Date(profile.expires_at as string).getTime();
      const diff = expiry - now;

      if (diff <= 0) {
        setTimeLeft("Expired");
        setExpiredNow(true);
        return;
      }

      setExpiredNow(false);

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      const parts = [];
      if (days > 0) parts.push(`${days}d`);
      if (hours > 0 || days > 0) parts.push(`${hours}h`);
      if (minutes > 0 || hours > 0 || days > 0) parts.push(`${minutes}m`);
      parts.push(`${seconds}s`);

      setTimeLeft(parts.join(" "));
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [profile?.expires_at, clockOffset]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Logged out successfully");
    navigate({ to: "/" });
  };

  const mainNavItems = [
    { label: "Dashboard", icon: LayoutDashboard, to: "/dashboard" },
    { label: "Message Generator", icon: MessageSquare, to: "/message-generator" },
    { label: "Comment Generator", icon: MessageCircle, to: "/comment-generator" },
    { label: "Keyword Research", icon: KeyRound, to: "/keyword-research" },
  ];

  const accountNavItems = [
    { label: "History", icon: History, to: "/history" },
    { label: "Profile", icon: User, to: "/profile" },
  ];

  const isActive = (path: string) => currentPath === path || currentPath.startsWith(`${path}/`);

  const isExpired =
    !isAdmin &&
    !!profile &&
    ((profile as any).status !== "approved" || (!!profile.expires_at && expiredNow));

  const gatedPaths = ["/dashboard", "/message-generator", "/comment-generator", "/keyword-research", "/history"];
  const isGatedRoute = gatedPaths.some((p) => isActive(p));
  const whatsappUrl = "https://wa.me/8801959289905";

  return (
    <div className="flex min-h-screen bg-[#fcfbf8] dark:bg-slate-950">
      {/* Sidebar */}
      <aside className="w-72 border-r border-slate-200/60 bg-white/80 backdrop-blur-xl flex flex-col fixed inset-y-0 shadow-2xl shadow-slate-200/20 z-50">
        {/* Brand */}
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-200">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-black bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent leading-tight">
                AI Agent
              </h1>
              <p className="text-[10px] font-bold tracking-[0.2em] text-slate-400 uppercase">BY SGR</p>
            </div>
          </div>
        </div>

        {/* Access Timer */}
        {isExpired ? (
          <div className="mx-4 mt-4 p-3 rounded-2xl bg-gradient-to-r from-red-50 to-orange-50 border border-red-100">
            <p className="text-[10px] font-bold tracking-wider text-red-500 uppercase mb-1">Access expired</p>
            <p className="text-sm font-bold text-red-700 mb-2">Your plan is no longer active.</p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 text-white text-xs font-bold shadow-lg shadow-red-200"
            >
              Renew Access
            </a>
          </div>
        ) : profile?.expires_at ? (
          <div className="mx-4 mt-4 p-3 rounded-2xl bg-gradient-to-r from-indigo-50 to-violet-50 border border-indigo-100/50">
            <p className="text-[10px] font-bold tracking-wider text-indigo-500 uppercase mb-1">Access expires in</p>
            <p className="text-lg font-black text-indigo-700 tabular-nums">{timeLeft}</p>
          </div>
        ) : null}

        {/* Navigation */}
        <nav className="flex-1 px-3 py-6 space-y-6 overflow-y-auto">
          <div className="space-y-1">
            <p className="px-3 text-[10px] font-bold tracking-[0.15em] text-slate-400 uppercase mb-2">Main Tools</p>
            {mainNavItems.map((item) =>
              isExpired ? (
                <div
                  key={item.to}
                  aria-disabled="true"
                  title="Access expired — renew to unlock"
                  className="flex items-center gap-3 px-3 py-2.5 text-sm font-semibold rounded-xl text-slate-400 bg-slate-50/60 cursor-not-allowed select-none"
                >
                  <item.icon className="w-4 h-4" />
                  <span className="flex-1">{item.label}</span>
                  <Lock className="w-3.5 h-3.5" />
                </div>
              ) : (
                <Link
                  key={item.to}
                  to={item.to as any}
                  className={`group flex items-center gap-3 px-3 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 ${
                    isActive(item.to)
                      ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-200"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <item.icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${isActive(item.to) ? "text-white" : ""}`} />
                  {item.label}
                </Link>
              )
            )}
          </div>

          <div className="space-y-1">
            <p className="px-3 text-[10px] font-bold tracking-[0.15em] text-slate-400 uppercase mb-2">Account</p>
            {accountNavItems.map((item) => (
              <Link
                key={item.to}
                to={item.to as any}
                className={`group flex items-center gap-3 px-3 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 ${
                  isActive(item.to)
                    ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-200"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <item.icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${isActive(item.to) ? "text-white" : ""}`} />
                {item.label}
              </Link>
            ))}
          </div>

          <div className="space-y-1">
            <p className="px-3 text-[10px] font-bold tracking-[0.15em] text-slate-400 uppercase mb-2">Administration</p>
            <Link
              to="/admin"
              className="group flex items-center gap-3 px-3 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 text-orange-600 hover:bg-orange-50"
            >
              <ShieldAlert className="w-4 h-4 transition-transform group-hover:scale-110" />
              Admin Panel
            </Link>
          </div>
        </nav>

        {/* User & Logout */}
        <div className="p-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-sm font-bold text-slate-600">
              {profile?.full_name?.charAt(0) || profile?.email?.charAt(0) || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">{profile?.full_name || "User"}</p>
              <p className="text-xs text-slate-500 truncate">{profile?.email}</p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            className="w-full justify-start gap-3 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-xl"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 md:pl-72">
        <header className="h-16 border-b border-slate-200/60 bg-white/80 backdrop-blur-xl flex items-center justify-between px-6 md:hidden sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-base font-black bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">AI Agent BY SGR</h1>
          </div>
        </header>
        <div className="p-6 md:p-10 max-w-7xl w-full mx-auto">
          {isExpired && isGatedRoute ? (
            <div className="max-w-xl mx-auto text-center bg-white rounded-3xl border border-red-100 shadow-xl shadow-red-100/40 p-8 md:p-12">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center shadow-lg shadow-red-200 mb-6">
                <AlertTriangle className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-3">Your access has expired</h2>
              <p className="text-slate-600 mb-2">
                Message Generator, Comment Generator, Keyword Research and History are locked until your access is renewed.
              </p>
              <p className="text-slate-500 text-sm mb-8">
                আপনার অ্যাক্সেসের মেয়াদ শেষ হয়ে গেছে। রিনিউ করতে WhatsApp-এ যোগাযোগ করুন।
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold shadow-lg shadow-red-200 hover:opacity-90 transition"
              >
                Renew Access on WhatsApp
              </a>
              <p className="mt-4 text-xs text-slate-400">+880 1959 289905</p>
            </div>
          ) : (
            children
          )}
        </div>
      </main>
    </div>
  );
}
