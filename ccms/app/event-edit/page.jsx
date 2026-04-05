"use client";
import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { ArrowLeft, Save, Loader2, Trash2, Search, X, UserPlus } from "lucide-react";

export default function EventEdit() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [alumniSearch, setAlumniSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [selectedAlumni, setSelectedAlumni] = useState([]);

  const [eventData, setEventData] = useState({
    title: "",
    location: "",
    date: "",
    time: "",
    speaker_name: "",
    incharge_name: "",
    description: ""
  });

  const fetchEventDetails = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    
    // 1. Fetch Event
    const { data: event, error: eventError } = await supabase
      .from("events")
      .select("*")
      .eq("id", id)
      .single();

    if (eventError) {
      console.error("Error:", eventError.message);
      alert("Failed to load event.");
      router.back();
      return;
    } 
    setEventData(event);

    // 2. Fetch existing invitations for this event to populate selectedAlumni
    const { data: invites, error: inviteError } = await supabase
      .from("event_requests")
      .select("alumni_id, profiles(full_name), status")
      .eq("event_id", id);

    if (!inviteError && invites) {
      const formattedAlumni = invites.map(inv => ({
        id: inv.alumni_id,
        name: inv.profiles?.full_name || "Unknown Alumni",
        status: inv.status // Keep track of their current status (accepted/declined)
      }));
      setSelectedAlumni(formattedAlumni);
    }
    
    setLoading(false);
  }, [id, router]);

  useEffect(() => {
    fetchEventDetails();
  }, [fetchEventDetails]);

  useEffect(() => {
    const searchAlumni = async () => {
      if (alumniSearch.length > 2) {
        const { data } = await supabase
          .from("profiles")
          .select("id, full_name, email, department, role")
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

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);

    // 1. Update the main event record
    const { error: updateError } = await supabase
      .from("events")
      .update({
        title: eventData.title,
        location: eventData.location,
        date: eventData.date,
        time: eventData.time,
        speaker_name: eventData.speaker_name,
        incharge_name: eventData.incharge_name,
        description: eventData.description
      })
      .eq("id", id);

    if (updateError) {
      alert("Error updating event: " + updateError.message);
      setSaving(false);
      return;
    }

    // 2. Handle Invitations (Upsert Logic)
    if (selectedAlumni.length > 0) {
      const invitations = selectedAlumni.map(al => ({
        event_id: id, 
        event_name: eventData.title,
        event_date: eventData.date,
        location: eventData.location,
        description: eventData.description,
        alumni_id: al.id,
        status: al.status || 'pending' // Preserve existing status if it exists
      }));

      // .upsert uses the primary key or unique constraints to update existing rows
      // We've added 'onConflict' to ensure it matches the right record
      const { error: inviteError } = await supabase
        .from("event_requests")
        .upsert(invitations, { onConflict: 'event_id, alumni_id' });

      if (inviteError) {
        console.error("Invitation Sync Failed:", inviteError);
        // Note: If this fails, you may need to add a UNIQUE constraint in SQL:
        // ALTER TABLE event_requests ADD CONSTRAINT unique_event_alumni UNIQUE (event_id, alumni_id);
      }
    }

    alert("Changes saved successfully! ✅");
    router.back(); 
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this event? This cannot be undone.")) return;
    const { error } = await supabase.from("events").delete().eq("id", id);
    if (error) alert(error.message);
    else router.back();
  };

  if (loading) return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-[#F0FDFD]">
      <Loader2 className="animate-spin text-[#38D1B4] mb-4" size={40} />
      <p className="text-slate-400 font-black uppercase text-[10px] tracking-widest">Loading Event Data...</p>
    </div>
  );

  const inputStyle = "w-full p-4 bg-white border-2 border-slate-100 rounded-2xl font-bold text-slate-900 outline-none focus:border-[#38D1B4] transition-all mb-4";
  const eventInputStyle = "w-full p-4 bg-slate-800 rounded-2xl border-2 border-slate-700 font-bold outline-none focus:border-[#38D1B4] text-white placeholder:text-slate-500 mb-4";
  const labelStyle = "block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 ml-2";
  const eventLabelStyle = "block text-[10px] font-black uppercase tracking-widest text-[#38D1B4] mb-2 ml-2";

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 md:p-12 font-sans">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 transition-colors">
            <ArrowLeft size={16} /> Cancel & Back
          </button>
          <button onClick={handleDelete} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-rose-500 hover:text-rose-700 transition-colors">
            <Trash2 size={16} /> Delete Event
          </button>
        </div>

        <div className="bg-white rounded-[3rem] shadow-2xl shadow-slate-200/50 overflow-hidden border border-slate-100">
          <div className="bg-slate-900 p-10 text-white">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#38D1B4] mb-2">Editor Mode</p>
            <h1 className="text-3xl font-black uppercase italic tracking-tighter">Edit Event <span className="text-[#38D1B4]">Details</span></h1>
          </div>

          <form onSubmit={handleUpdate} className="p-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
              <div className="md:col-span-2">
                <label className={labelStyle}>Event Title</label>
                <input className={inputStyle} value={eventData.title} onChange={(e) => setEventData({...eventData, title: e.target.value})} required />
              </div>
              <div>
                <label className={labelStyle}>Date</label>
                <input type="date" className={inputStyle} value={eventData.date} onChange={(e) => setEventData({...eventData, date: e.target.value})} required />
              </div>
              <div>
                <label className={labelStyle}>Time</label>
                <input type="time" className={inputStyle} value={eventData.time} onChange={(e) => setEventData({...eventData, time: e.target.value})} required />
              </div>
              <div>
                <label className={labelStyle}>Location</label>
                <input className={inputStyle} value={eventData.location} onChange={(e) => setEventData({...eventData, location: e.target.value})} required />
              </div>
              <div>
                <label className={labelStyle}>Speaker Name</label>
                <input className={inputStyle} value={eventData.speaker_name || ""} onChange={(e) => setEventData({...eventData, speaker_name: e.target.value})} />
              </div>
              <div className="md:col-span-2">
                <label className={labelStyle}>Description / Details</label>
                <textarea className={inputStyle} rows="3" value={eventData.description || ""} onChange={(e) => setEventData({...eventData, description: e.target.value})} />
              </div>

              {/* ALUMNI INVITE SECTION */}
              <div className="md:col-span-2 mt-6 p-8 bg-slate-900 rounded-[2rem] border-b-8 border-[#38D1B4] relative">
                <label className={eventLabelStyle}>Invite Additional Alumni</label>
                <div className="relative">
                  <Search className="absolute left-4 top-4 text-slate-500" size={18} />
                  <input placeholder="Search Alumni by Name..." className={`${eventInputStyle} pl-12`} value={alumniSearch} onChange={(e) => setAlumniSearch(e.target.value)} />
                </div>
                
                {searchResults.length > 0 && (
                  <div className="absolute left-8 right-8 bg-slate-800 border-2 border-slate-700 rounded-2xl z-50 overflow-hidden shadow-2xl -mt-2">
                    {searchResults.map(person => (
                      <button key={person.id} type="button" onClick={() => {
                          if (!selectedAlumni.find(a => a.id === person.id)) {
                            setSelectedAlumni([...selectedAlumni, { id: person.id, name: person.full_name, status: 'pending' }]);
                          }
                          setAlumniSearch("");
                        }}
                        className="w-full p-4 flex justify-between items-center hover:bg-slate-700 text-left border-b border-slate-700 last:border-none"
                      >
                        <div>
                          <p className="font-black text-xs uppercase text-[#38D1B4]">{person.full_name}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase">{person.department}</p>
                        </div>
                        <UserPlus size={16} className="text-[#38D1B4]" />
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedAlumni.map(al => (
                    <span key={al.id} className={`px-4 py-2 rounded-full text-[10px] font-black uppercase flex items-center gap-2 border ${al.status === 'accepted' ? 'bg-emerald-900 text-emerald-400 border-emerald-400' : al.status === 'declined' ? 'bg-rose-900 text-rose-400 border-rose-400' : 'bg-slate-700 text-[#38D1B4] border-[#38D1B4]'}`}>
                      {al.name} ({al.status || 'pending'})
                      <X size={14} className="cursor-pointer hover:text-white" onClick={() => setSelectedAlumni(selectedAlumni.filter(a => a.id !== al.id))} />
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <button type="submit" disabled={saving} className="w-full bg-[#38D1B4] text-slate-900 p-5 rounded-2xl font-black uppercase tracking-widest hover:shadow-xl transition-all flex items-center justify-center gap-3 mt-8">
              {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
              {saving ? "Updating..." : "Save Changes & Sync Invites"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}