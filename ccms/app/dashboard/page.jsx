"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { 
  User, Calendar, LayoutDashboard, 
  Users, LogOut, Loader2, CheckCircle2,
  Briefcase, ArrowUpRight, Sparkles, Clock, 
  MapPin, Zap, ChevronRight, Layers, Trophy,
  Newspaper, Radio, barChart, BarChart3
} from "lucide-react";

export default function StudentDashboard() {
  const [clubs, setClubs] = useState([]);
  const [events, setEvents] = useState([]);
  const [recentOpportunities, setRecentOpportunities] = useState([]);
  const [attendedEvents, setAttendedEvents] = useState([]); 
  const [news, setNews] = useState([]); 
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const getDashboardData = async () => {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return router.push("/login");

      // --- LIVE FETCH FROM BACKEND ---
      const [clubsRes, profileRes, eventsRes, attendanceRes, opsRes, newsRes] = await Promise.all([
        supabase.from("clubs").select("name, purpose, id").limit(3),
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase.from("events").select("*").order("date", { ascending: true }).limit(2),
        supabase.from("event_registrations").select("*").eq("user_id", user.id).eq("attendance_status", "present"),
        supabase.from("opportunities").select("*").order("created_at", { ascending: false }).limit(2),
        // FETCHING REAL NEWS FROM YOUR NEWS TABLE
        supabase.from("news").select("title").order("created_at", { ascending: false }).limit(1)
      ]);

      setProfile(profileRes.data);
      setClubs(clubsRes.data || []);
      setEvents(eventsRes.data || []);
      setAttendedEvents(attendanceRes.data || []);
      setRecentOpportunities(opsRes.data || []);
      setNews(newsRes.data || []);
      setLoading(false);
    };
    getDashboardData();
  }, [router]);

  if (loading) return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-[#E0F2F1]">
        <Loader2 className="animate-spin text-[#38D1B4]" size={40} />
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F0F7F7] font-sans text-[#020617] selection:bg-[#38D1B4]/30">
      
      {/* --- SIDEBAR --- */}
      <aside className="w-24 lg:w-72 bg-[#020617] hidden md:flex flex-col p-8 text-white relative overflow-hidden">
        <div className="absolute -top-20 -left-20 w-40 h-40 bg-[#38D1B4]/10 rounded-full blur-3xl"></div>
        
        <div className="mb-16 px-2 flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 bg-yellow-400 rounded-xl flex items-center justify-center text-[#020617] shadow-[0_0_15px_rgba(250,204,21,0.3)]">
            <Zap size={20} fill="currentColor"/>
          </div>
          <h1 className="hidden lg:block text-xl font-black tracking-tighter uppercase italic">Clique<span className="text-[#38D1B4]">.</span></h1>
        </div>

        <nav className="space-y-4 flex-1 w-full relative z-10">
          {[
            { label: 'Overview', icon: LayoutDashboard, active: true, path: '#' },
            { label: 'Newsfeed', icon: Newspaper, path: '/news-dashboard' },
            { label: 'Elite Ranking', icon: BarChart3, path: '/leaderboard' }, // --- NEW LEADERBOARD LINK ---
            { label: 'Communities', icon: Users, path: '/explore-clubs' },
            { label: 'Referrals', icon: Briefcase, path: '/student-opportunity' },
            { label: 'Events Hub', icon: Calendar, path: '/explore-events' }
          ].map((item) => (
            <button 
              key={item.label}
              onClick={() => item.path !== '#' && router.push(item.path)}
              className={`group w-full flex items-center gap-4 p-4 rounded-2xl transition-all ${item.active ? 'bg-[#38D1B4]/10 text-[#38D1B4] border border-[#38D1B4]/20' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
            >
              <item.icon size={20} strokeWidth={item.active ? 2.5 : 2}/>
              <span className="hidden lg:block text-[11px] font-black uppercase tracking-widest">{item.label}</span>
            </button>
          ))}
        </nav>

        <button onClick={() => supabase.auth.signOut().then(() => router.push('/login'))} className="flex items-center gap-4 p-4 text-slate-500 hover:text-yellow-400 transition-colors relative z-10">
          <LogOut size={20}/>
          <span className="hidden lg:block text-[10px] font-black uppercase tracking-widest">Sign Out</span>
        </button>
      </aside>

      {/* --- CONTENT AREA --- */}
      <main className="flex-1 p-6 lg:p-14 overflow-y-auto">
        
        {/* HEADER SECTION */}
        <header className="flex justify-between items-end mb-12">
          <div>
            <div className="flex items-center gap-2 mb-3">
               <span className="w-8 h-[2px] bg-yellow-400"></span>
               <p className="text-[10px] font-black uppercase text-[#38D1B4] tracking-[0.5em]">Clique Network 2026</p>
            </div>
            <h2 className="text-6xl font-black uppercase tracking-tighter text-[#020617] italic leading-none">
              Welcome Back<span className="text-yellow-400">.</span>
            </h2>
          </div>
          
          <div className="hidden lg:flex items-center gap-6">
            <div className="text-right">
              <p className="text-xs font-black uppercase tracking-tight">{profile?.full_name}</p>
              <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-tighter italic">{profile?.department} • Year {profile?.year}</p>
            </div>
            <button onClick={() => router.push('/student-edit-profile')} className="w-14 h-14 rounded-2xl bg-white border border-[#B2DFDB] flex items-center justify-center text-[#38D1B4] hover:bg-[#38D1B4] hover:text-white transition-all shadow-md">
              <User size={24}/>
            </button>
          </div>
        </header>

        {/* --- NEWS TICKER (TOP FEED) --- */}
        <section 
          onClick={() => router.push('/news-dashboard')}
          className="mb-12 bg-white border border-yellow-400/30 p-4 rounded-[2rem] flex items-center gap-6 cursor-pointer hover:shadow-lg transition-all group overflow-hidden"
        >
          <div className="bg-yellow-400 p-3 rounded-xl text-[#020617] flex items-center justify-center shadow-sm">
            <Radio size={18} className="animate-pulse" />
          </div>
          <div className="flex-1">
            <p className="text-[9px] font-black uppercase tracking-widest text-[#38D1B4] mb-1">Live Feed</p>
            <h4 className="text-sm font-bold text-[#020617] truncate max-w-2xl">
              {news.length > 0 ? news[0].title : "Awaiting latest broadcast..."}
            </h4>
          </div>
          <div className="hidden md:flex items-center gap-2 text-[10px] font-black uppercase text-[#64748B] group-hover:text-yellow-500 transition-colors">
            View All <ArrowUpRight size={14}/>
          </div>
        </section>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
          
          <div className="xl:col-span-8 space-y-16">
            {/* EVENTS SECTION */}
            <section>
              <div className="flex justify-between items-center mb-8 border-b border-[#B2DFDB] pb-4">
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-[#00695C]">Current Itinerary</h3>
                <button 
                  onClick={() => router.push('/explore-events')} 
                  className="text-[10px] font-black uppercase text-[#00796B] flex items-center gap-2 hover:text-[#38D1B4] transition-colors"
                >
                  Expand View <ArrowUpRight size={14}/>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {events.map((event) => (
                  <div key={event.id} className="group relative bg-[#E0F2F1] border border-[#B2DFDB] p-8 rounded-[2.5rem] hover:bg-white hover:shadow-2xl hover:shadow-[#38D1B4]/10 transition-all duration-500 overflow-hidden">
                    <div className="flex justify-between items-start mb-10">
                      <div className="px-4 py-2 bg-[#020617] text-[#38D1B4] rounded-xl text-center border border-[#38D1B4]/30">
                        <p className="text-[10px] font-black uppercase leading-none">{new Date(event.date).toLocaleString('default', { month: 'short' })}</p>
                        <p className="text-xl font-black mt-1 leading-none italic text-white">{new Date(event.date).getDate()}</p>
                      </div>
                      <div className="bg-yellow-400 text-[#020617] px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-tighter shadow-sm">
                        Upcoming
                      </div>
                    </div>
                    <h4 className="text-2xl font-black uppercase italic tracking-tighter mb-4 leading-tight group-hover:text-[#00796B] transition-colors">{event.title}</h4>
                    <div className="flex flex-wrap gap-4 pt-4 border-t border-[#B2DFDB]/50">
                       <div className="flex items-center gap-2 text-[10px] font-black text-[#64748B] uppercase tracking-widest"><Clock size={12} className="text-[#38D1B4]"/> {event.time}</div>
                       <div className="flex items-center gap-2 text-[10px] font-black text-[#64748B] uppercase tracking-widest"><MapPin size={12} className="text-[#38D1B4]"/> {event.location || "Campus"}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* REFERRALS SECTION */}
            <section 
              onClick={() => router.push('/student-opportunity')}
              className="group relative bg-[#004D40] rounded-[3.5rem] p-12 overflow-hidden cursor-pointer shadow-xl"
            >
              <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-[#38D1B4]/20 rounded-full blur-[80px]"></div>
              
              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <div>
                  <div className="flex items-center gap-3 mb-8">
                    <Zap size={14} className="text-yellow-400" fill="currentColor"/>
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#38D1B4]">Clique Exclusive</span>
                  </div>
                  <h3 className="text-5xl font-black text-white uppercase italic tracking-tighter leading-[0.9] mb-8">
                    Referral <br/> <span className="text-yellow-400 underline decoration-white decoration-2 underline-offset-8">Network</span>
                  </h3>
                  <p className="text-[#B2DFDB] font-medium text-sm leading-relaxed max-w-xs mb-10">
                    Direct access to career-defining roles through our alumni bridge.
                  </p>
                  <div className="flex items-center gap-3 text-white font-black uppercase text-[10px] tracking-[0.2em] group-hover:gap-5 transition-all">
                    Explore Jobs <ChevronRight size={16} className="text-yellow-400"/>
                  </div>
                </div>

                <div className="space-y-4">
                  {recentOpportunities.map((op, i) => (
                    <div key={i} className="p-6 bg-white/10 border border-white/5 rounded-2xl backdrop-blur-md hover:bg-[#38D1B4]/20 transition-all border-l-4 border-l-yellow-400">
                       <p className="text-[9px] font-black text-yellow-400 uppercase tracking-widest mb-1">{op.company}</p>
                       <h5 className="text-white font-bold text-sm tracking-tight">{op.title}</h5>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <div className="xl:col-span-4 space-y-12">
            
            {/* ATTENDANCE */}
            <section className="bg-white border border-[#B2DFDB] rounded-[3rem] p-10 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#E0F2F1] rounded-bl-[100%] z-0"></div>
              <div className="relative z-10">
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-[#020617] mb-10 flex items-center gap-3">
                  <CheckCircle2 size={16} className="text-yellow-500"/> Verified Logs
                </h3>
                <div className="space-y-6">
                  {attendedEvents.length > 0 ? attendedEvents.slice(0, 3).map((record) => (
                    <div key={record.id} className="relative pl-6 border-l-2 border-[#38D1B4] group">
                      <h5 className="text-xs font-black uppercase italic tracking-tight text-[#004D40]">{record.event_title}</h5>
                      <p className="text-[9px] font-bold text-[#64748B] uppercase mt-2 tracking-widest">Digital Signature Confirmed</p>
                    </div>
                  )) : (
                    <div className="py-8 text-center bg-[#F0F7F7] rounded-3xl border border-dashed border-[#B2DFDB]">
                      <p className="text-[9px] font-black uppercase text-[#64748B] tracking-widest">No Activity</p>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* COMMUNITIES */}
            <section className="bg-white border border-[#B2DFDB] rounded-[3rem] p-10 shadow-sm">
               <div className="flex justify-between items-center mb-8 px-1">
                 <h3 className="text-xs font-black uppercase tracking-[0.3em] text-[#020617]">Discovery</h3>
                 <button onClick={() => router.push('/explore-clubs')} className="p-2 hover:bg-yellow-400/10 rounded-lg text-yellow-600 transition-colors">
                    <ChevronRight size={18}/>
                 </button>
               </div>
               <div className="space-y-3">
                 {clubs.map(club => (
                   <div key={club.id} onClick={() => router.push('/explore-clubs')} className="group flex items-center justify-between p-5 bg-[#F0F7F7] rounded-2xl cursor-pointer hover:bg-[#38D1B4] hover:text-white transition-all duration-300 border border-transparent hover:border-[#38D1B4]/20 shadow-sm">
                      <h6 className="text-[10px] font-black uppercase tracking-tight">{club.name}</h6>
                      <Trophy size={14} className="text-yellow-500 opacity-60 group-hover:text-white group-hover:opacity-100 transition-all" fill="currentColor" />
                   </div>
                 ))}
               </div>
            </section>
          </div>

        </div>
      </main>
    </div>
  );
}