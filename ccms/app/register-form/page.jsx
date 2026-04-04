"use client";
import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { 
  User, Hash, GraduationCap, 
  BookOpen, CheckCircle, ArrowLeft, Loader2 
} from "lucide-react";

function RegisterContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // Get event details from the URL
  const eventId = searchParams.get("eventId");
  const eventTitle = searchParams.get("title") || "Event";

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    rollNo: "",
    division: "",
    department: "",
    moodleId: "",
    year: "FE", // Default option
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    alert("User session not found. Please log in again.");
    return;
  }

  // Debugging: Log the data being sent
  console.log("Submitting to Supabase:", {
    event_id: eventId,
    user_id: user.id,
    ...formData
  });

  const { error } = await supabase.from("event_registrations").insert([
    {
      event_id: eventId,
      user_id: user.id,
      full_name: formData.fullName,
      roll_no: formData.rollNo,
      division: formData.division,
      department: formData.department,
      moodle_id: formData.moodleId,
      year: formData.year,
      event_title: eventTitle
    }
  ]);

  if (error) {
    console.error("Supabase Insert Error:", error);
    // This alert triggers if there is ANY error (including RLS or schema mismatch)
    alert(`Registration Failed: ${error.message}`); 
  } else {
    setSubmitted(true);
    setTimeout(() => router.push("/dashboard"), 3000);
  }
  setLoading(false);
};

  if (submitted) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-white p-6 text-center">
        <div className="w-24 h-24 bg-[#38D1B4]/10 text-[#38D1B4] rounded-full flex items-center justify-center mb-6 animate-bounce">
          <CheckCircle size={48} />
        </div>
        <h2 className="text-4xl font-black uppercase italic text-slate-900 tracking-tighter">Registered!</h2>
        <p className="text-slate-400 font-bold mt-2 uppercase text-[10px] tracking-widest">
          You are successfully signed up for <span className="text-[#38D1B4]">{eventTitle}</span>
        </p>
        <p className="mt-8 text-xs text-slate-300">Redirecting to dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 md:p-12 font-sans">
      <div className="max-w-2xl mx-auto">
        <button 
          onClick={() => router.back()}
          className="mb-8 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-all"
        >
          <ArrowLeft size={14} /> Cancel Registration
        </button>

        <div className="bg-white rounded-[3rem] shadow-2xl shadow-slate-200/60 overflow-hidden border border-slate-100">
          {/* Form Header */}
          <div className="bg-slate-900 p-10 text-white">
            <span className="text-[#38D1B4] font-black uppercase text-[10px] tracking-[0.3em]">Event Gate</span>
            <h1 className="text-3xl font-black italic uppercase mt-2">Register for {eventTitle}</h1>
          </div>

          <form onSubmit={handleSubmit} className="p-10 space-y-6">
            {/* Full Name */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input 
                  required name="fullName" type="text" placeholder="Enter Full Name"
                  className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl py-4 pl-12 pr-4 focus:border-[#38D1B4] focus:bg-white outline-none transition-all font-bold text-slate-700"
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Roll No */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Roll No</label>
                <div className="relative">
                  <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input 
                    required name="rollNo" type="text" placeholder="e.g. 21102A001"
                    className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl py-4 pl-12 pr-4 focus:border-[#38D1B4] focus:bg-white outline-none transition-all font-bold text-slate-700"
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Moodle ID */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Moodle ID</label>
                <div className="relative">
                  <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input 
                    required name="moodleId" type="text" placeholder="Moodle ID"
                    className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl py-4 pl-12 pr-4 focus:border-[#38D1B4] focus:bg-white outline-none transition-all font-bold text-slate-700"
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {/* Year Dropdown */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Year</label>
                <select 
                  name="year" 
                  className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl py-4 px-4 focus:border-[#38D1B4] outline-none font-bold text-slate-700 appearance-none"
                  onChange={handleChange}
                >
                  <option value="FE">FE</option>
                  <option value="SE">SE</option>
                  <option value="TE">TE</option>
                  <option value="BE">BE</option>
                </select>
              </div>

              {/* Division */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Div</label>
                <input 
                  required name="division" type="text" placeholder="A/B/C"
                  className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl py-4 px-4 focus:border-[#38D1B4] outline-none font-bold text-slate-700"
                  onChange={handleChange}
                />
              </div>

              {/* Department */}
              <div className="space-y-2 flex-grow">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Dept</label>
                <input 
                  required name="department" type="text" placeholder="IT/CS/etc"
                  className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl py-4 px-4 focus:border-[#38D1B4] outline-none font-bold text-slate-700"
                  onChange={handleChange}
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-[#38D1B4] hover:bg-slate-900 text-slate-900 hover:text-white py-6 rounded-2xl font-black uppercase text-xs tracking-[0.2em] transition-all shadow-xl shadow-cyan-100 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="animate-spin" /> : "Confirm Registration"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function RegisterForm() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center font-black">LOADING FORM...</div>}>
      <RegisterContent />
    </Suspense>
  );
}