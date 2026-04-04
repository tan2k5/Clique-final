"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, Save, User, 
  BookOpen, Calendar, Loader2, CheckCircle 
} from "lucide-react";

export default function EditProfile() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    full_name: "",
    department: "Computer Engineering",
    year: "1",
    bio: ""
  });

  useEffect(() => {
    const fetchCurrentProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push("/login");
        return;
      }

      // Fetch existing profile data
      const { data } = await supabase
        .from("profiles")
        .select("full_name, department, year, bio")
        .eq("id", user.id)
        .single();

      if (data) {
        setFormData({
          full_name: data.full_name || "",
          department: data.department || "Computer Engineering",
          year: data.year || "1",
          bio: data.bio || ""
        });
      } else {
        // Fallback to Auth metadata
        setFormData(prev => ({
          ...prev,
          full_name: user.user_metadata?.full_name || user.user_metadata?.name || ""
        }));
      }
      setLoading(false);
    };

    fetchCurrentProfile();
  }, [router]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);

    const { data: { user } } = await supabase.auth.getUser();

    // The UPSERT: This saves the data to Supabase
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
      
      // CRITICAL: Refresh the router cache so the Dashboard sees the new data
      router.refresh(); 

      setTimeout(() => {
        router.push("dashboard"); // Redirect back to Dashboard
      }, 1200);
    } else {
      alert("Error updating profile: " + error.message);
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#F8FAFC]">
        <Loader2 className="animate-spin text-[#38D1B4] mb-4" size={40} />
        <p className="text-slate-400 font-black uppercase text-[10px] tracking-widest">Accessing Profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900 p-6 md:p-12">
      <div className="max-w-2xl mx-auto">
        
        {/* Back Button */}
        <button 
          onClick={() => router.push("/")}
          className="flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-colors font-black uppercase text-[10px] tracking-widest mb-8"
        >
          <ChevronLeft size={16} /> Back to Dashboard
        </button>

        <div className="bg-white rounded-[3rem] shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden">
          <div className="bg-[#38D1B4] p-12 text-white relative">
            <h1 className="text-4xl font-black uppercase tracking-tighter italic">
              Edit <span className="text-slate-900">Profile</span>
            </h1>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] mt-2 opacity-80">
              Update your campus identity
            </p>
            <div className="absolute -bottom-10 right-12 w-24 h-24 bg-white rounded-3xl shadow-lg flex items-center justify-center text-[#38D1B4] border-8 border-[#F8FAFC]">
               <User size={40} />
            </div>
          </div>

          <form onSubmit={handleSave} className="p-12 pt-16 space-y-8">
            
            {/* Full Name */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                <User size={14} /> Full Name
              </label>
              <input 
                type="text"
                required
                className="w-full bg-slate-50 border-2 border-slate-50 p-5 rounded-2xl font-bold focus:border-[#38D1B4] focus:bg-white outline-none transition-all"
                placeholder="Enter your full name"
                value={formData.full_name}
                onChange={(e) => setFormData({...formData, full_name: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Department */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                  <BookOpen size={14} /> Department
                </label>
                <select 
                  className="w-full bg-slate-50 border-2 border-slate-50 p-5 rounded-2xl font-bold focus:border-[#38D1B4] focus:bg-white outline-none transition-all appearance-none"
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

              {/* Academic Year */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                  <Calendar size={14} /> Academic Year
                </label>
                <select 
                  className="w-full bg-slate-50 border-2 border-slate-50 p-5 rounded-2xl font-bold focus:border-[#38D1B4] focus:bg-white outline-none transition-all appearance-none"
                  value={formData.year}
                  onChange={(e) => setFormData({...formData, year: e.target.value})}
                >
                  <option value="1">First Year (FE)</option>
                  <option value="2">Second Year (SE)</option>
                  <option value="3">Third Year (TE)</option>
                  <option value="4">Final Year (BE)</option>
                </select>
              </div>
            </div>

            {/* Bio */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Short Bio</label>
              <textarea 
                rows="3"
                className="w-full bg-slate-50 border-2 border-slate-50 p-5 rounded-2xl font-bold focus:border-[#38D1B4] focus:bg-white outline-none transition-all resize-none"
                placeholder="Tell us about your interests..."
                value={formData.bio}
                onChange={(e) => setFormData({...formData, bio: e.target.value})}
              />
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={saving || success}
              className={`w-full py-6 rounded-2xl font-black uppercase tracking-[0.2em] text-xs transition-all flex items-center justify-center gap-3 shadow-xl 
                ${success 
                  ? "bg-green-500 text-white shadow-green-100" 
                  : "bg-slate-900 text-white hover:bg-[#38D1B4] shadow-slate-200"
                }`}
            >
              {saving ? (
                <Loader2 className="animate-spin" size={20} />
              ) : success ? (
                <><CheckCircle size={20}/> Profile Updated!</>
              ) : (
                <><Save size={20}/> Save Changes</>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}