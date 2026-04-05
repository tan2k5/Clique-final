"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { User, LogOut, LayoutGrid, Send, Clock } from "lucide-react";

export default function AlumniHome() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [clubAchievements, setClubAchievements] = useState([]);
  const router = useRouter();

  useEffect(() => {
    const checkSecurity = async () => {
      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();

      if (authError || !authUser) {
        router.push("/alumni-login");
        return;
      }

      const { data: profile, error: dbError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .single();

      if (dbError || !profile || profile.role !== "alumni" || !profile.approved) {
        console.warn("Unauthorized access attempt to Alumni Home.");
        await supabase.auth.signOut();
        router.push("/alumni-login");
        return;
      }

      setUser(profile);
      setLoading(false);
    };

    checkSecurity();
  }, [router]);

  useEffect(() => {
    const fetchClubs = async () => {
      const { data } = await supabase
        .from("clubs")
        .select("name, achievement, department")
        .not("achievement", "is", null); 
      if (data) setClubAchievements(data);
    };
    fetchClubs();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFBF5] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#FFCB80] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Verifying Credentials...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFBF5] text-slate-900 font-sans p-8 selection:bg-[#FFCB80] selection:text-slate-900">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <header className="flex justify-between items-center mb-16">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white text-xs shadow-lg">🎓</div>
            <h1 className="text-3xl font-black italic tracking-tighter uppercase">
              APSIT <span className="text-[#FFCB80] not-italic">ALUMNI</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            {/* VIEW PROFILE BUTTON */}
            <button 
              onClick={() => router.push("/alumni-profile")}
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest bg-white border-2 border-slate-900 px-6 py-3 rounded-full hover:bg-slate-900 hover:text-white transition-all shadow-md"
            >
              <User size={14} /> Profile
            </button>

            <button 
              onClick={() => supabase.auth.signOut().then(() => router.push("/alumni-login"))}
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest bg-rose-500 text-white px-6 py-3 rounded-full hover:bg-rose-600 transition-all shadow-md"
            >
              <LogOut size={14} /> Logout
            </button>
          </div>
        </header>

        {/* Main Card */}
        <section className="bg-white border-b-[12px] border-[#FFCB80] p-12 rounded-[3.5rem] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.08)] relative overflow-hidden">
          <div className="relative z-10">
            <div className="inline-block px-4 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest mb-6 border border-emerald-100">
              ✓ Verified Account
            </div>
            
            <h2 className="text-7xl font-black tracking-tighter mb-4 italic leading-none">
                Welcome Home,<br/> 
                <span className="text-[#008080] not-italic">{user.full_name?.split(' ')[0] || "Alumni"}.</span>
            </h2>
            
            <p className="text-slate-400 font-bold text-[11px] uppercase tracking-widest mb-8">
                Class of {user.department} • Alumni Member
            </p>

            <p className="text-slate-500 font-medium max-w-md leading-relaxed text-sm">
                Access your executive tools to oversee club achievements, post career opportunities, or manage pending requests.
            </p>
            
            <div className="mt-12 flex flex-wrap gap-4">
              {/* Explore Clubs */}
              <button 
                onClick={() => router.push('/explore-clubs')}
                className="flex items-center gap-3 bg-[#FFCB80] text-slate-900 px-8 py-5 rounded-2xl font-black uppercase text-xs shadow-lg shadow-[#FFCB80]/20 hover:-translate-y-1 transition-all active:scale-95"
              >
                <LayoutGrid size={18} /> Explore Clubs
              </button>

              {/* Post Opportunity */}
              <button 
                onClick={() => router.push('/opportunity-dashboard')}
                className="flex items-center gap-3 bg-slate-900 text-white px-8 py-5 rounded-2xl font-black uppercase text-xs shadow-lg hover:-translate-y-1 transition-all active:scale-95"
              >
                <Send size={18} /> Post Opportunity
              </button>

              {/* Pending Requests */}
              <button 
                onClick={() => router.push('/alumni-request')}
                className="flex items-center gap-3 bg-white border-2 border-slate-100 text-slate-400 px-8 py-5 rounded-2xl font-black uppercase text-xs hover:border-[#008080] hover:text-[#008080] transition-all active:scale-95"
              >
                <Clock size={18} /> Pending Requests
              </button>
            </div>
          </div>

          <div className="absolute top-[-10%] right-[-5%] text-[24rem] font-black text-slate-50/80 leading-none select-none z-0 italic pointer-events-none">
            90s
          </div>
        </section>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-6 mt-8">
            <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Network Status</p>
                <p className="text-2xl font-black italic text-[#FFCB80]">Active Member</p>
            </div>
            <div className="bg-[#CCFFFF] p-8 rounded-[2.5rem] border border-white">
                <p className="text-[10px] font-black uppercase tracking-widest text-[#008080] mb-2">Campus Events</p>
                <p className="text-2xl font-black italic text-slate-900">04 New Invites</p>
            </div>
        </div>

        {/* CLUB HALL OF FAME SECTION */}
        <section className="mt-16 mb-20">
          <h3 className="text-xs font-black uppercase tracking-[0.4em] text-slate-400 mb-8 border-l-4 border-[#FFCB80] pl-4">
            Latest Club <span className="text-[#008080]">Achievements</span>
          </h3>

          <div className="space-y-4">
            {clubAchievements.length > 0 ? (
              clubAchievements.map((item, index) => (
                <div key={index} className="bg-white p-8 rounded-[2rem] border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:shadow-lg transition-all">
                  <div>
                    <span className="text-[9px] font-black text-[#008080] uppercase tracking-widest">{item.department}</span>
                    <h4 className="text-xl font-black italic uppercase text-slate-900">{item.name}</h4>
                  </div>
                  <div className="bg-[#FFFBF5] px-6 py-4 rounded-2xl border-l-4 border-[#FFCB80] flex-1 md:max-w-md">
                    <p className="text-slate-500 text-xs font-bold italic leading-relaxed">
                      "{item.achievement}"
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-slate-300 font-black uppercase text-[10px] tracking-widest text-center py-10 bg-white rounded-[2rem] border-2 border-dashed border-slate-100">
                Awaiting new registry updates...
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}