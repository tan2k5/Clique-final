"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function AlumniRegister() {
  const [formData, setFormData] = useState({ email: "", password: "", fullName: "", batch: "" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    // 1. Create the Auth Account
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: formData.email.trim(),
      password: formData.password,
    });

    if (authError) {
      setMessage(`❌ Auth Error: ${authError.message}`);
      setLoading(false);
      return;
    }

    if (authData.user) {
      // 2. Create the Profile Row (The part that was missing!)
      const { error: profileError } = await supabase.from("profiles").insert([
        {
          id: authData.user.id,        // Matches the Auth UID
          full_name: formData.fullName, 
          email: formData.email.trim(),
          role: "alumni",
          department: formData.batch,   // Using department for Batch Year
          approved: false,              // Starts as False
        },
      ]);

      if (profileError) {
        console.error("Insertion Error:", profileError);
        setMessage(`❌ Profile Error: ${profileError.message}`);
      } else {
        setMessage("✅ Request Sent! Please wait for Admin approval.");
        setTimeout(() => router.push("/alumni-login"), 3000);
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#FFFBF5] flex items-center justify-center p-6 text-slate-900 font-sans">
      <div className="bg-white p-10 rounded-[3rem] shadow-2xl border border-[#FFCB80]/20 w-full max-w-md">
        <h2 className="text-4xl font-black italic mb-2">Alumni <span className="text-[#FFCB80] not-italic">Join</span></h2>
        <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mb-8">Verification Required</p>
        
        <form onSubmit={handleRegister} className="space-y-5">
          <input className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-[#FFCB80]" placeholder="Full Name" onChange={(e) => setFormData({...formData, fullName: e.target.value})} required />
          <input className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-[#FFCB80]" placeholder="Email" type="email" onChange={(e) => setFormData({...formData, email: e.target.value})} required />
          <input className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-[#FFCB80]" placeholder="Batch Year (e.g. 2024)" onChange={(e) => setFormData({...formData, batch: e.target.value})} required />
          <input className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-[#FFCB80]" placeholder="Password" type="password" onChange={(e) => setFormData({...formData, password: e.target.value})} required />
          <button className="w-full bg-[#008080] text-white p-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg hover:bg-[#38D1B4] transition-all">
            {loading ? "SENDING..." : "SUBMIT REQUEST →"}
          </button>
        </form>
        {message && <p className={`mt-6 p-4 rounded-2xl text-xs font-bold text-center ${message.includes('❌') ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>{message}</p>}
      </div>
    </div>
  );
}