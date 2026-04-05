"use client";
import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Search, X, UserPlus, Globe, Instagram, Linkedin, Loader2 } from "lucide-react";

export default function ClubOverview() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const router = useRouter();

  const [club, setClub] = useState(null);
  const [events, setEvents] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Alumni Search States
  const [alumniSearch, setAlumniSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [selectedAlumni, setSelectedAlumni] = useState([]);

  // Event Creation State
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
      .eq("club_id", id)
      .order('date', { ascending: false });
    
    if (!error) setEvents(data || []);
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchClub();
      fetchEvents();
    }
  }, [id, fetchClub, fetchEvents]);

  // Alumni Search Debounce
  useEffect(() => {
    const searchAlumni = async () => {
      if (alumniSearch.length > 2) {
        const { data } = await supabase
          .from("profiles")
          .select("id, full_name, email, department")
          .ilike("full_name", `%${alumniSearch}%`)
          .eq("role", "alumni")
          .limit(5);
        setSearchResults(data || []);
      } else {
        setSearchResults([]);
      }
    };
    const timer = setTimeout(searchAlumni, 300);
    return () => clearTimeout(timer);
  }, [alumniSearch]);

  // DATABASE SAVE: Updating Club Info
  const handleUpdate = async () => {
    if (!club) return;
    setLoading(true);
    const { error } = await supabase
      .from("clubs")
      .update({
        name: club.name,
        description: club.description,
        category: club.category,
        purpose: club.purpose,
        handled_by: club.handled_by,
        details: club.details,
        aim: club.aim,
        achievement: club.achievement,
        department: club.department,
        upcoming_events: club.upcoming_events,
        social_media: club.social_media // jsonb field
      })
      .eq("id", id);

    if (error) {
      alert("Update failed: " + error.message);
    } else {
      setIsEditing(false);
      alert("Club database synced! ✅");
      fetchClub();
    }
    setLoading(false);
  };

  const handleCreateEvent = async () => {
    if (!newEvent.title || !newEvent.location || !newEvent.date || !newEvent.time) {
      return alert("Please fill Title, Location, Date, and Time");
    }
    setLoading(true);
    
    const { error } = await supabase.from('events').insert([{ 
        club_id: id, 
        title: newEvent.title, 
        location: newEvent.location,
        date: newEvent.date, 
        time: newEvent.time,
        speaker_name: newEvent.speaker, 
        incharge_name: newEvent.incharge, 
        description: newEvent.details 
    }]);

    if (!error) {
      if (selectedAlumni.length > 0) {
        const invitations = selectedAlumni.map(al => ({
          event_name: newEvent.title,
          event_date: newEvent.date,
          location: newEvent.location,
          description: newEvent.details,
          alumni_id: al.id,
          status: 'pending'
        }));
        await supabase.from("event_requests").insert(invitations);
      }
      alert("🚀 Event Launched!");
      setNewEvent({ title: "", location: "", date: new Date().toISOString().split('T')[0], time: "10:00", speaker: "", incharge: "", details: "" });
      setSelectedAlumni([]);
      fetchEvents(); 
    }
    setLoading(false);
  };

  if (!club) return (
    <div className="h-screen flex flex-col items-center justify-center bg-[#F0FDFD]">
        <Loader2 className="animate-spin text-[#38D1B4] mb-4" size={40} />
        <div className="font-black italic text-slate-400 uppercase tracking-widest">Accessing Database...</div>
    </div>
  );

  const labelStyle = "block text-[10px] font-black uppercase tracking-widest text-[#008080] mb-2 ml-2";
  const eventLabelStyle = "block text-[10px] font-black uppercase tracking-widest text-[#38D1B4] mb-2 ml-2";
  const inputStyle = "w-full p-4 bg-slate-50 border-2 border-[#38D1B4] rounded-2xl font-bold text-slate-900 outline-none mt-1 mb-4 focus:ring-4 focus:ring-[#38D1B4]/10 transition-all";
  const eventInputStyle = "w-full p-4 bg-slate-800 rounded-2xl border-2 border-slate-700 font-bold outline-none focus:border-[#38D1B4] text-white placeholder:text-slate-500 mb-4";

  return (
    <div className="min-h-screen bg-[#F0FDFD] p-4 md:p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        
        {/* HEADER SECTION */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <button onClick={() => router.back()} className="text-[10px] font-black uppercase tracking-widest text-slate-900 bg-white px-6 py-3 rounded-full border-2 border-slate-900 hover:bg-[#38D1B4] transition-all">
            ← Back
          </button>
          <div className="flex gap-3">
            {isEditing && (
                <button onClick={() => setIsEditing(false)} className="px-6 py-3 rounded-full font-black text-[10px] bg-red-100 text-red-600 uppercase tracking-widest">Cancel</button>
            )}
            <button 
                disabled={loading}
                onClick={() => isEditing ? handleUpdate() : setIsEditing(true)}
                className={`px-8 py-3 rounded-full font-black uppercase tracking-widest text-[10px] shadow-lg transition-all ${
                isEditing ? "bg-[#38D1B4] text-slate-900 animate-pulse" : "bg-slate-900 text-white"
                } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
            >
                {loading ? "SYNCING..." : isEditing ? "💾 SAVE TO DATABASE" : "✏️ EDIT CLUB DATA"}
            </button>
          </div>
        </div>

        {/* MAIN CLUB FORM */}
        <div className="bg-white rounded-[3rem] md:rounded-[4rem] shadow-2xl overflow-hidden border-b-[16px] border-slate-900">
          <div className="bg-slate-900 p-8 md:p-12 text-white">
            {isEditing ? (
               <div className="space-y-4">
                 <label className={eventLabelStyle}>Official Club Name</label>
                 <input className="bg-slate-800 text-2xl md:text-4xl font-black italic uppercase w-full p-4 rounded-2xl border-2 border-[#38D1B4] outline-none" value={club.name || ""} onChange={(e) => setClub({...club, name: e.target.value})} />
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className={eventLabelStyle}>Category</label>
                        <input className="bg-slate-800 w-full p-3 rounded-xl border-2 border-slate-700 text-white font-bold" value={club.category || ""} onChange={(e) => setClub({...club, category: e.target.value})} />
                    </div>
                    <div>
                        <label className={eventLabelStyle}>Department</label>
                        <input className="bg-slate-800 w-full p-3 rounded-xl border-2 border-slate-700 text-white font-bold" value={club.department || ""} onChange={(e) => setClub({...club, department: e.target.value})} />
                    </div>
                 </div>
               </div>
            ) : (
              <div>
                <span className="text-[#38D1B4] text-[10px] font-black uppercase tracking-[0.3em]">{club.category} • {club.department}</span>
                <h1 className="text-4xl md:text-6xl font-black italic uppercase tracking-tighter leading-none mt-2">{club.name}</h1>
              </div>
            )}
          </div>

          <div className="p-8 md:p-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
              
              {/* EDITABLE FIELDS SECTION */}
              <section className="md:col-span-2">
                <label className={labelStyle}>One-Line Purpose / Tagline</label>
                {isEditing ? (
                  <input className={inputStyle} value={club.purpose || ""} onChange={(e) => setClub({...club, purpose: e.target.value})} />
                ) : (
                  <p className="font-black italic text-2xl text-[#008080] uppercase tracking-tight">"{club.purpose || "No tagline."}"</p>
                )}
              </section>

              <section>
                <label className={labelStyle}>Full Description</label>
                {isEditing ? (
                  <textarea className={inputStyle} rows="4" value={club.description || ""} onChange={(e) => setClub({...club, description: e.target.value})} />
                ) : (
                  <p className="text-slate-600 font-medium leading-relaxed">{club.description || "No description."}</p>
                )}
              </section>

              <section>
                <label className={labelStyle}>The Main Aim</label>
                {isEditing ? (
                  <textarea className={inputStyle} rows="4" value={club.aim || ""} onChange={(e) => setClub({...club, aim: e.target.value})} />
                ) : (
                  <p className="text-slate-600 font-medium leading-relaxed">{club.aim || "No aim defined."}</p>
                )}
              </section>

              <section>
                <label className={labelStyle}>Club Achievements</label>
                {isEditing ? (
                  <textarea className={inputStyle} rows="4" value={club.achievement || ""} onChange={(e) => setClub({...club, achievement: e.target.value})} />
                ) : (
                  <p className="text-slate-700 font-bold">{club.achievement || "None."}</p>
                )}
              </section>

              <section>
                <label className={labelStyle}>Future Roadmaps / Upcoming Plans</label>
                {isEditing ? (
                  <textarea className={inputStyle} rows="4" value={club.upcoming_events || ""} onChange={(e) => setClub({...club, upcoming_events: e.target.value})} />
                ) : (
                  <p className="text-slate-600 italic">{club.upcoming_events || "Planning in progress."}</p>
                )}
              </section>

              <section>
                <label className={labelStyle}>Faculty In-Charge (Handled By)</label>
                {isEditing ? (
                  <input className={inputStyle} value={club.handled_by || ""} onChange={(e) => setClub({...club, handled_by: e.target.value})} />
                ) : (
                  <p className="font-bold text-slate-900 underline decoration-[#38D1B4] decoration-4">{club.handled_by || "TBA"}</p>
                )}
              </section>

              <section>
                <label className={labelStyle}>Student Heads / Contact Details</label>
                {isEditing ? (
                  <input className={inputStyle} value={club.details || ""} onChange={(e) => setClub({...club, details: e.target.value})} />
                ) : (
                  <p className="font-bold text-slate-900">{club.details || "TBA"}</p>
                )}
              </section>

              {/* SOCIAL MEDIA JSON SECTION */}
              <section className="md:col-span-2 bg-slate-50 p-6 rounded-3xl border-2 border-dashed border-slate-200">
                <label className={labelStyle}>Social Links (Instagram / Linkedin)</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                   <div className="flex items-center gap-3">
                     <Instagram size={20} className="text-pink-500" />
                     {isEditing ? (
                       <input className="flex-1 p-2 border rounded-lg" placeholder="Insta URL" value={club.social_media?.instagram || ""} 
                       onChange={(e) => setClub({...club, social_media: {...club.social_media, instagram: e.target.value}})} />
                     ) : ( <span className="text-xs truncate">{club.social_media?.instagram || "Not Linked"}</span> )}
                   </div>
                   <div className="flex items-center gap-3">
                     <Linkedin size={20} className="text-blue-600" />
                     {isEditing ? (
                       <input className="flex-1 p-2 border rounded-lg" placeholder="Linkedin URL" value={club.social_media?.linkedin || ""} 
                       onChange={(e) => setClub({...club, social_media: {...club.social_media, linkedin: e.target.value}})} />
                     ) : ( <span className="text-xs truncate">{club.social_media?.linkedin || "Not Linked"}</span> )}
                   </div>
                </div>
              </section>
            </div>

            {/* EVENT LAUNCHER SECTION */}
            <section className="mt-20 p-6 md:p-10 bg-slate-900 rounded-[3rem] text-white border-b-[12px] border-[#38D1B4]">
              <h3 className="text-xl md:text-2xl font-black italic uppercase text-[#38D1B4] mb-8 flex items-center gap-4">
                <Globe /> Broadcast New Event
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                <div className="md:col-span-2">
                  <label className={eventLabelStyle}>Official Event Title</label>
                  <input placeholder="Ex: Technical Symposium 2024" className={eventInputStyle} value={newEvent.title} onChange={(e) => setNewEvent({...newEvent, title: e.target.value})} />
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
                  <label className={eventLabelStyle}>Venue / Location</label>
                  <input placeholder="Ex: Main Auditorium" className={eventInputStyle} value={newEvent.location} onChange={(e) => setNewEvent({...newEvent, location: e.target.value})} />
                </div>
                <div>
                  <label className={eventLabelStyle}>Key Speaker</label>
                  <input placeholder="Ex: Dr. Jane Doe" className={eventInputStyle} value={newEvent.speaker} onChange={(e) => setNewEvent({...newEvent, speaker: e.target.value})} />
                </div>

                <div className="md:col-span-2 mt-4 relative">
                  <label className={eventLabelStyle}>Invite Specific Alumni</label>
                  <div className="relative">
                    <Search className="absolute left-4 top-4 text-slate-500" size={18} />
                    <input placeholder="Search Database..." className={`${eventInputStyle} pl-12`} value={alumniSearch} onChange={(e) => setAlumniSearch(e.target.value)} />
                  </div>
                  
                  {searchResults.length > 0 && (
                    <div className="absolute w-full bg-slate-800 border-2 border-slate-700 rounded-2xl z-50 overflow-hidden shadow-2xl -mt-2">
                      {searchResults.map(person => (
                        <button key={person.id} onClick={() => {
                            if (!selectedAlumni.find(a => a.id === person.id)) {
                              setSelectedAlumni([...selectedAlumni, { id: person.id, name: person.full_name }]);
                            }
                            setAlumniSearch("");
                          }}
                          className="w-full p-4 flex justify-between items-center hover:bg-[#38D1B4] hover:text-slate-900 text-left border-b border-slate-700 last:border-none group"
                        >
                          <div>
                            <p className="font-black text-xs uppercase text-[#38D1B4] group-hover:text-slate-900">{person.full_name}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase group-hover:text-slate-800">{person.department}</p>
                          </div>
                          <UserPlus size={16} />
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 mb-4">
                    {selectedAlumni.map(al => (
                      <span key={al.id} className="bg-slate-700 text-[#38D1B4] px-4 py-2 rounded-full text-[10px] font-black uppercase flex items-center gap-2 border border-[#38D1B4]">
                        {al.name} <X size={14} className="cursor-pointer" onClick={() => setSelectedAlumni(selectedAlumni.filter(a => a.id !== al.id))} />
                      </span>
                    ))}
                  </div>
                </div>
                
                <button 
                  disabled={loading}
                  onClick={handleCreateEvent}
                  className="md:col-span-2 bg-[#38D1B4] text-slate-900 p-5 rounded-2xl font-black uppercase tracking-widest hover:bg-white transition-all mt-4 shadow-xl active:scale-95"
                >
                  {loading ? "PROCESSING..." : "🚀 PUBLISH & NOTIFY"}
                </button>
              </div>
            </section>

            {/* MANAGE EVENTS SECTION */}
            <div className="mt-20">
              <div className="flex justify-between items-center mb-10">
                  <h4 className="text-xl font-black uppercase tracking-tighter text-slate-900 italic">
                    Live Dashboard: <span className="text-[#008080]">Event Registry</span>
                  </h4>
                  <button onClick={fetchEvents} className="text-[10px] font-black bg-slate-100 px-4 py-2 rounded-lg hover:bg-[#38D1B4] transition-all uppercase">Refresh</button>
              </div>
              
              {events.length === 0 ? (
                <div className="p-20 rounded-[3rem] text-center border-4 border-dashed border-slate-100">
                  <p className="font-black text-slate-300 uppercase italic tracking-widest">Database is empty.</p>
                </div>
              ) : (
                <div className="grid gap-6">
                  {events.map(event => (
                    <div key={event.id} className="flex flex-col lg:flex-row justify-between lg:items-center bg-slate-50 p-6 md:p-8 rounded-[2.5rem] border-2 border-transparent hover:border-slate-900 transition-all group">
                      <div className="mb-6 lg:mb-0">
                        <h5 className="font-black text-2xl text-slate-900 uppercase italic leading-none group-hover:text-[#008080] transition-colors">{event.title}</h5>
                        <div className="flex flex-wrap gap-4 mt-3">
                            <span className="text-[10px] font-black uppercase bg-white px-3 py-1 rounded-full shadow-sm text-slate-500">📅 {event.date}</span>
                            <span className="text-[10px] font-black uppercase bg-white px-3 py-1 rounded-full shadow-sm text-slate-500">⏰ {event.time}</span>
                            <span className="text-[10px] font-black uppercase bg-white px-3 py-1 rounded-full shadow-sm text-slate-500">📍 {event.location}</span>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <button onClick={() => router.push(`/event-edit?id=${event.id}`)} className="flex-1 lg:flex-none bg-white text-slate-900 px-6 py-4 rounded-2xl text-[10px] font-black uppercase border-2 border-slate-200 hover:border-slate-900 transition-all">Edit</button>
                        <button onClick={() => router.push(`/admin-attendance?eventId=${event.id}`)} className="flex-1 lg:flex-none bg-slate-900 text-white px-8 py-4 rounded-2xl text-[10px] font-black uppercase hover:bg-[#38D1B4] hover:text-slate-900 transition-all">Attendance →</button>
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