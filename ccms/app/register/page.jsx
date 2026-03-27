"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import Link from "next/link";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.endsWith("@apsit.edu.in")) {
      setMessage("❌ Use @apsit.edu.in email");
      setLoading(false);
      return;
    }

    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email: cleanEmail,
        password: password,
        options: { data: { full_name: fullName, role: 'student' } },
      });

      if (authError) {
        setMessage(`❌ ${authError.message}`);
      } else if (data.user) {
        await supabase.from('profiles').insert([{ id: data.user.id, full_name: fullName, email: cleanEmail, role: 'student' }]);
        setMessage("✅ Success! You can now login.");
        setEmail(""); setPassword(""); setFullName("");
      }
    } catch (err) {
      setMessage("❌ Connection error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#F0FDFD] p-4">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-[0_20px_60px_rgba(255,203,128,0.15)] w-full max-w-md border border-[#FFCB80]/30">
        <div className="w-16 h-16 bg-[#FFCB80] rounded-2xl flex items-center justify-center text-3xl mb-6 mx-auto shadow-inner">
          📝
        </div>
        <h2 className="text-3xl font-black mb-2 text-center text-slate-900 italic">Join CCMS</h2>
        <p className="text-center text-slate-500 font-medium mb-8 text-sm uppercase tracking-widest">Create Student Account</p>
        
        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-[#008080] uppercase tracking-[0.2em] ml-2">Full Name</label>
            <input
              type="text"
              className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 placeholder:text-slate-300 focus:ring-2 focus:ring-[#FFCB80] focus:outline-none transition-all"
              placeholder="John Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-[#008080] uppercase tracking-[0.2em] ml-2">College Email</label>
            <input
              type="email"
              className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 placeholder:text-slate-300 focus:ring-2 focus:ring-[#FFCB80] focus:outline-none transition-all"
              placeholder="moodleid@apsit.edu.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-[#008080] uppercase tracking-[0.2em] ml-2">Password</label>
            <input
              type="password"
              className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 placeholder:text-slate-300 focus:ring-2 focus:ring-[#FFCB80] focus:outline-none transition-all"
              placeholder="Min. 6 chars"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#38D1B4] text-white p-4 rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-[#38D1B4]/30 hover:bg-[#008080] transition-all disabled:opacity-50 mt-4"
          >
            {loading ? "CREATING..." : "CREATE ACCOUNT"}
          </button>
        </form>

        {message && <p className={`mt-6 text-center text-xs font-bold p-3 rounded-xl ${message.includes("✅") ? "bg-[#CCFFFF] text-[#008080]" : "bg-red-50 text-red-500"}`}>{message}</p>}

        <p className="mt-8 text-center text-sm font-medium text-slate-400 tracking-tight">
          Already registered? <Link href="/login" className="text-[#008080] font-black hover:underline ml-1">Log in</Link>
        </p>
      </div>
    </div>
  );
}