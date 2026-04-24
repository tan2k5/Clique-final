"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const cleanEmail = email.trim().toLowerCase();
    
    // 1. REGEX VALIDATION: Only numbers allowed before @apsit.edu.in
    const studentEmailRegex = /^\d+@apsit\.edu\.in$/;

    if (!studentEmailRegex.test(cleanEmail)) {
      setMessage("❌ INVALID ID: Use your Moodle ID (numbers only) @apsit.edu.in");
      setLoading(false);
      return;
    }

    try {
      // 2. Create User in Supabase Auth
      const { data, error: authError } = await supabase.auth.signUp({
        email: cleanEmail,
        password: password,
        options: { 
          data: { 
            full_name: fullName, 
            role: 'student' 
          } 
        },
      });

      if (authError) {
        setMessage(`❌ ${authError.message}`);
      } else if (data.user) {
        // 3. Create Profile Entry in your Database Table
        const { error: dbError } = await supabase.from('profiles').insert([
          { 
            id: data.user.id, 
            full_name: fullName, 
            email: cleanEmail, 
            role: 'student' 
          }
        ]);

        if (dbError) {
          setMessage(`❌ DB Error: ${dbError.message}`);
        } else {
          setMessage("✅ Success! You can now login.");
          setEmail(""); 
          setPassword(""); 
          setFullName("");
          // Optional: redirect to login after a short delay
          setTimeout(() => router.push("/login"), 2000);
        }
      }
    } catch (err) {
      setMessage("❌ Connection error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#F0FDFD] p-4 font-sans selection:bg-[#38D1B4] selection:text-white">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-[0_20px_60px_rgba(255,203,128,0.15)] w-full max-w-md border border-[#FFCB80]/30 relative overflow-hidden">
        {/* Decorative element */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-[#FFCB80] opacity-10 rounded-bl-full"></div>

        <div className="relative z-10">
          <div className="w-16 h-16 bg-[#FFCB80] rounded-2xl flex items-center justify-center text-3xl mb-6 mx-auto shadow-inner">
            📝
          </div>
          <h2 className="text-3xl font-black mb-2 text-center text-slate-900 italic tracking-tighter uppercase">Join Clique</h2>
          <p className="text-center text-slate-500 font-bold mb-8 text-[10px] uppercase tracking-[0.3em]">Create Student Account</p>
          
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-[#008080] uppercase tracking-[0.2em] ml-2">Full Name</label>
              <input
                type="text"
                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 placeholder:text-slate-300 focus:ring-2 focus:ring-[#FFCB80] focus:outline-none transition-all font-medium"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-[#008080] uppercase tracking-[0.2em] ml-2">Moodle Email</label>
              <input
                type="email"
                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 placeholder:text-slate-300 focus:ring-2 focus:ring-[#FFCB80] focus:outline-none transition-all font-medium"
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
                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 placeholder:text-slate-300 focus:ring-2 focus:ring-[#FFCB80] focus:outline-none transition-all font-medium"
                placeholder="Min. 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#38D1B4] text-white p-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-[#38D1B4]/30 hover:bg-[#008080] hover:-translate-y-1 transition-all active:scale-95 disabled:opacity-50 mt-4"
            >
              {loading ? "CREATING..." : "CREATE ACCOUNT →"}
            </button>
          </form>

          {message && (
            <div className={`mt-6 text-center text-[10px] font-black uppercase tracking-widest p-4 rounded-xl border ${
              message.includes("✅") 
                ? "bg-[#CCFFFF] text-[#008080] border-[#CCFFFF]" 
                : "bg-rose-50 text-rose-500 border-rose-100"
            }`}>
              {message}
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-slate-50">
            <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Already registered? <Link href="/login" className="text-[#008080] hover:underline ml-1">Log in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}