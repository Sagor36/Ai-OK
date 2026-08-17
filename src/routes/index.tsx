import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { useNavigate } from "@tanstack/react-router";
import { ShieldCheck, UserPlus, LogIn, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPending, setShowPending] = useState(false);
  const navigate = useNavigate();

  const WHATSAPP_NUMBER = "+8801959289905";
  const WHATSAPP_LINK = `https://wa.me/8801959289905`;

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { data: profile } = await supabase.from('profiles').select('status').eq('id', session.user.id).maybeSingle();
        if (session.user.email === 'admin@gmail.com' || profile?.status === 'approved') {
          navigate({ to: "/dashboard" as any });
        } else if (profile?.status === 'pending') {
          setShowPending(true);
        }
      }
    };
    checkUser();
  }, [navigate]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          const msg = (error.message || "").toLowerCase();
          // Unconfirmed / inactive accounts should see the activation notice, not a raw error
          if (msg.includes("not confirmed") || msg.includes("email not confirmed") || msg.includes("confirm")) {
            setShowPending(true);
            return;
          }
          throw error;
        }
        
        const { data: profile } = await supabase.from('profiles').select('status').eq('id', data.user.id).maybeSingle();
        
        if (profile?.status === 'approved' || data.user.email === 'admin@gmail.com') {
          toast.success("Logged in successfully!");
          navigate({ to: "/dashboard" as any });
        } else if (profile?.status === 'suspended') {
          toast.error("আপনার অ্যাকাউন্টটি সাসপেন্ড করা হয়েছে।");
        } else {
          setShowPending(true);
        }
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { 
              full_name: fullName,
              phone: phoneNumber
            },
          },
        });
        if (error) throw error;
        setShowPending(true);
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (showPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] p-4">
        <Card className="w-full max-w-md border-none shadow-2xl animate-in zoom-in duration-300 overflow-hidden">
          <div className="h-2 bg-amber-500" />
          <CardHeader className="text-center pt-8">
            <div className="mx-auto w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mb-4">
              <ShieldCheck className="w-10 h-10 text-amber-600" />
            </div>
            <CardTitle className="text-2xl font-black text-slate-900">Account Not Active</CardTitle>
            <CardDescription className="text-lg font-medium text-amber-700 mt-2">
              আপনার অ্যাকাউন্টটি বর্তমানে নিষ্ক্রিয় রয়েছে।
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-6 pb-8">
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <p className="text-slate-600 leading-relaxed font-medium">
                অ্যাকাউন্ট অ্যাক্টিভ করার জন্য আপনাকে নিচের দেওয়া নাম্বারে WhatsApp-এ যোগাযোগ করতে হবে অথবা অ্যাডমিনের সাথে সরাসরি কথা বলতে হবে।
              </p>
              <div className="mt-4 text-xl font-black text-indigo-600 tracking-wider">
                {WHATSAPP_NUMBER}
              </div>
            </div>

            <a 
              href={WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col items-center justify-center p-6 bg-emerald-50 hover:bg-emerald-100 rounded-3xl border-2 border-emerald-200 transition-all duration-300 hover:scale-105"
            >
              <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-200 group-hover:rotate-12 transition-transform">
                <WhatsAppIcon className="w-8 h-8 text-white" />
              </div>
              <span className="mt-4 font-black text-emerald-700 text-lg">Contact WhatsApp</span>
            </a>
          </CardContent>
          <CardFooter className="bg-slate-50 justify-center py-4">
            <Button variant="ghost" onClick={() => setShowPending(false)} className="text-slate-500 hover:text-indigo-600">
              Back to Login
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fcfbf8] p-4 font-sans">
      <Card className="w-full max-w-md border-none shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
        <div className="h-2 bg-gradient-to-r from-indigo-600 to-violet-600" />
        <CardHeader className="text-center pt-8">
          <CardTitle className="text-4xl font-black bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent tracking-tight">
            AI Agent BY SGR
          </CardTitle>
          <CardDescription className="text-base font-medium mt-2">
            {isLogin ? "স্বাগতম! আপনার অ্যাকাউন্টে লগইন করুন" : "নতুন অ্যাকাউন্ট তৈরি করুন"}
          </CardDescription>
        </CardHeader>
        <CardContent className="px-8">
          <form onSubmit={handleAuth} className="space-y-5">
            {!isLogin && (
              <>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700">নাম (Full Name)</label>
                  <div className="relative">
                    <UserPlus className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <Input 
                      placeholder="আপনার নাম লিখুন" 
                      className="pl-10 h-12 bg-slate-50 border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all"
                      value={fullName} 
                      onChange={(e) => setFullName(e.target.value)} 
                      required 
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700">WhatsApp নম্বর</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <Input 
                      placeholder="+8801xxxxxxxxx" 
                      className="pl-10 h-12 bg-slate-50 border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all"
                      value={phoneNumber} 
                      onChange={(e) => setPhoneNumber(e.target.value)} 
                      required 
                    />
                  </div>
                </div>
              </>
            )}
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-slate-700">ইমেইল (Email)</label>
              <div className="relative">
                <LogIn className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <Input 
                  type="email" 
                  placeholder="example@gmail.com" 
                  className="pl-10 h-12 bg-slate-50 border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all"
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  required 
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-slate-700">পাসওয়ার্ড (Password)</label>
              <Input 
                type="password" 
                placeholder="••••••••" 
                className="h-12 bg-slate-50 border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all"
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
              />
            </div>
            <Button type="submit" className="w-full h-12 text-lg font-black rounded-xl bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all active:scale-[0.98]" disabled={loading}>
              {loading ? "লোডিং হচ্ছে..." : isLogin ? "Login" : "Signup"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col items-center space-y-6 px-8 pb-8">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
          >
            {isLogin ? "অ্যাকাউন্ট নেই? সাইন আপ করুন" : "অ্যাকাউন্ট আছে? লগইন করুন"}
          </button>
          
          <div className="relative w-full text-center">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-200"></span>
            </div>
            <span className="relative bg-white px-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Verification</span>
          </div>

          <div className="w-full space-y-4">
            <a 
              href={WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-4 bg-emerald-50 border border-emerald-100 rounded-2xl group hover:bg-emerald-100 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                  <WhatsAppIcon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-[10px] font-black text-emerald-600 uppercase tracking-wider">Contact Admin</p>
                  <p className="text-sm font-bold text-slate-700">{WHATSAPP_NUMBER}</p>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:translate-x-1 transition-transform">
                <Phone className="w-4 h-4 text-emerald-500" />
              </div>
            </a>
            
            <div className="text-[10px] text-center text-slate-400 font-medium px-4">
              অ্যাকাউন্ট ভেরিফিকেশন এবং অ্যাক্টিভেশনের জন্য উপরে দেওয়া WhatsApp নম্বরে যোগাযোগ করুন।
            </div>
          </div>
        </CardFooter>
      </Card>
      
      {/* Absolute floating WhatsApp icon for quick access */}
      <a 
        href={WHATSAPP_LINK}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-transform active:scale-95 group z-50"
      >
        <WhatsAppIcon className="w-8 h-8 text-white" />
        <span className="absolute right-full mr-4 bg-slate-900 text-white text-[10px] font-black px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          Contact SGR
        </span>
      </a>
    </div>
  );
}
