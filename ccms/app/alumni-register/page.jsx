"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AlumniRegister() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    department: "",
    gradYear: ""
  });

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
    });

    if (authError) {
      alert("Registration Error: " + authError.message);
      setLoading(false);
      return;
    }

    if (authData.user) {
      const { error: profileError } = await supabase
        .from("profiles")
        .insert([
          {
            id: authData.user.id, 
            full_name: formData.fullName,
            email: formData.email,
            department: formData.department,
            graduation_year: formData.gradYear, 
            role: "alumni",
            approved: false, 
            status: "pending", 
            updated_at: new Date().toISOString()
          },
        ]);

      if (profileError) {
        alert("Profile Error: " + profileError.message);
      } else {
        alert("🚀 Request Submitted! Your profile is now under review. Please wait for Admin validation.");
        router.push("/alumni-login");
      }
    }
    setLoading(false);
  };

  const inputStyle = "w-full p-4 bg-[#F8F9FB] border-2 border-slate-100 rounded-2xl font-bold text-slate-800 outline-none focus:border-[#008080] focus:bg-white transition-all mb-1";

  return (
    <div className="min-h-screen bg-[#FFFDF8] flex items-center justify-center p-6 font-sans">
      <div className="max-w-xl w-full bg-white rounded-[3rem] p-10 md:p-14 shadow-2xl border border-slate-100">
        
        <div className="text-center mb-10">
          <div className="inline-block px-4 py-1.5 bg-[#F0FDFD] text-[#008080] rounded-full text-[10px] font-black uppercase tracking-widest mb-4">
            Alumni Network
          </div>
          <h1 className="text-5xl font-black uppercase italic tracking-tighter text-slate-900 leading-none mb-4">
            Request Access.
          </h1>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-slate-400">
            Submit your profile for admin validation
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-[#008080] ml-2 mb-1 block">Full Name</label>
            <input 
              className={inputStyle} 
              placeholder="Full Name" 
              onChange={e => setFormData({...formData, fullName: e.target.value})} 
              required 
            />
          </div>

          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-[#008080] ml-2 mb-1 block">Email Address</label>
            <input 
              className={inputStyle} 
              type="email" 
              placeholder="email@example.com" 
              onChange={e => setFormData({...formData, email: e.target.value})} 
              required 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-[#008080] ml-2 mb-1 block">Department</label>
              <input 
                className={inputStyle} 
                placeholder="e.g. IT" 
                onChange={e => setFormData({...formData, department: e.target.value})} 
                required 
              />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-[#008080] ml-2 mb-1 block">Grad Year</label>
              <input 
                className={inputStyle} 
                type="text" 
                placeholder="2024" 
                onChange={e => setFormData({...formData, gradYear: e.target.value})} 
                required 
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-[#008080] ml-2 mb-1 block">Create Password</label>
            <input 
              className={inputStyle} 
              type="password" 
              placeholder="••••••••" 
              onChange={e => setFormData({...formData, password: e.target.value})} 
              required 
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading} 
            className="w-full bg-[#008080] text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-900 transition-all shadow-lg mt-4 active:scale-95 disabled:opacity-50"
          >
            {loading ? "SUBMITTING..." : "SUBMIT FOR APPROVAL →"}
          </button>
        </form>

        {/* Verification Notice Section */}
        <div className="mt-8 p-6 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
          <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-800 mb-2 flex items-center gap-2">
            <span className="text-lg">📎</span> Verification Required
          </h4>
          <p className="text-[11px] font-bold text-slate-500 leading-relaxed uppercase tracking-tight">
            To expedite your approval, please email a copy of your <span className="text-[#008080]">Marksheet or Degree Certificate</span> to 
            <span className="text-slate-800"> alumni.verify@apsit.edu.in</span>. 
            Accounts without valid documentation will not be granted access.
          </p>
        </div>

        <div className="mt-8 text-center">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Already have an account? <Link href="/alumni-login" className="text-[#008080] cursor-pointer hover:underline">Log In</Link>
            </p>
        </div>
      </div>
    </div>
  );
}