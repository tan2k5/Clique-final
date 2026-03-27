"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AlumniLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    // 1. Authenticate with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password,
    });

    if (authError) {
      setMessage("❌ Invalid email or password.");
      setLoading(false);
      return;
    }

    // 2. Fetch Profile (Fresh check from DB)
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("approved, role")
      .eq("id", authData.user.id)
      .single();

    if (profileError || !profile || profile.role !== "alumni") {
      await supabase.auth.signOut();
      setMessage("❌ Access Denied: Not registered as Alumni.");
      setLoading(false);
      return;
    }

    // 3. The Approval Gate
    // Explicitly check for true to avoid any boolean/string confusion
    if (profile.approved === true) {
      // Success! Move to the new Alumni Home
      router.push("/alumni-home");
    } else {
      // If not approved, kick them out so the local session stays clean
      await supabase.auth.signOut(); 
      setMessage("⏳ Access Pending: Your request is awaiting Admin approval.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFBF5] flex items-center justify-center p-6 font-sans">
      <div className="bg-white p-10 rounded-[3rem] shadow-2xl border border-[#FFCB80]/20 w-full max-w-md">
        
        <header className="mb-10 text-center">
          <div className="inline-block px-3 py-1 bg-[#FFEA80] text-[#008080] rounded-full text-[10px] font-black uppercase tracking-widest mb-4">
            Alumni Gateway
          </div>
          <h2 className="text-4xl font-black text-slate-900 italic tracking-tighter">Welcome Back.</h2>
          <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-2">Enter your legacy credentials</p>
        </header>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="group">
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#008080] mb-2 ml-1">Email Address</label>
            <input 
              type="email"
              className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-[#FFCB80] focus:bg-white transition-all font-medium text-slate-800"
              placeholder="alumni@apsit.edu.in"
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>

          <div className="group">
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#008080] mb-2 ml-1">Password</label>
            <input 
              type="password"
              className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-[#FFCB80] focus:bg-white transition-all font-medium text-slate-800"
              placeholder="••••••••"
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
          </div>

          <button 
            disabled={loading}
            className="w-full bg-[#008080] text-white p-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-[#008080]/20 hover:bg-[#38D1B4] transition-all active:scale-95 disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Sign In →"}
          </button>
        </form>

        {message && (
          <div className={`mt-6 p-4 rounded-2xl text-[11px] font-bold text-center border-2 ${
            message.includes('❌') 
              ? 'bg-rose-50 text-rose-600 border-rose-100' 
              : 'bg-[#FFFDF0] text-[#008080] border-[#FFEA80]'
          }`}>
            {message}
          </div>
        )}

        <div className="mt-10 pt-6 border-t border-slate-50 text-center">
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
            Don't have an account? 
            <Link href="/alumni-register" className="ml-2 text-[#FFCB80] hover:underline">Request Access</Link>
          </p>
        </div>
      </div>
    </div>
  );
}