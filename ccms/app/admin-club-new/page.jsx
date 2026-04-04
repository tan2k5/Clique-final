"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function LaunchClub() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    purpose: "",
    handled_by: "",
    details: "",
    aim: "",
    achievement: "",
    department: "Computer Engineering",
    upcoming_events: "",
    instagram: "",
    linkedin: ""
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.from("clubs").insert([
      {
        name: formData.name,
        purpose: formData.purpose,
        handled_by: formData.handled_by,
        details: formData.details,
        aim: formData.aim,
        achievement: formData.achievement,
        department: formData.department,
        upcoming_events: formData.upcoming_events,
        social_media: { 
          instagram: formData.instagram, 
          linkedin: formData.linkedin 
        }
      }
    ]);

    // FIND THIS SECTION IN YOUR SUBMIT FUNCTION:
// Inside handleSubmit in app/admin-club-new/page.jsx
if (error) {
  alert("Error: " + error.message);
} else {
  // Use the exact folder name from your sidebar
  router.push("/admin-panel"); 
}
    setLoading(false);
  };

  // Shared Tailwind classes for visibility
  const inputStyle = "w-full p-4 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:border-[#38D1B4] focus:bg-white outline-none font-bold text-slate-900 placeholder:text-slate-400 transition-all";
  const labelStyle = "block text-[10px] font-black uppercase tracking-widest text-[#008080] mb-2 ml-1";

  return (
    <div className="min-h-screen bg-[#F0FDFD] p-6 font-sans selection:bg-[#38D1B4]">
      <div className="max-w-4xl mx-auto bg-white rounded-[3.5rem] shadow-2xl border-b-[12px] border-[#38D1B4] overflow-hidden">
        
        {/* Retro Header */}
        <div className="bg-slate-900 p-10 text-white relative">
          <button 
            onClick={() => router.back()}
            className="absolute top-10 right-10 text-[10px] font-black uppercase tracking-widest bg-white/10 px-4 py-2 rounded-full hover:bg-[#38D1B4] hover:text-slate-900 transition-all"
          >
            ← Back to HQ
          </button>
          <h1 className="text-4xl font-black italic uppercase tracking-tighter">
            Registry <span className="text-[#38D1B4] not-italic">Entry</span>
          </h1>
          <p className="text-[#38D1B4] font-bold text-[10px] uppercase tracking-[0.4em] mt-2 opacity-80">
            Official APSIT Club Authorization
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-10 grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Left Column: Basic Metadata */}
          <div className="space-y-6">
            <div>
              <label className={labelStyle}>Club Identity / Name</label>
              <input 
                name="name" 
                required 
                onChange={handleChange} 
                className={inputStyle} 
                placeholder="Enter Official Name (e.g. Google DSC)" 
              />
            </div>

            <div>
              <label className={labelStyle}>Faculty / Student Head</label>
              <input 
                name="handled_by" 
                required 
                onChange={handleChange} 
                className={inputStyle} 
                placeholder="Name of the person in charge" 
              />
            </div>

            <div>
              <label className={labelStyle}>Primary Department</label>
              <select name="department" onChange={handleChange} className={inputStyle}>
                <option>Computer Engineering</option>
                <option>Information Technology</option>
                <option>Mechanical</option>
                <option>Civil</option>
                <option>EXTC</option>
                <option>General Science</option>
              </select>
            </div>
          </div>

          {/* Right Column: Narrative */}
          <div className="space-y-6">
            <div>
              <label className={labelStyle}>Core Purpose (Tagline)</label>
              <input 
                name="purpose" 
                required 
                onChange={handleChange} 
                className={inputStyle} 
                placeholder="Briefly, what is this club for?" 
              />
            </div>

            <div>
              <label className={labelStyle}>The Main Aim</label>
              <textarea 
                name="aim" 
                required 
                onChange={handleChange} 
                className={`${inputStyle} h-32 resize-none`} 
                placeholder="State the primary goals and vision..." 
              />
            </div>
          </div>

          {/* Full Width Sections */}
          <div className="md:col-span-2">
            <label className={labelStyle}>Detailed Description</label>
            <textarea 
              name="details" 
              required 
              onChange={handleChange} 
              className={`${inputStyle} h-40 resize-none`} 
              placeholder="Write a deep-dive into club activities and history..." 
            />
          </div>

          <div className="space-y-6">
            <label className={labelStyle}>Key Achievements</label>
            <textarea 
              name="achievement" 
              onChange={handleChange} 
              className={`${inputStyle} h-32 resize-none`} 
              placeholder="List awards, milestones, or successful projects..." 
            />
          </div>

          <div className="space-y-6">
            <label className={labelStyle}>Upcoming Roadmaps</label>
            <textarea 
              name="upcoming_events" 
              onChange={handleChange} 
              className={`${inputStyle} h-32 resize-none`} 
              placeholder="What events are being planned next?" 
            />
          </div>

          {/* Social Connects */}
          <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8 bg-[#F0FDFD] p-8 rounded-[2.5rem] border-2 border-[#CCFFFF]">
             <div>
              <label className={labelStyle}>Instagram Profile</label>
              <input 
                name="instagram" 
                onChange={handleChange} 
                className={`${inputStyle} text-xs bg-white`} 
                placeholder="https://instagram.com/clubname" 
              />
            </div>
            <div>
              <label className={labelStyle}>LinkedIn Page</label>
              <input 
                name="linkedin" 
                onChange={handleChange} 
                className={`${inputStyle} text-xs bg-white`} 
                placeholder="https://linkedin.com/company/clubname" 
              />
            </div>
          </div>

          {/* Launch Button */}
          <button 
            type="submit" 
            disabled={loading}
            className="md:col-span-2 bg-slate-900 text-[#38D1B4] p-6 rounded-[2rem] font-black uppercase tracking-[0.3em] text-xs shadow-xl hover:bg-[#008080] hover:text-white transition-all active:scale-95 disabled:opacity-50 mt-4 border-b-8 border-slate-700 active:border-b-0"
          >
            {loading ? "WRITING TO DATABASE..." : "CONFIRM & LAUNCH CLUB"}
          </button>
        </form>
      </div>
    </div>
  );
}