"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      // 1. Authenticate credentials
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password: password,
      });

      if (authError) {
        setMessage(`❌ ${authError.message}`);
        setLoading(false);
        return;
      }

      // 2. Fetch the user's role and approval status
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role, approved")
        .eq("id", authData.user.id)
        .single();

      if (profileError || !profile) {
        await supabase.auth.signOut();
        setMessage("❌ Profile not found. Please register as a student first.");
        setLoading(false);
        return;
      }

      // 3. ROLE GATE: Only allow Students here
      if (profile.role === "student") {
        router.push("/dashboard");
      } 
      // 4. Redirect Alumni who accidentally came here
      else if (profile.role === "alumni") {
        await supabase.auth.signOut();
        setMessage("❌ Alumni detected. Please login through the Alumni Portal.");
      }
      // 5. Catch-all for other roles (like staff)
      else {
        await supabase.auth.signOut();
        setMessage("❌ Unauthorized role for this portal.");
      }

    } catch (err) {
      setMessage("❌ Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#F0FDFD] p-4 font-sans selection:bg-[#38D1B4] selection:text-white">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,128,128,0.1)] w-full max-w-md border border-[#CCFFFF] relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-[#CCFFFF] opacity-20 rounded-bl-full -z-0"></div>
        
        <div className="relative z-10">
            <div className="w-16 h-16 bg-[#CCFFFF] rounded-2xl flex items-center justify-center text-3xl mb-6 mx-auto shadow-sm">
                🔑
            </div>
            <h2 className="text-3xl font-black mb-2 text-center text-slate-900 italic tracking-tighter uppercase">Student Login</h2>
            <p className="text-center text-slate-500 font-bold mb-8 text-[10px] uppercase tracking-[0.3em]">Clique Management System</p>
            
            <form onSubmit={handleLogin} className="space-y-5">
            <div>
                <label className="block text-[10px] font-black text-[#008080] uppercase tracking-widest mb-2 ml-1">APSIT Email</label>
                <input
                type="email"
                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 placeholder:text-slate-300 focus:ring-2 focus:ring-[#38D1B4] focus:outline-none transition-all font-medium"
                placeholder="moodleid@apsit.edu.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                />
            </div>

            <div>
                <label className="block text-[10px] font-black text-[#008080] uppercase tracking-widest mb-2 ml-1">Password</label>
                <input
                type="password"
                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 placeholder:text-slate-300 focus:ring-2 focus:ring-[#38D1B4] focus:outline-none transition-all font-medium"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                />
            </div>

            <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#008080] text-white p-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-[#008080]/30 hover:bg-[#38D1B4] hover:-translate-y-1 transition-all active:scale-95 disabled:opacity-50"
            >
                {loading ? "VERIFYING..." : "ENTER CAMPUS →"}
            </button>
            </form>

            {message && (
                <div className="mt-6 text-center text-[10px] font-black uppercase tracking-widest text-rose-500 bg-rose-50 p-4 rounded-xl border border-rose-100">
                    {message}
                </div>
            )}

            <div className="mt-10 pt-6 border-t border-slate-50">
                <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    New student? <Link href="/register" className="text-[#008080] hover:underline ml-1">Create Account</Link>
                </p>
                <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">
                    Are you Alumni? <Link href="/alumni-login" className="text-[#FFCB80] hover:underline ml-1">Alumni Portal</Link>
                </p>
            </div>
        </div>
      </div>
    </div>
  );
}