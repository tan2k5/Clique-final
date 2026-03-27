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
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password: password,
      });

      if (authError) {
        setMessage(`❌ ${authError.message}`);
        setLoading(false);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", authData.user.id)
        .single();

      if (profileError) {
        setMessage("❌ Profile not found. Please register first.");
        setLoading(false);
        return;
      }

      profile.role === "admin" ? router.push("/admin-panel") : router.push("/dashboard");

    } catch (err) {
      setMessage("❌ Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#F0FDFD] p-4">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,128,128,0.1)] w-full max-w-md border border-[#CCFFFF]">
        <div className="w-16 h-16 bg-[#CCFFFF] rounded-2xl flex items-center justify-center text-3xl mb-6 mx-auto">
          🔑
        </div>
        <h2 className="text-3xl font-black mb-2 text-center text-slate-900 italic">Welcome Back</h2>
        <p className="text-center text-slate-500 font-medium mb-8 text-sm uppercase tracking-widest">Clique Login</p>
        
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-black text-[#008080] uppercase tracking-widest mb-2 ml-1">Apait Email</label>
            <input
              type="email"
              className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 placeholder:text-slate-300 focus:ring-2 focus:ring-[#38D1B4] focus:outline-none transition-all"
              placeholder="moodleid@apsit.edu.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-black text-[#008080] uppercase tracking-widest mb-2 ml-1">Password</label>
            <input
              type="password"
              className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 placeholder:text-slate-300 focus:ring-2 focus:ring-[#38D1B4] focus:outline-none transition-all"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#008080] text-white p-4 rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-[#008080]/30 hover:bg-[#38D1B4] hover:shadow-[#38D1B4]/30 transition-all active:scale-95 disabled:opacity-50"
          >
            {loading ? "VERIFYING..." : "LOG IN"}
          </button>
        </form>

        {message && <p className="mt-6 text-center text-xs font-bold text-red-500 bg-red-50 p-3 rounded-xl">{message}</p>}

        <p className="mt-8 text-center text-sm font-medium text-slate-400">
          New student? <Link href="/register" className="text-[#008080] font-black hover:underline ml-1">Register here</Link>
        </p>
      </div>
    </div>
  );
}