"use client";
import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { ArrowLeft, Save, Loader2, Trash2 } from "lucide-react";

export default function EventEdit() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [eventData, setEventData] = useState({
    title: "",
    location: "",
    date: "",
    time: "",
    speaker_name: "",
    incharge_name: "",
    description: ""
  });

  // 1. Fetch the existing event data
  const fetchEventDetails = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error:", error.message);
      alert("Failed to load event.");
      router.back();
    } else {
      setEventData(data);
    }
    setLoading(false);
  }, [id, router]);

  useEffect(() => {
    fetchEventDetails();
  }, [fetchEventDetails]);

  // 2. Handle the Update logic
  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);

    const { error } = await supabase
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

    if (error) {
      alert("Error updating event: " + error.message);
    } else {
      alert("Event updated successfully! ✅");
      router.back(); // Go back to Club Overview
    }
    setSaving(false);
  };

  // 3. Optional: Delete Event logic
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
  const labelStyle = "block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 ml-2";

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 md:p-12 font-sans">
      <div className="max-w-3xl mx-auto">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-10">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 transition-colors">
            <ArrowLeft size={16} /> Cancel & Back
          </button>
          <button 
            onClick={handleDelete}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-rose-500 hover:text-rose-700 transition-colors"
          >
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
                <input 
                  className={inputStyle} 
                  value={eventData.title} 
                  onChange={(e) => setEventData({...eventData, title: e.target.value})}
                  required
                />
              </div>

              <div>
                <label className={labelStyle}>Date</label>
                <input 
                  type="date" 
                  className={inputStyle} 
                  value={eventData.date} 
                  onChange={(e) => setEventData({...eventData, date: e.target.value})}
                  required
                />
              </div>

              <div>
                <label className={labelStyle}>Time</label>
                <input 
                  type="time" 
                  className={inputStyle} 
                  value={eventData.time} 
                  onChange={(e) => setEventData({...eventData, time: e.target.value})}
                  required
                />
              </div>

              <div>
                <label className={labelStyle}>Location</label>
                <input 
                  className={inputStyle} 
                  value={eventData.location} 
                  onChange={(e) => setEventData({...eventData, location: e.target.value})}
                  required
                />
              </div>

              <div>
                <label className={labelStyle}>Speaker Name</label>
                <input 
                  className={inputStyle} 
                  value={eventData.speaker_name || ""} 
                  onChange={(e) => setEventData({...eventData, speaker_name: e.target.value})}
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelStyle}>Event In-Charge</label>
                <input 
                  className={inputStyle} 
                  value={eventData.incharge_name || ""} 
                  onChange={(e) => setEventData({...eventData, incharge_name: e.target.value})}
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelStyle}>Description / Details</label>
                <textarea 
                  className={inputStyle} 
                  rows="4"
                  value={eventData.description || ""} 
                  onChange={(e) => setEventData({...eventData, description: e.target.value})}
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={saving}
              className="w-full bg-[#38D1B4] text-slate-900 p-5 rounded-2xl font-black uppercase tracking-widest hover:shadow-xl hover:shadow-cyan-100 transition-all flex items-center justify-center gap-3 mt-6"
            >
              {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
              {saving ? "Saving Changes..." : "Save & Update Event"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}