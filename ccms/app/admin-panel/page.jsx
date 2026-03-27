"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {
  const [adminData, setAdminData] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkAdminStatus = async () => {
      // 1. Get current user
      const { data: { user }, error: authError } = await supabase.auth.getUser();

      if (authError || !user) {
        router.push("/admin-login");
        return;
      }

      // 2. Fetch role from our new 'admin_users' table
      const { data: adminRecord, error: dbError } = await supabase
        .from("admin_users")
        .select("email, role")
        .eq("email", user.email)
        .single();

      // 3. Security Gate
      if (dbError || !adminRecord) {
        console.error("Not an authorized admin.");
        router.push("/"); 
        return;
      }

      setAdminData(adminRecord);
      setLoading(false);
    };

    checkAdminStatus();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/admin-login");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F0FDFD]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#008080] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#008080] font-bold italic tracking-widest uppercase text-xs">Authenticating Staff...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0FDFD] font-sans pb-20">
      {/* Soft Accent Navbar */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 px-8 py-4 flex justify-between items-center border-b border-[#CCFFFF] shadow-sm">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#008080] rounded-xl flex items-center justify-center text-white shadow-lg shadow-[#008080]/20">
                🛡️
            </div>
            <h1 className="text-xl font-black tracking-tighter text-slate-900 uppercase italic">
                APSIT <span className="text-[#008080] not-italic">CCMS</span>
            </h1>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] uppercase font-black text-[#38D1B4] tracking-[0.2em]">Authorized Access</p>
            <p className="text-sm font-bold text-slate-700">{adminData.email}</p>
          </div>
          <button 
            onClick={handleLogout}
            className="bg-rose-50 text-rose-600 px-5 py-2 rounded-xl font-black text-xs tracking-widest hover:bg-rose-600 hover:text-white transition-all shadow-sm active:scale-95"
          >
            LOGOUT
          </button>
        </div>
      </nav>

      <main className="p-8 max-w-6xl mx-auto mt-8">
        <header className="mb-12">
          <div className="inline-block px-4 py-1 bg-[#FFEA80] text-[#008080] rounded-full text-[10px] font-black uppercase tracking-widest mb-4 shadow-sm">
            Control Center v1.0
          </div>
          <h2 className="text-5xl font-black text-slate-900 tracking-tight italic">Welcome, Administrator.</h2>
          <p className="text-slate-500 font-medium mt-2">Manage college clubs, approve events, and track community engagement.</p>
        </header>

        {/* Dashboard Stats Cards - Soft Accent Style */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {[
            { label: "Total Members", val: "128", color: "bg-[#CCFFFF]", text: "text-[#008080]" },
            { label: "Pending Approvals", val: "12", color: "bg-[#FFEA80]", text: "text-[#008080]" },
            { label: "Live Events", val: "04", color: "bg-[#FFCB80]", text: "text-[#008080]" }
          ].map((stat, i) => (
            <div key={i} className={`p-8 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-white flex flex-col justify-between h-48 group transition-all hover:-translate-y-2 bg-white relative overflow-hidden`}>
              <div className={`absolute top-0 right-0 w-24 h-24 ${stat.color} opacity-20 rounded-bl-full`}></div>
              <h3 className="text-slate-400 text-[10px] uppercase font-black tracking-[0.3em] z-10">{stat.label}</h3>
              <p className={`text-6xl font-black tracking-tighter z-10 ${stat.text}`}>{stat.val}</p>
            </div>
          ))}
        </div>

        {/* Quick Actions with Palette Colors */}
        <section className="bg-white p-10 rounded-[3rem] shadow-2xl shadow-slate-200/60 border border-slate-50">
          <h3 className="text-lg font-black mb-8 text-slate-800 uppercase tracking-widest flex items-center gap-3">
            <span className="w-2 h-2 bg-[#38D1B4] rounded-full animate-pulse"></span>
            Management Suite
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <button className="bg-[#008080] text-white p-6 rounded-[2rem] font-black uppercase tracking-widest text-xs shadow-lg shadow-[#008080]/30 hover:bg-[#38D1B4] transition-all flex flex-col items-center gap-4 active:scale-95">
              <span className="text-3xl">➕</span>
              Create New Event
            </button>
            <button className="bg-white border-2 border-slate-100 text-slate-700 p-6 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:border-[#CCFFFF] hover:bg-[#F0FDFD] transition-all flex flex-col items-center gap-4 active:scale-95">
              <span className="text-3xl">👥</span>
              View Member List
            </button>
            <button className="bg-white border-2 border-slate-100 text-slate-700 p-6 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:border-[#FFEA80] hover:bg-[#FFFDF0] transition-all flex flex-col items-center gap-4 active:scale-95">
              <span className="text-3xl">📑</span>
              System Audit Logs
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}