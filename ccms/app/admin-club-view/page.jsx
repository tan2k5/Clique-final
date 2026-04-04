"use client";
import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function ClubOverview() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const router = useRouter();

  const [club, setClub] = useState(null);
  const [events, setEvents] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [newEvent, setNewEvent] = useState({ 
    title: "", 
    location: "",
    date: new Date().toISOString().split('T')[0],
    time: "10:00",
    speaker: "",
    incharge: "",
    details: ""
  });

  const fetchClub = useCallback(async () => {
    const { data, error } = await supabase.from("clubs").select("*").eq("id", id).single();
    if (!error) setClub(data);
  }, [id]);

  const fetchEvents = useCallback(async () => {
    if (!id) return;
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("club_id", id);
    
    if (error) {
        console.error("Error fetching events:", error.message);
    } else {
        setEvents(data || []);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchClub();
      fetchEvents();
    }
  }, [id, fetchClub, fetchEvents]);

  const handleUpdate = async () => {
    if (!club) return;
    setLoading(true);
    const { error } = await supabase
      .from("clubs")
      .update({
        name: club.name,
        aim: club.aim,
        achievement: club.achievement,
        handled_by: club.handled_by,
        department: club.department
      })
      .eq("id", id);

    if (error) {
      alert("Update failed: " + error.message);
    } else {
      setIsEditing(false);
      alert("Club info updated! ✅");
      fetchClub();
    }
    setLoading(false);
  };

  const handleCreateEvent = async () => {
    if (!newEvent.title || !newEvent.location || !newEvent.date || !newEvent.time) {
      return alert("Please fill Title, Location, Date, and Time");
    }
    
    setLoading(true);
    const { error } = await supabase.from('events').insert([
      { 
        club_id: id, 
        title: newEvent.title, 
        location: newEvent.location,
        date: newEvent.date, 
        time: newEvent.time,
        speaker_name: newEvent.speaker, 
        incharge_name: newEvent.incharge, 
        description: newEvent.details 
      }
    ]);

    if (error) {
      alert(`Database Error: ${error.message}`);
    } else {
      alert("🚀 Event Launched!");
      setNewEvent({ 
        title: "", location: "", 
        date: new Date().toISOString().split('T')[0], 
        time: "10:00", speaker: "", incharge: "", details: "" 
      });
      fetchEvents(); 
    }
    setLoading(false);
  };

  if (!club) return <div className="p-20 font-black italic text-[#008080] animate-pulse uppercase text-center">Accessing Database...</div>;

  const labelStyle = "block text-[10px] font-black uppercase tracking-widest text-[#008080] mb-2 ml-2";
  const eventLabelStyle = "block text-[10px] font-black uppercase tracking-widest text-[#38D1B4] mb-2 ml-2";
  const eventInputStyle = "w-full p-4 bg-slate-800 rounded-2xl border-2 border-slate-700 font-bold outline-none focus:border-[#38D1B4] text-white placeholder:text-slate-500 mb-4";
  const inputStyle = "w-full p-4 bg-slate-50 border-2 border-[#38D1B4] rounded-2xl font-bold text-slate-900 outline-none mt-1 mb-4";

  return (
    <div className="min-h-screen bg-[#F0FDFD] p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        
        {/* TOP NAVIGATION */}
        <div className="flex justify-between items-center mb-8">
          <button onClick={() => router.back()} className="text-[10px] font-black uppercase tracking-widest text-slate-900 bg-white px-6 py-3 rounded-full border-2 border-slate-900 hover:bg-[#38D1B4] transition-all">
            ← Back to Registry
          </button>
          <button 
            disabled={loading}
            onClick={() => isEditing ? handleUpdate() : setIsEditing(true)}
            className={`px-8 py-3 rounded-full font-black uppercase tracking-widest text-[10px] shadow-lg transition-all ${
              isEditing ? "bg-[#38D1B4] text-slate-900" : "bg-slate-900 text-white"
            } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            {loading ? "PROCESSING..." : isEditing ? "💾 SAVE CHANGES" : "✏️ EDIT INFO"}
          </button>
        </div>

        {/* CLUB INFO CARD */}
        <div className="bg-white rounded-[4rem] shadow-2xl overflow-hidden border-b-[16px] border-slate-900">
          <div className="bg-slate-900 p-12 text-white">
            {isEditing ? (
               <div>
                 <label className={eventLabelStyle}>Club Name</label>
                 <input 
                   className="bg-slate-800 text-4xl font-black italic uppercase w-full p-4 rounded-2xl border-2 border-[#38D1B4] outline-none"
                   value={club.name || ""}
                   onChange={(e) => setClub({...club, name: e.target.value})}
                 />
               </div>
            ) : (
              <h1 className="text-6xl font-black italic uppercase tracking-tighter leading-none mt-2">{club.name}</h1>
            )}
          </div>

          <div className="p-12 space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
              <section>
                <label className={labelStyle}>Club Mission (Aim)</label>
                {isEditing ? (
                  <textarea className={inputStyle} rows="3" value={club.aim || ""} onChange={(e) => setClub({...club, aim: e.target.value})} />
                ) : (
                  <p className="font-bold text-slate-700 mb-6">{club.aim || "No mission defined."}</p>
                )}
              </section>

              <section>
                <label className={labelStyle}>Achievements</label>
                {isEditing ? (
                  <textarea className={inputStyle} rows="3" value={club.achievement || ""} onChange={(e) => setClub({...club, achievement: e.target.value})} />
                ) : (
                  <p className="font-bold text-slate-700 mb-6">{club.achievement || "No achievements yet."}</p>
                )}
              </section>

              <section>
                <label className={labelStyle}>Handled By</label>
                {isEditing ? (
                  <input className={inputStyle} value={club.handled_by || ""} onChange={(e) => setClub({...club, handled_by: e.target.value})} />
                ) : (
                  <p className="font-bold text-slate-700 mb-6">{club.handled_by || "Not specified."}</p>
                )}
              </section>

              <section>
                <label className={labelStyle}>Department</label>
                {isEditing ? (
                  <input className={inputStyle} value={club.department || ""} onChange={(e) => setClub({...club, department: e.target.value})} />
                ) : (
                  <p className="font-bold text-slate-700 mb-6">{club.department || "General"}</p>
                )}
              </section>
            </div>

            {/* EVENT LAUNCH FORM */}
            <section className="mt-12 p-8 bg-slate-900 rounded-[3rem] text-white border-b-[12px] border-[#38D1B4]">
              <h3 className="text-xl font-black italic uppercase text-[#38D1B4] mb-8 underline decoration-wavy">Launch New Event</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
                <div className="md:col-span-2">
                  <label className={eventLabelStyle}>Event Title</label>
                  <input placeholder="Ex: Workshop" className={eventInputStyle} value={newEvent.title} onChange={(e) => setNewEvent({...newEvent, title: e.target.value})} />
                </div>
                <div>
                  <label className={eventLabelStyle}>Date</label>
                  <input type="date" className={eventInputStyle} value={newEvent.date} onChange={(e) => setNewEvent({...newEvent, date: e.target.value})} />
                </div>
                <div>
                  <label className={eventLabelStyle}>Time</label>
                  <input type="time" className={eventInputStyle} value={newEvent.time} onChange={(e) => setNewEvent({...newEvent, time: e.target.value})} />
                </div>
                <div>
                  <label className={eventLabelStyle}>Location</label>
                  <input placeholder="Ex: Hall A" className={eventInputStyle} value={newEvent.location} onChange={(e) => setNewEvent({...newEvent, location: e.target.value})} />
                </div>
                <div>
                  <label className={eventLabelStyle}>Speaker</label>
                  <input placeholder="Ex: Expert Name" className={eventInputStyle} value={newEvent.speaker} onChange={(e) => setNewEvent({...newEvent, speaker: e.target.value})} />
                </div>
                
                <button 
                  disabled={loading}
                  onClick={handleCreateEvent}
                  className="md:col-span-2 bg-[#38D1B4] text-slate-900 p-4 rounded-2xl font-black uppercase tracking-widest hover:bg-white transition-all mt-4"
                >
                  {loading ? "SAVING..." : "🚀 LAUNCH EVENT"}
                </button>
              </div>
            </section>

            {/* EVENT LIST SECTION */}
            <div className="mt-12 pt-8 border-t-2 border-slate-100">
               <div className="flex justify-between items-center mb-6">
                  <h4 className="text-sm font-black uppercase tracking-[0.3em] text-slate-900 flex items-center">
                    <span className="bg-[#38D1B4] w-2 h-6 mr-3 block"></span> Club Events
                  </h4>
                  <button onClick={fetchEvents} className="text-[9px] font-bold text-[#008080] hover:underline uppercase">🔄 Refresh List</button>
               </div>
              
              {events.length === 0 ? (
                <div className="p-10 rounded-[2rem] text-center border-2 border-dashed border-slate-200">
                  <p className="font-bold text-slate-400 uppercase text-xs">No events found.</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {events.map(event => (
                    <div key={event.id} className="flex flex-col md:flex-row justify-between items-center bg-white p-6 rounded-[2rem] border-2 border-slate-100 hover:border-slate-900 transition-all">
                      <div className="mb-4 md:mb-0">
                        <h5 className="font-black text-xl text-slate-900 uppercase italic leading-none">{event.title}</h5>
                        <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase">📅 {event.date} • ⏰ {event.time} • 📍 {event.location}</p>
                      </div>
                      
                      <div className="flex gap-2 w-full md:w-auto">
                        {/* EDIT BUTTON */}
                        <button 
                          onClick={() => router.push(`/event-edit?id=${event.id}`)} 
                          className="flex-1 md:flex-none bg-slate-100 text-slate-900 px-6 py-3 rounded-2xl text-[10px] font-black uppercase hover:bg-slate-200 transition-all border border-slate-200"
                        >
                          Edit ✏️
                        </button>

                        <button 
                          onClick={() => router.push(`/admin-attendance?eventId=${event.id}`)} 
                          className="flex-1 md:flex-none bg-slate-900 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase hover:bg-[#38D1B4] hover:text-slate-900 transition-all"
                        >
                          Attendance →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}