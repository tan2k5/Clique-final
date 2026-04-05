"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, Save, User, 
  BookOpen, Calendar, Loader2, CheckCircle, 
  History, Award, ShieldCheck
} from "lucide-react";

export default function EditProfile() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [attendedEvents, setAttendedEvents] = useState([]);

  const [formData, setFormData] = useState({
    full_name: "",
    department: "Computer Engineering",
    year: "1",
    bio: ""
  });

  useEffect(() => {
    const fetchProfileAndAttendance = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push("/login");
        return;
      }

      const [profileRes, attendanceRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase.from("event_registrations")
          .select("id, event_title, attendance_status, created_at")
          .eq("user_id", user.id)
          .eq("attendance_status", "present")
          .order("created_at", { ascending: false })
      ]);

      if (profileRes.data) {
        setFormData({
          full_name: profileRes.data.full_name || "",
          department: profileRes.data.department || "Computer Engineering",
          year: profileRes.data.year || "1",
          bio: profileRes.data.bio || ""
        });
      }

      setAttendedEvents(attendanceRes.data || []);
      setLoading(false);
    };

    fetchProfileAndAttendance();
  }, [router]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);

    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase
      .from("profiles")
      .upsert({
        id: user.id,
        full_name: formData.full_name,
        department: formData.department,
        year: formData.year,
        bio: formData.bio,
        updated_at: new Date(),
      });

    if (!error) {
      setSuccess(true);
      router.refresh(); 
      // Pointing to /dashboard as requested
      setTimeout(() => router.push("/dashboard"), 1200);
    } else {
      console.error("Update Error:", error.message);
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#F0F7F7]">
        <Loader2 className="animate-spin text-[#38D1B4]" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0F7F7] font-sans text-[#020617] p-6 md:p-12">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* --- FORM SECTION --- */}
        <div className="lg:col-span-7">
          <button 
            onClick={() => router.push("/dashboard")} 
            className="group flex items-center gap-2 text-[#64748B] hover:text-[#38D1B4] transition-all font-black uppercase text-[10px] tracking-widest mb-10"
          >
            <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> 
            Back to Dashboard
          </button>

          <div className="bg-white rounded-[3rem] shadow-2xl shadow-[#38D1B4]/5 border border-[#B2DFDB]/20 overflow-hidden">
            <div className="bg-[#020617] p-12 text-white relative">
              <h1 className="text-4xl font-black uppercase tracking-tighter italic relative z-10">
                Edit <span className="text-[#38D1B4]">Profile</span>
              </h1>
              <div className="absolute -bottom-6 right-12 w-20 h-20 bg-[#38D1B4] rounded-2xl shadow-xl flex items-center justify-center text-[#020617] border-[6px] border-white z-20">
                 <User size={32} />
              </div>
            </div>

            <form onSubmit={handleSave} className="p-12 pt-16 space-y-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-[#64748B] ml-1">Full Name</label>
                <input 
                  type="text" required
                  className="w-full bg-[#F8FAFC] border-2 border-transparent p-5 rounded-2xl font-bold focus:border-[#38D1B4] focus:bg-white outline-none transition-all"
                  value={formData.full_name}
                  onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-[#64748B] ml-1">Department</label>
                  <select 
                    className="w-full bg-[#F8FAFC] border-2 border-transparent p-5 rounded-2xl font-bold focus:border-[#38D1B4] outline-none transition-all"
                    value={formData.department}
                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                  >
                    <option>Computer Engineering</option>
                    <option>Information Technology</option>
                    <option>Mechanical Engineering</option>
                    <option>Civil Engineering</option>
                    <option>Data Science</option>
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-[#64748B] ml-1">Academic Year</label>
                  <select 
                    className="w-full bg-[#F8FAFC] border-2 border-transparent p-5 rounded-2xl font-bold focus:border-[#38D1B4] outline-none transition-all"
                    value={formData.year}
                    onChange={(e) => setFormData({...formData, year: e.target.value})}
                  >
                    <option value="1">FE</option>
                    <option value="2">SE</option>
                    <option value="3">TE</option>
                    <option value="4">BE</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-[#64748B] ml-1">Bio</label>
                <textarea 
                  rows="3"
                  className="w-full bg-[#F8FAFC] border-2 border-transparent p-5 rounded-2xl font-bold focus:border-[#38D1B4] outline-none transition-all resize-none"
                  value={formData.bio}
                  onChange={(e) => setFormData({...formData, bio: e.target.value})}
                />
              </div>

              <button 
                type="submit" disabled={saving || success}
                className={`w-full py-6 rounded-2xl font-black uppercase tracking-[0.2em] text-xs transition-all flex items-center justify-center gap-4
                  ${success ? "bg-green-500 text-white" : "bg-[#020617] text-white hover:bg-[#38D1B4] hover:text-[#020617]"}`}
              >
                {saving ? <Loader2 className="animate-spin" size={20} /> : success ? <CheckCircle size={20}/> : <Save size={20}/>}
                {success ? "Saved" : "Save Changes"}
              </button>
            </form>
          </div>
        </div>

        {/* --- ATTENDANCE SIDEBAR --- */}
        <div className="lg:col-span-5 lg:mt-16">
          <div className="bg-white rounded-[3rem] border border-[#B2DFDB]/30 p-10 shadow-sm sticky top-12">
            <div className="flex items-center gap-3 mb-10 border-b border-[#F0F7F7] pb-6">
              <Award size={20} className="text-[#38D1B4]"/>
              <h3 className="text-xs font-black uppercase tracking-[0.3em] text-[#020617]">Verified Records</h3>
            </div>

            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
              {attendedEvents.length > 0 ? (
                attendedEvents.map((event) => (
                  <div key={event.id} className="p-5 bg-[#F8FAFC] rounded-3xl border border-transparent hover:border-[#38D1B4]/40 transition-all flex items-center gap-4">
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-[#38D1B4] shadow-sm">
                      <ShieldCheck size={22} />
                    </div>
                    <div>
                      <h4 className="text-[11px] font-black uppercase tracking-tight text-[#020617] leading-none mb-1">
                        {event.event_title}
                      </h4>
                      <p className="text-[9px] font-bold text-[#64748B] uppercase tracking-tighter">Verified • Present</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-20 text-center border-2 border-dashed border-[#B2DFDB]/40 rounded-[2rem] bg-[#F0F7F7]/30">
                  <History className="mx-auto text-[#B2DFDB] mb-4" size={32}/>
                  <p className="text-[10px] font-black uppercase text-[#64748B] tracking-widest">No records found</p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}