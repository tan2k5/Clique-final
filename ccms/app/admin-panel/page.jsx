"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { 
  Newspaper, PlusCircle, LayoutDashboard, 
  ChevronRight, Megaphone, Zap, Radio 
} from "lucide-react"; // Added for better visual cues

export default function AdminDashboard() {
  const [adminData, setAdminData] = useState(null);
  const [pendingAlumni, setPendingAlumni] = useState([]);
  // Added 'news' to stats
  const [stats, setStats] = useState({ members: 0, events: 0, clubs: 0, news: 0 });
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchData = async () => {
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      router.push("/admin-login");
      return;
    }

    const { data: adminRecord, error: dbError } = await supabase
      .from("admin_users")
      .select("email, role")
      .eq("email", user.email)
      .single();

    if (dbError || !adminRecord) {
      router.push("/"); 
      return;
    }
    setAdminData(adminRecord);

    const { data: alumniRequests } = await supabase
      .from("profiles")
      .select("*")
      .eq("role", "alumni")
      .eq("approved", false);
    setPendingAlumni(alumniRequests || []);

    // Fetch Dynamic Stats
    const { count: memberCount } = await supabase.from("profiles").select("*", { count: 'exact', head: true });
    const { count: eventCount } = await supabase.from("events").select("*", { count: 'exact', head: true });
    const { count: clubCount } = await supabase.from("clubs").select("*", { count: 'exact', head: true });
    const { count: newsCount } = await supabase.from("news").select("*", { count: 'exact', head: true }); // New Count

    setStats({
      members: memberCount || 0,
      events: eventCount || 0,
      clubs: clubCount || 0,
      news: newsCount || 0
    });

    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [router]);

  // ... handleApprove and handleLogout stay the same ...
  const handleApprove = async (id) => {
    setPendingAlumni(prev => prev.filter(alumni => alumni.id !== id));
    const { error } = await supabase.from("profiles").update({ approved: true }).eq("id", id);
    if (error) {
      alert("❌ Error: " + error.message);
      fetchData();
    } else {
      fetchData(); 
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/admin-login");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F0FDFD]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#008080] border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
          <p className="text-[#008080] font-black italic tracking-[0.2em] uppercase text-xs">Syncing Command Center...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0FDFD] font-sans pb-20 selection:bg-[#38D1B4] selection:text-white">
      {/* Navbar - Kept your original logic */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 px-8 py-4 flex justify-between items-center border-b border-[#CCFFFF] shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#008080] rounded-xl flex items-center justify-center text-white shadow-lg shadow-[#008080]/20 text-xl">🛡️</div>
          <h1 className="text-xl font-black tracking-tighter text-slate-900 uppercase italic">
            APSIT <span className="text-[#008080] not-italic">CCMS</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] uppercase font-black text-[#38D1B4] tracking-[0.2em]">Authorized Admin</p>
            <p className="text-sm font-bold text-slate-700">{adminData?.email}</p>
          </div>
          <button onClick={handleLogout} className="bg-rose-50 text-rose-600 px-6 py-2.5 rounded-xl font-black text-[10px] tracking-widest hover:bg-rose-600 hover:text-white transition-all shadow-sm active:scale-95">
            LOGOUT
          </button>
        </div>
      </nav>

      <main className="p-8 max-w-6xl mx-auto mt-8">
        <header className="mb-12">
          <div className="inline-block px-4 py-1.5 bg-[#FFEA80] text-[#008080] rounded-full text-[10px] font-black uppercase tracking-widest mb-4 shadow-sm border border-[#FFCB80]/30">
            Control Center v1.2
          </div>
          <h2 className="text-6xl font-black text-slate-900 tracking-tight italic">Command <span className="text-[#008080] not-italic">Center</span>.</h2>
          <p className="text-slate-500 font-bold mt-2 uppercase tracking-widest text-[10px]">One Admin. Complete Authority.</p>
        </header>

        {/* --- 1. UPDATED FEATURE PANELS (3 COLUMNS) --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Create New Club */}
          <div 
            onClick={() => router.push("/admin-club-new")}
            className="bg-white p-8 rounded-[3rem] border-b-[10px] border-[#38D1B4] shadow-2xl cursor-pointer hover:-translate-y-2 transition-all group"
          >
            <div className="w-16 h-16 bg-[#F0FDFD] rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:rotate-12 transition-transform">✨</div>
            <h3 className="text-xl font-black italic uppercase text-slate-900 leading-none">Launch <br/> Club</h3>
            <p className="text-slate-400 text-[9px] font-black uppercase tracking-widest mt-3">Initial Setup</p>
          </div>

          {/* Manage Registry */}
          <div 
            onClick={() => router.push("/admin-club-manage")}
            className="bg-white p-8 rounded-[3rem] border-b-[10px] border-[#008080] shadow-2xl cursor-pointer hover:-translate-y-2 transition-all group"
          >
            <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:-rotate-12 transition-transform">📂</div>
            <h3 className="text-xl font-black italic uppercase text-slate-900 leading-none">Manage <br/> Registry</h3>
            <p className="text-slate-400 text-[9px] font-black uppercase tracking-widest mt-3">{stats.clubs} Active Units</p>
          </div>

          {/* --- NEW: NEWSFEED MODERATION --- */}
          <div 
            onClick={() => router.push("/news-new")}
            className="bg-white p-8 rounded-[3rem] border-b-[10px] border-[#FFCB80] shadow-2xl cursor-pointer hover:-translate-y-2 transition-all group"
          >
            <div className="w-16 h-16 bg-[#FFFDF0] rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform">🗞️</div>
            <h3 className="text-xl font-black italic uppercase text-slate-900 leading-none">Global <br/> Newsfeed</h3>
            <p className="text-slate-400 text-[9px] font-black uppercase tracking-widest mt-3">Broadcast Intelligence</p>
          </div>
        </div>

        {/* --- 2. DYNAMIC STATS (Including News) --- */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          {[
            { label: "Members", val: stats.members, color: "bg-[#CCFFFF]" },
            { label: "Pending", val: pendingAlumni.length, color: "bg-[#FFEA80]" },
            { label: "Clubs", val: stats.clubs, color: "bg-[#FFCB80]" },
            { label: "News", val: stats.news, color: "bg-[#38D1B4]" }, // Added Stat
          ].map((stat, i) => (
            <div key={i} className="p-6 rounded-[2.5rem] shadow-xl border border-white flex flex-col justify-between h-44 bg-white relative overflow-hidden group hover:-translate-y-1 transition-all">
              <div className={`absolute top-0 right-0 w-24 h-24 ${stat.color} opacity-20 rounded-bl-full`}></div>
              <h3 className="text-slate-400 text-[8px] font-black uppercase tracking-[0.2em] z-10">{stat.label}</h3>
              <p className="text-5xl font-black tracking-tighter z-10 text-slate-800 tabular-nums">
                {stat.val < 10 ? `0${stat.val}` : stat.val}
              </p>
            </div>
          ))}
        </div>

        {/* 3. ALUMNI APPROVAL SECTION - Unchanged */}
        <section className="bg-white p-10 rounded-[3.5rem] shadow-2xl shadow-slate-200/60 border border-slate-50 mb-12">
          <div className="flex justify-between items-center mb-10">
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-widest flex items-center gap-3">
              <span className="w-3 h-3 bg-[#FFCB80] rounded-full animate-pulse"></span>
              Pending Verifications
            </h3>
            <span className="bg-slate-50 text-slate-400 text-[10px] px-4 py-1 rounded-full font-bold uppercase tracking-widest">
              Queue: {pendingAlumni.length}
            </span>
          </div>
          
          {pendingAlumni.length === 0 ? (
            <div className="py-12 text-center bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-100">
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs italic">All clear! No pending requests.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {pendingAlumni.map((request) => (
                <div key={request.id} className="group flex items-center justify-between p-7 bg-[#F0FDFD] rounded-[2.5rem] border border-[#CCFFFF] hover:border-[#38D1B4] transition-all hover:bg-white hover:shadow-xl hover:shadow-[#008080]/5">
                  <div>
                    <p className="font-black text-slate-900 text-xl italic tracking-tight">{request.full_name}</p>
                    <div className="flex gap-3 mt-1">
                      <span className="text-[10px] font-black text-[#008080] uppercase bg-[#CCFFFF] px-2 py-0.5 rounded-md">Dept: {request.department}</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{request.email}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleApprove(request.id)}
                    className="bg-[#008080] text-white px-8 py-4 rounded-[1.5rem] font-black text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-[#008080]/20 hover:bg-[#38D1B4] hover:-translate-y-1 transition-all active:scale-95"
                  >
                    Approve Entry
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 4. BROADCAST & NEWS TOOLS */}
        <section className="bg-white p-10 rounded-[3.5rem] shadow-2xl shadow-slate-200/60 border border-slate-50">
          <h3 className="text-lg font-black mb-8 text-slate-800 uppercase tracking-widest flex items-center gap-3">
            <span className="w-3 h-3 bg-[#38D1B4] rounded-full"></span>
            Broadcast & Analytics
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            {/* Direct News Post Button */}
            <button 
              onClick={() => router.push("/news-new")}
              className="bg-[#008080] text-white p-8 rounded-[2.5rem] font-black uppercase tracking-widest text-[11px] shadow-sm transition-all flex flex-col items-center gap-4 active:scale-95 hover:bg-[#38D1B4]"
            >
              <span className="text-4xl">🗞️</span>
              Post News
            </button>
            
            <button className="bg-white border-2 border-slate-100 text-slate-700 p-8 rounded-[2.5rem] font-black uppercase tracking-widest text-[11px] hover:border-[#CCFFFF] hover:bg-[#F0FDFD] transition-all flex flex-col items-center gap-4 active:scale-95">
              <span className="text-4xl">📢</span>
              Global Alert
            </button>

            <button className="bg-white border-2 border-slate-100 text-slate-700 p-8 rounded-[2.5rem] font-black uppercase tracking-widest text-[11px] hover:border-[#CCFFFF] hover:bg-[#F0FDFD] transition-all flex flex-col items-center gap-4 active:scale-95">
              <span className="text-4xl">📅</span>
              Events
            </button>

            <button className="bg-white border-2 border-slate-100 text-slate-700 p-8 rounded-[2.5rem] font-black uppercase tracking-widest text-[11px] hover:border-[#FFEA80] hover:bg-[#FFFDF0] transition-all flex flex-col items-center gap-4 active:scale-95">
              <span className="text-4xl">📊</span>
              Analytics
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}