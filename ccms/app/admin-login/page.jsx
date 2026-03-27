"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const cleanEmail = email.trim().toLowerCase();

    try {
      // 1. PRE-AUTH CHECK: Verify the email exists in the admin_users table
      const { data: adminRecord, error: dbError } = await supabase
        .from("admin_users")
        .select("role")
        .eq("email", cleanEmail)
        .single();

      if (dbError || !adminRecord) {
        setMessage("❌ Access Denied: Unauthorized staff email.");
        setLoading(false);
        return;
      }

      // 2. AUTHENTICATION: Check the password
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: password,
      });

      if (authError) {
        setMessage(`❌ Login Failed: Incorrect password.`);
        setLoading(false);
        return;
      }

      // 3. POST-AUTH CHECK: Final verification that the Auth ID matches an admin role
      // This is the "Hard Gate" to prevent Students with the same email (unlikely but safe)
      const { data: finalVerify } = await supabase
        .from("admin_users")
        .select("role")
        .eq("email", authData.user.email)
        .single();

      if (!finalVerify) {
        await supabase.auth.signOut();
        setMessage("❌ Security Alert: User not found in Staff Registry.");
      } else {
        // Success! Proceed to the command center
        router.push("/admin-panel");
      }

    } catch (err) {
      setMessage("❌ Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#F0FDFD] p-4 font-sans selection:bg-[#38D1B4] selection:text-white">
      <div className="bg-white p-10 rounded-[3rem] shadow-[0_20px_60px_rgba(0,128,128,0.1)] w-full max-w-md border-b-[10px] border-[#FFEA80] relative overflow-hidden">
        {/* Subtle decorative background */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#FFEA80] opacity-10 rounded-bl-full pointer-events-none"></div>
        
        <div className="relative z-10">
          <div className="w-16 h-16 bg-slate-900 text-[#FFEA80] rounded-2xl flex items-center justify-center text-3xl mb-6 mx-auto shadow-xl ring-4 ring-[#F0FDFD]">
            🛡️
          </div>
          <h2 className="text-3xl font-black mb-2 text-center text-slate-900 italic tracking-tighter uppercase">Staff Portal</h2>
          <p className="text-center text-slate-400 font-bold mb-10 text-[10px] uppercase tracking-[0.4em]">Authorized Personnel Only</p>
          
          <form onSubmit={handleAdminLogin} className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-[#008080] uppercase tracking-[0.2em] mb-2 ml-1">Official Email</label>
              <input
                type="email"
                className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-slate-900 placeholder:text-slate-300 focus:border-[#38D1B4] focus:bg-white outline-none transition-all font-medium"
                placeholder="faculty@apsit.edu.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-[#008080] uppercase tracking-[0.2em] mb-2 ml-1">Password</label>
              <input
                type="password"
                className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-slate-900 placeholder:text-slate-300 focus:border-[#38D1B4] focus:bg-white outline-none transition-all font-medium"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 text-white p-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-slate-200 hover:bg-[#008080] hover:-translate-y-1 transition-all active:scale-95 disabled:opacity-50"
            >
              {loading ? "AUTHENTICATING..." : "VERIFY & ENTER →"}
            </button>
          </form>

          {message && (
            <div className="mt-8 text-center text-[10px] font-black uppercase tracking-[0.15em] text-rose-600 bg-rose-50 p-4 rounded-2xl border border-rose-100 animate-pulse">
              {message}
            </div>
          )}
        </div>
      </div>
      
      {/* Return link for safety */}
      <button 
        onClick={() => router.push('/')}
        className="mt-8 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors"
      >
        ← Back to Campus Gateway
      </button>
    </div>
  );
}