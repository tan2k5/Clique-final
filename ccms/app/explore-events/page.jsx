"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { 
  Calendar, MapPin, Clock, Search, 
  ArrowLeft, Zap, ArrowUpRight, 
  Users, Sparkles, Loader2, Trophy,
  Instagram, Linkedin
} from "lucide-react";

export default function ExploreEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    const fetchEventsWithClubs = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("events")
        .select(`*, clubs ( id, name, department )`)
        .order("date", { ascending: true });

      if (error) console.error("Database Connection Error:", error.message);
      else setEvents(data || []);
      setLoading(false);
    };
    fetchEventsWithClubs();
  }, []);

  const filteredEvents = events.filter(event => 
    event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.clubs?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-[#FDFDFD]">
      <Loader2 className="animate-spin text-[#38D1B4] mb-4" size={32} />
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#64748B]">Syncing Clique Network...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FDFDFD] font-sans text-[#020617] pb-20 selection:bg-[#38D1B4]/30">
      
      {/* --- COMPACT BRANDED NAV --- */}
      <nav className="sticky top-0 z-50 bg-[#020617] border-b border-white/5 px-6 py-4 shadow-2xl">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => router.push('/dashboard')}
              className="group flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#64748B] hover:text-[#38D1B4] transition-all"
            >
              <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform"/> Back
            </button>
            <div className="h-6 w-[1px] bg-white/10 hidden md:block"></div>
            <h1 className="text-xl font-black tracking-tighter uppercase italic text-white hidden sm:block">
              Clique<span className="text-[#38D1B4]">.</span>Events
            </h1>
          </div>

          {/* SEARCH BAR (GLASSMORPHISM STYLE) */}
          <div className="flex-1 max-w-lg relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B] group-focus-within:text-[#38D1B4] transition-colors" size={16}/>
            <input 
              type="text" 
              placeholder="Search Clique events..."
              className="w-full pl-11 pr-4 py-2.5 bg-white/5 border border-white/10 focus:border-[#38D1B4]/50 focus:bg-white/10 rounded-xl text-sm font-medium text-white transition-all outline-none placeholder:text-[#64748B]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-[#38D1B4] rounded-full animate-pulse shadow-[0_0_10px_#38D1B4]"></div>
            <span className="text-[9px] font-black uppercase tracking-widest text-white/40 hidden lg:block">Live Hub</span>
          </div>
        </div>
      </nav>

      {/* --- CONTENT HERO --- */}
      <main className="max-w-7xl mx-auto px-6 mt-12">
        <div className="mb-16 border-l-4 border-[#38D1B4] pl-6 py-2">
            <h1 className="text-5xl font-black uppercase italic tracking-tighter leading-none">
                Discover<span className="text-[#38D1B4]"> Events </span>
            </h1>
            <p className="text-[10px] font-black uppercase text-[#64748B] mt-3 tracking-[0.3em]">
              Showing {filteredEvents.length} Active Opportunities
            </p>
        </div>

        {/* --- GRID --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredEvents.map((event) => (
            <div 
              key={event.id} 
              className="group bg-white rounded-[2.5rem] border border-[#F1F5F9] hover:border-[#38D1B4]/20 overflow-hidden hover:shadow-[0_20px_60px_-15px_rgba(2,6,23,0.08)] transition-all duration-500 flex flex-col"
            >
              {/* TOP ACCENT SECTION */}
              <div className="bg-[#020617] p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#38D1B4]/10 blur-[50px] rounded-full"></div>
                <div className="flex justify-between items-start relative z-10">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase text-[#38D1B4] tracking-widest leading-none mb-1">
                            {new Date(event.date).toLocaleString('default', { month: 'short' })}
                        </span>
                        <span className="text-4xl font-black text-white italic leading-none">
                            {new Date(event.date).getDate()}
                        </span>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md border border-white/10 p-2 rounded-xl text-[#38D1B4]">
                        <Trophy size={18} fill="currentColor" className="text-amber-500"/>
                    </div>
                </div>
              </div>

              {/* BODY SECTION */}
              <div className="p-8 flex-1 flex flex-col">
                <h3 className="text-2xl font-black uppercase italic tracking-tighter text-[#020617] mb-3 group-hover:text-[#38D1B4] transition-colors leading-[0.95]">
                  {event.title}
                </h3>
                
                <div className="flex items-center gap-2 mb-8">
                  <Users size={14} className="text-[#38D1B4]" />
                  <span className="text-[10px] font-black text-[#64748B] uppercase tracking-widest italic">
                    By <span className="text-[#020617]">{event.clubs?.name || "Clique Member"}</span>
                  </span>
                </div>

                <div className="space-y-4 pt-6 border-t border-[#F1F5F9] mt-auto">
                  <div className="flex items-center gap-3 text-[#64748B]">
                    <Clock size={14} className="text-[#38D1B4]"/>
                    <span className="text-[10px] font-bold uppercase tracking-widest">{event.time}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[#64748B]">
                    <MapPin size={14} className="text-[#38D1B4]"/>
                    <span className="text-[10px] font-bold uppercase tracking-widest truncate">{event.location}</span>
                  </div>
                </div>
              </div>

              {/* CTA FOOTER */}
              <div className="px-8 pb-8">
                <button 
                  onClick={() => router.push(`/club-view?id=${event.clubs?.id || event.club_id}`)}
                  className="w-full py-5 bg-[#020617] text-white hover:bg-[#38D1B4] hover:text-[#020617] transition-all rounded-2xl flex items-center justify-center gap-3 text-[11px] font-black uppercase tracking-[0.3em] shadow-xl shadow-[#020617]/5"
                >
                  Join Hub <ArrowUpRight size={18}/>
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}