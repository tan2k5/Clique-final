"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { X, Calendar, MapPin, Clock, Info, Loader2, Rocket, ArrowRight } from "lucide-react";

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
        const clubRes = await supabase.from("clubs").select("*").eq("id", id).single();
        setClub(clubRes.data);

        const eventsRes = await supabase.from("events").select("*").eq("club_id", id);
        setEvents(eventsRes.data || []);
        setLoading(false);
      };
      fetchData();
    }
  }, [id]);

  if (loading) return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-[#F8FAFC]">
      <Loader2 className="animate-spin text-[#38D1B4] mb-4" size={40} />
      <p className="font-black italic uppercase text-[10px] tracking-[0.3em] text-slate-400">Syncing Data...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F7F9] p-6 md:p-14 font-sans relative">
      <div className="max-w-5xl mx-auto bg-white p-8 md:p-16 rounded-[3rem] shadow-2xl shadow-slate-200 border border-slate-100">
        
        <button 
          onClick={() => router.back()}
          className="mb-10 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-[#38D1B4] transition-all"
        >
          <ArrowRight size={14} className="rotate-180" /> Back to Explore
        </button>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b-2 border-slate-50 pb-12">
            <div>
                <span className="bg-[#38D1B4]/10 text-[#38D1B4] px-4 py-2 rounded-xl font-black uppercase text-[10px] tracking-widest mb-4 inline-block">
                    {club?.department} Official
                </span>
                <h1 className="text-5xl md:text-8xl font-black italic uppercase text-slate-900 tracking-tighter leading-[0.85]">
                    {club?.name}
                </h1>
            </div>
            <div className="bg-slate-900 text-white p-6 rounded-3xl hidden lg:block">
                <p className="text-[10px] font-black uppercase opacity-60">Status</p>
                <p className="text-sm font-bold text-[#38D1B4]">Active Member Club</p>
            </div>
        </div>

        <div className="mt-16">
          <div className="flex items-center gap-4 mb-8">
            <div className="h-px bg-slate-100 flex-1"></div>
            <h3 className="font-black uppercase text-slate-400 text-[10px] tracking-[0.4em] italic">
                Club Itinerary
            </h3>
            <div className="h-px bg-slate-100 flex-1"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.length > 0 ? events.map(event => (
              <div 
                key={event.id} 
                onClick={() => setSelectedEvent(event)}
                className="group bg-slate-50/50 p-8 rounded-[2.5rem] border-2 border-transparent hover:border-[#38D1B4] hover:bg-white hover:shadow-2xl hover:shadow-cyan-100/40 transition-all cursor-pointer relative overflow-hidden"
              >
                <div className="relative z-10">
                    <h4 className="font-black text-2xl text-slate-900 group-hover:text-[#38D1B4] transition-colors uppercase italic">
                        {event.title}
                    </h4>
                    <div className="flex items-center gap-3 mt-4">
                        <div className="flex items-center gap-1 text-[10px] font-black text-slate-400 uppercase">
                            <MapPin size={12}/> {event.location}
                        </div>
                        <div className="w-1 h-1 bg-slate-200 rounded-full"></div>
                        <div className="text-[10px] font-black text-[#38D1B4] uppercase">
                            {event.time}
                        </div>
                    </div>
                </div>
                <Rocket className="absolute -right-4 -bottom-4 text-slate-100 group-hover:text-[#38D1B4]/10 transition-colors" size={100} />
              </div>
            )) : (
              <p className="text-slate-400 italic font-bold p-10 text-center col-span-2">No live events found.</p>
            )}
          </div>
        </div>
      </div>

      {/* --- ENHANCED UI MODAL --- */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-300">
          <div 
            className="absolute inset-0 bg-slate-900/80 backdrop-blur-xl"
            onClick={() => setSelectedEvent(null)}
          ></div>
          
          <div className="relative bg-white w-full max-w-2xl rounded-[3rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.5)] overflow-hidden animate-in slide-in-from-bottom-10 duration-500">
            
            {/* Modal Header Area */}
            <div className="bg-slate-900 p-12 text-white relative">
                <button 
                    onClick={() => setSelectedEvent(null)}
                    className="absolute top-8 right-8 text-white/40 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-full"
                >
                    <X size={24} />
                </button>
                <span className="bg-[#38D1B4] text-slate-900 px-3 py-1 rounded-lg font-black uppercase text-[10px] tracking-widest">
                    Live Event Detail
                </span>
                <h2 className="text-4xl md:text-5xl font-black italic uppercase mt-6 leading-tight">
                    {selectedEvent.title}
                </h2>
            </div>

            <div className="p-10 md:p-12 space-y-8 bg-white">
              <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                        <Calendar size={12} className="text-[#38D1B4]" /> Date
                      </p>
                      <p className="font-black text-slate-900">{selectedEvent.date}</p>
                  </div>
                  <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                        <Clock size={12} className="text-[#38D1B4]" /> Time
                      </p>
                      <p className="font-black text-slate-900">{selectedEvent.time}</p>
                  </div>
              </div>

              <div className="bg-[#F0FDFD] p-8 rounded-3xl border border-[#38D1B4]/20">
                  <p className="text-[10px] font-black text-[#008080] uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Info size={14} /> Description & Agenda
                  </p>
                  <p className="text-slate-600 font-bold leading-relaxed">
                    {selectedEvent.description || "The club host has not provided a detailed description for this event yet. Check back soon for the full agenda!"}
                  </p>
              </div>

              <div className="flex items-center gap-4 pt-4">
                  <div className="flex items-center gap-2 text-slate-400">
                      <MapPin size={18} />
                      <span className="text-xs font-bold">{selectedEvent.location || "Venue TBA"}</span>
                  </div>
                  <div className="flex-1 h-px bg-slate-100"></div>
                  <button 
                    onClick={() => router.push(`/register-form?eventId=${selectedEvent.id}&title=${selectedEvent.title}`)}
                    className="bg-[#38D1B4] text-slate-900 px-10 py-5 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-900 hover:text-white transition-all shadow-xl shadow-cyan-100 flex items-center gap-3 group"
                  >
                    Claim Your Spot <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ClubView() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center font-black">SYNCING...</div>}>
      <ClubContent />
    </Suspense>
  );
}