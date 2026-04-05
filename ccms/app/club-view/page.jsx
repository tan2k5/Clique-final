"use client";
import { useEffect, useState, Suspense, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { 
  X, Calendar, History, Zap, Instagram, Linkedin, 
  ExternalLink, Target, Trophy, Map, GraduationCap, 
  User, ArrowRight, Loader2, Info, Building2,
  Clock, MapPin, Mic2, Users
} from "lucide-react";

function ClubContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get("id");
  
  const [club, setClub] = useState(null);
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      const fetchData = async () => {
        setLoading(true);
        const [clubRes, eventsRes] = await Promise.all([
          supabase.from("clubs").select("*").eq("id", id).single(),
          supabase.from("events").select("*").eq("club_id", id).order('date', { ascending: true })
        ]);
        
        setClub(clubRes.data);
        setEvents(eventsRes.data || []);
        setLoading(false);
      };
      fetchData();
    }
  }, [id]);

  const { upcomingEvents, previousEvents } = useMemo(() => {
    const today = new Date().setHours(0, 0, 0, 0);
    return events.reduce((acc, event) => {
      const eventDate = new Date(event.date).setHours(0, 0, 0, 0);
      // Logic: Use database 'status' if available, otherwise fallback to date comparison
      if (event.status === 'upcoming' || eventDate >= today) acc.upcomingEvents.push(event);
      else acc.previousEvents.push(event);
      return acc;
    }, { upcomingEvents: [], previousEvents: [] });
  }, [events]);

  if (loading) return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-[#F8FAFC]">
      <Loader2 className="animate-spin text-[#38D1B4] mb-4" size={40} />
      <p className="font-black uppercase text-[10px] tracking-[0.3em] text-slate-400">Syncing Identity...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FDFDFD] font-sans text-slate-900 selection:bg-[#38D1B4]/30">
      
      {/* --- 1. CLUB IDENTITY HERO --- */}
      <header className="bg-slate-950 text-white relative overflow-hidden pt-12 pb-24">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#38D1B4]/10 blur-[120px] rounded-full translate-x-1/3 -translate-y-1/3"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <button onClick={() => router.back()} className="mb-10 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-[#38D1B4] transition-all">
            <ArrowRight size={14} className="rotate-180" /> Back to Directory
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-4">
                <div className="flex flex-wrap gap-3">
                  <span className="bg-[#38D1B4] text-slate-950 px-4 py-1.5 rounded-xl font-black uppercase text-[10px] tracking-widest flex items-center gap-2">
                    <Building2 size={12} /> {club?.department}
                  </span>
                  <span className="border border-slate-700 text-slate-400 px-4 py-1.5 rounded-xl font-black uppercase text-[10px] tracking-widest">
                    {club?.category || "Official Portal"}
                  </span>
                </div>
                <h1 className="text-6xl md:text-8xl font-black italic uppercase tracking-tighter leading-[0.85] text-white">
                  {club?.name}
                </h1>
                <p className="text-[#38D1B4] text-xl md:text-2xl font-black italic uppercase tracking-tight opacity-90">
                  "{club?.purpose || "Innovate. Lead. Excel."}"
                </p>
              </div>

              <div className="flex flex-wrap gap-4">
                {club?.social_media?.instagram && <SocialBtn icon={<Instagram size={18}/>} href={club.social_media.instagram} />}
                {club?.social_media?.linkedin && <SocialBtn icon={<Linkedin size={18}/>} href={club.social_media.linkedin} />}
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <LeaderCard label="Faculty Head" name={club?.handled_by} icon={<GraduationCap size={20}/>} />
              <LeaderCard label="Student Head" name={club?.details} icon={<User size={20}/>} />
              <div className="sm:col-span-2 bg-white/5 border border-white/10 p-6 rounded-[2rem] backdrop-blur-md">
                <p className="text-[10px] font-black text-[#38D1B4] uppercase tracking-widest mb-3 flex items-center gap-2">
                  <Target size={14}/> The Main Aim
                </p>
                <p className="text-slate-300 font-medium leading-relaxed italic text-sm">
                  {club?.aim || "To foster a community of learning and excellence."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* --- 2. DETAILED INFO & ROADMAP --- */}
      <main className="max-w-7xl mx-auto px-6 -mt-12 pb-24 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white p-10 md:p-14 rounded-[3.5rem] shadow-xl shadow-slate-200/50 border border-slate-100">
              <h2 className="text-3xl font-black uppercase italic mb-8 flex items-center gap-4">
                <Info className="text-[#38D1B4]" /> About <span className="text-slate-300">The Club</span>
              </h2>
              <p className="text-slate-600 text-lg leading-relaxed font-medium mb-10 whitespace-pre-wrap">
                {club?.description}
              </p>
              <div className="pt-10 border-t border-slate-50">
                <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                  <Trophy size={16} className="text-amber-500" /> Key Achievements
                </h3>
                <p className="text-slate-600 font-bold leading-relaxed whitespace-pre-wrap">
                  {club?.achievement || "Past records are being archived."}
                </p>
              </div>
            </div>

            <div className="bg-slate-900 p-10 md:p-14 rounded-[3.5rem] text-white overflow-hidden relative">
              <Map className="absolute top-10 right-10 text-white/5" size={150} />
              <h2 className="text-3xl font-black uppercase italic mb-8 flex items-center gap-4 relative z-10">
                Upcoming <span className="text-[#38D1B4]">Roadmaps</span>
              </h2>
              <div className="bg-white/5 border border-white/10 p-8 rounded-3xl relative z-10">
                <p className="text-slate-300 leading-loose font-medium italic whitespace-pre-wrap">
                  {club?.upcoming_events || "Strategic plan for the semester is being finalized."}
                </p>
              </div>
            </div>
          </div>

          {/* --- 3. SIDEBAR: EVENTS --- */}
          <div className="space-y-8">
            <section>
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
                <Zap size={16} className="text-[#38D1B4]" /> Upcoming Itinerary
              </h3>
              <div className="space-y-4">
                {upcomingEvents.map(e => (
                  <SideEventCard key={e.id} event={e} onClick={() => setSelectedEvent(e)} active />
                ))}
                {upcomingEvents.length === 0 && <p className="text-slate-400 italic text-xs p-4">No live events scheduled.</p>}
              </div>
            </section>

            <section>
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-300 mb-6 flex items-center gap-2">
                
              </h3>
              <div className="space-y-4 opacity-60">
                {previousEvents.map(e => (
                  <SideEventCard key={e.id} event={e} onClick={() => setSelectedEvent(e)} />
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* --- EVENT MODAL: UPDATED FOR FULL DB INFO --- */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm" onClick={() => setSelectedEvent(null)}></div>
          
          <div className="relative bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            {/* Modal Header */}
            <div className="bg-slate-900 p-8 md:p-12 text-white relative">
              <button onClick={() => setSelectedEvent(null)} className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors">
                <X size={24} />
              </button>
              <div className="flex items-center gap-3 mb-4">
                <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${selectedEvent.status === 'upcoming' ? 'bg-[#38D1B4] text-slate-900' : 'bg-slate-700 text-slate-300'}`}>
                  {selectedEvent.status || 'Past Event'}
                </span>
              </div>
              <h2 className="text-4xl font-black italic uppercase leading-none tracking-tighter">
                {selectedEvent.title}
              </h2>
            </div>

            {/* Modal Body */}
            <div className="p-8 md:p-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {/* Info Pills */}
                <InfoPill icon={<Calendar size={16}/>} label="Date" value={new Date(selectedEvent.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric'})} />
                <InfoPill icon={<Clock size={16}/>} label="Time" value={selectedEvent.time} />
                <InfoPill icon={<MapPin size={16}/>} label="Location" value={selectedEvent.location || "To Be Announced"} />
                <InfoPill icon={<Mic2 size={16}/>} label="Speaker" value={selectedEvent.speaker_name || "Club Representative"} />
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Description</h4>
                  <p className="text-slate-600 text-sm font-medium leading-relaxed italic">
                    {selectedEvent.description || "No detailed description provided for this session."}
                  </p>
                </div>

                {/* Invite Alumni / Capacity logic */}
                <div className="flex flex-wrap gap-4 pt-6 border-t border-slate-100">
                   <div className="flex items-center gap-2 text-slate-500">
                     <Users size={16} className="text-[#38D1B4]"/>
                     <span className="text-[10px] font-bold uppercase tracking-wider">Capacity: {selectedEvent.capacity} Seats</span>
                   </div>
                   {/* Conditional Alumni Invite Tag */}
                   <div className="flex items-center gap-2 text-slate-500">
                     <GraduationCap size={16} className="text-indigo-500"/>
                     <span className="text-[10px] font-bold uppercase tracking-wider">Alumni: Open to Invite</span>
                   </div>
                </div>

                {selectedEvent.status !== 'completed' && (
                  <button 
                    onClick={() => router.push(`/register-form?eventId=${selectedEvent.id}&title=${selectedEvent.title}`)}
                    className="w-full bg-[#38D1B4] text-slate-900 py-5 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-[#38D1B4]/20 flex items-center justify-center gap-3 hover:bg-[#2fbca2] transition-all active:scale-[0.98]"
                  >
                    Secure Spot Now <ExternalLink size={16} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- HELPER COMPONENTS ---

function InfoPill({ icon, label, value }) {
  return (
    <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
      <div className="text-[#38D1B4]">{icon}</div>
      <div>
        <p className="text-[8px] font-black uppercase text-slate-400 leading-none mb-1">{label}</p>
        <p className="text-xs font-black uppercase italic text-slate-800">{value}</p>
      </div>
    </div>
  );
}

function LeaderCard({ label, name, icon }) {
  return (
    <div className="bg-white/5 border border-white/10 p-5 rounded-3xl backdrop-blur-md">
      <p className="text-[8px] font-black text-[#38D1B4] uppercase tracking-widest mb-1">{label}</p>
      <div className="flex items-center gap-3">
        <div className="p-2 bg-[#38D1B4]/10 rounded-lg text-[#38D1B4]">{icon}</div>
        <p className="text-sm font-bold uppercase italic text-white truncate">{name || "N/A"}</p>
      </div>
    </div>
  );
}

function SocialBtn({ icon, href }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="bg-white/10 p-4 rounded-2xl hover:bg-[#38D1B4] hover:text-slate-950 transition-all border border-white/5 text-white">
      {icon}
    </a>
  );
}

function SideEventCard({ event, onClick, active }) {
  return (
    <div onClick={onClick} className={`p-6 rounded-[2rem] border transition-all cursor-pointer group bg-white ${active ? 'border-slate-100 shadow-lg shadow-slate-100 hover:border-[#38D1B4]' : 'border-transparent bg-slate-50 opacity-80'}`}>
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-black text-sm uppercase italic text-slate-900 group-hover:text-[#38D1B4] leading-tight truncate">{event.title}</h4>
        <ArrowRight size={14} className="text-slate-300 group-hover:text-slate-900 transition-all" />
      </div>
      <div className="flex items-center gap-3 text-[9px] font-black text-slate-400 uppercase tracking-widest">
        <div className="flex items-center gap-1"><Calendar size={10} /> {event.date}</div>
        <div className="flex items-center gap-1"><Clock size={10} /> {event.time}</div>
      </div>
    </div>
  );
}

export default function ClubView() {
  return (
    <Suspense fallback={null}>
      <ClubContent />
    </Suspense>
  );
}