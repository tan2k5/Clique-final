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
      // 1. Check if the email exists in our specific admin_users table
      const { data: adminRecord, error: dbError } = await supabase
        .from("admin_users")
        .select("role")
        .eq("email", cleanEmail)
        .single();

      if (dbError || !adminRecord) {
        setMessage("❌ Access Denied: This email is not on the Admin list.");
        setLoading(false);
        return;
      }

      // 2. If they are on the list, attempt the actual login
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: password,
      });

      if (authError) {
        setMessage(`❌ Login Failed: Check your password.`);
      } else {
        // Success! Go to the admin-panel folder
        router.push("/admin-panel");
      }
    } catch (err) {
      setMessage("❌ Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#F0FDFD] p-4">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,128,128,0.1)] w-full max-w-md border-b-8 border-[#FFEA80]">
        <div className="w-16 h-16 bg-[#008080] text-[#CCFFFF] rounded-2xl flex items-center justify-center text-3xl mb-6 mx-auto shadow-lg">
          🔑
        </div>
        <h2 className="text-3xl font-black mb-2 text-center text-slate-900 italic">Staff Portal</h2>
        <p className="text-center text-slate-500 font-bold mb-8 text-xs uppercase tracking-[0.3em]">APSIT Admin & Faculty</p>
        
        <form onSubmit={handleAdminLogin} className="space-y-5">
          <div>
            <label className="block text-[10px] font-black text-[#008080] uppercase tracking-[0.3em] mb-2 ml-1">Official Email</label>
            <input
              type="email"
              className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 placeholder:text-slate-300 focus:ring-2 focus:ring-[#38D1B4] outline-none"
              placeholder="admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-[#008080] uppercase tracking-[0.3em] mb-2 ml-1">Password</label>
            <input
              type="password"
              className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 placeholder:text-slate-300 focus:ring-2 focus:ring-[#38D1B4] outline-none"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#008080] text-white p-4 rounded-2xl font-black uppercase tracking-widest shadow-lg hover:bg-[#38D1B4] transition-all active:scale-95 disabled:opacity-50"
          >
            {loading ? "AUTHENTICATING..." : "VERIFY & ENTER"}
          </button>
        </form>

        {message && (
          <p className="mt-6 text-center text-xs font-bold text-red-600 bg-red-50 p-4 rounded-2xl border border-red-100">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}