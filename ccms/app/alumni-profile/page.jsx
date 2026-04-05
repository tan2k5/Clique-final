"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Plus, Trash2, Edit3, User, Loader2, GraduationCap, School } from "lucide-react";

export default function AlumniProfile() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const [profile, setProfile] = useState({
    full_name: "",
    occupation: "",
    department: "",
    graduation_year: "",
    education: "",
    achievements: [] 
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return router.push("/alumni-login");

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (!error && data) {
      setProfile({
        full_name: data.full_name || "",
        occupation: data.occupation || "",
        department: data.department || "",
        graduation_year: data.graduation_year || "",
        education: data.education || "",
        achievements: data.achievements || [] 
      });
    }
    setLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: profile.full_name,
        occupation: profile.occupation,
        department: profile.department,
        graduation_year: profile.graduation_year,
        education: profile.education,
        achievements: profile.achievements
      })
      .eq("id", user.id);

    if (error) {
      alert("Update failed: " + error.message);
    } else {
      setIsEditing(false);
      alert("Alumni Profile Updated! 🎓");
      fetchProfile();
    }
    setSaving(false);
  };

  const addAchievement = () => {
    setProfile({ ...profile, achievements: [...profile.achievements, ""] });
  };

  const updateAchievement = (index, value) => {
    const newAch = [...profile.achievements];
    newAch[index] = value;
    setProfile({ ...profile, achievements: newAch });
  };

  const removeAchievement = (index) => {
    const newAch = profile.achievements.filter((_, i) => i !== index);
    setProfile({ ...profile, achievements: newAch });
  };

  if (loading) return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-[#FFFBF5]">
      <Loader2 className="animate-spin text-[#FFCB80] mb-4" size={40} />
      <p className="font-black uppercase text-[10px] tracking-widest text-slate-400">Loading Alumni Registry...</p>
    </div>
  );

  const inputStyle = "w-full p-4 bg-slate-50 border-2 border-slate-200 rounded-2xl font-bold mb-4 outline-none focus:border-[#FFCB80] text-slate-900";
  const labelStyle = "text-[10px] font-black uppercase text-slate-400 block mb-2 ml-2";

  return (
    <div className="min-h-screen bg-[#FFFBF5] p-8 font-sans">
      <div className="max-w-3xl mx-auto">
        
        {/* Navigation */}
        <div className="flex justify-between items-center mb-8">
          <button onClick={() => router.back()} className="text-[10px] font-black uppercase flex items-center gap-2 hover:text-[#008080] transition-colors">
            <ArrowLeft size={14}/> Back to Home
          </button>
          
          <button 
            disabled={saving}
            onClick={() => isEditing ? handleSave() : setIsEditing(true)}
            className={`px-8 py-3 rounded-full font-black uppercase text-[10px] flex items-center gap-2 transition-all shadow-lg active:scale-95 ${
              isEditing ? "bg-[#FFCB80] text-slate-900" : "bg-slate-900 text-white hover:bg-[#FFCB80] hover:text-slate-900"
            }`}
          >
            {saving ? <Loader2 className="animate-spin" size={14}/> : isEditing ? <Save size={14}/> : <Edit3 size={14}/>}
            {saving ? "SAVING..." : isEditing ? "SAVE CHANGES" : "EDIT PROFILE"}
          </button>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border-b-[16px] border-[#FFCB80]">
          <div className="bg-slate-900 p-12 text-white flex flex-col md:flex-row items-center gap-8">
            <div className="w-24 h-24 bg-[#FFCB80] rounded-[2rem] flex items-center justify-center text-slate-900 shadow-xl flex-shrink-0">
              <GraduationCap size={48} />
            </div>
            <div className="text-center md:text-left w-full">
              {isEditing ? (
                <input 
                  className="bg-slate-800 text-3xl font-black uppercase italic p-4 rounded-2xl border-2 border-[#FFCB80] outline-none w-full text-white"
                  value={profile.full_name || ""} 
                  onChange={(e) => setProfile({...profile, full_name: e.target.value})}
                  placeholder="Full Name"
                />
              ) : (
                <h1 className="text-5xl font-black italic uppercase tracking-tighter leading-none">{profile.full_name || "Alumni Member"}</h1>
              )}
              <p className="text-[#FFCB80] font-black uppercase text-[10px] tracking-[0.3em] mt-3 underline decoration-wavy decoration-white/20">Official APSIT Alumni</p>
            </div>
          </div>

          <div className="p-12 space-y-10">
            {/* Professional & Academic Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              <section>
                <label className={labelStyle}>Current Occupation</label>
                {isEditing ? (
                  <input className={inputStyle} value={profile.occupation || ""} onChange={(e) => setProfile({...profile, occupation: e.target.value})} placeholder="e.g. Senior SDE at Google" />
                ) : (
                  <p className="font-bold text-xl text-slate-900 px-2">{profile.occupation || "Not Specified"}</p>
                )}
              </section>

              <section>
                <label className={labelStyle}>Graduation Year</label>
                {isEditing ? (
                  <input className={inputStyle} value={profile.graduation_year || ""} onChange={(e) => setProfile({...profile, graduation_year: e.target.value})} placeholder="e.g. 2022" />
                ) : (
                  <p className="font-bold text-xl text-slate-900 px-2">{profile.graduation_year || "Year Not Added"}</p>
                )}
              </section>

              <section className="md:col-span-2">
                <label className={labelStyle}>Education Details</label>
                {isEditing ? (
                  <textarea 
                    className={`${inputStyle} h-24 resize-none`} 
                    value={profile.education || ""} 
                    onChange={(e) => setProfile({...profile, education: e.target.value})} 
                    placeholder="e.g. B.E in Computer Engineering from APSIT"
                  />
                ) : (
                  <div className="flex items-start gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <School className="text-[#008080] mt-1" size={18} />
                    <p className="font-bold text-slate-600 leading-relaxed">{profile.education || "No education details added."}</p>
                  </div>
                )}
              </section>
            </div>

            {/* Achievements Section */}
            <section className="bg-slate-50 p-8 rounded-[3rem] border-2 border-dashed border-slate-200">
              <div className="flex justify-between items-center mb-8">
                <h3 className="font-black uppercase italic text-slate-900 text-lg flex items-center gap-2">
                   <span className="bg-[#008080] w-2 h-6 block"></span> Professional Achievements
                </h3>
                {isEditing && (
                  <button onClick={addAchievement} className="p-3 bg-[#FFCB80] rounded-2xl text-slate-900 hover:scale-110 transition-all shadow-md">
                    <Plus size={20}/>
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {profile.achievements.map((ach, idx) => (
                  <div key={idx} className="flex gap-3 items-center">
                    {isEditing ? (
                      <>
                        <input 
                          className="flex-1 p-5 bg-white border-2 border-slate-200 rounded-2xl font-bold focus:border-[#FFCB80] outline-none transition-all shadow-sm"
                          value={ach || ""} 
                          onChange={(e) => updateAchievement(idx, e.target.value)}
                          placeholder="Award, Certification, or Milestone..."
                        />
                        <button onClick={() => removeAchievement(idx)} className="text-rose-500 p-2 hover:bg-rose-50 rounded-xl transition-colors">
                          <Trash2 size={22}/>
                        </button>
                      </>
                    ) : (
                      <div className="w-full p-5 bg-white rounded-2xl font-bold text-slate-700 flex items-center gap-4 border border-slate-100 shadow-sm">
                        <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center text-[#008080]">★</div>
                        {ach}
                      </div>
                    )}
                  </div>
                ))}
                
                {profile.achievements.length === 0 && !isEditing && (
                  <p className="text-center text-slate-400 font-bold italic text-sm py-4">No achievements listed yet.</p>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}