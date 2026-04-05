"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, Plus, Briefcase, MapPin, ExternalLink, Trash2, 
  Loader2, Send, Globe, X, User, Edit3, Save, 
  Calendar, Building2, Clock, ShieldCheck, Copy, CheckCircle2
} from "lucide-react";

export default function OpportunityDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [allOpportunities, setAllOpportunities] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [copied, setCopied] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    company: "",
    workplace: "Remote",
    category: "Job",
    type: "Full-time",
    description: "",
    link: ""
  });

  useEffect(() => {
    const init = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) return router.push("/alumni-login");
      setUser(authUser);
      fetchAllOpportunities();
    };
    init();
  }, [router]);

  const fetchAllOpportunities = async () => {
    const { data, error } = await supabase
      .from("opportunities")
      .select(`*, profiles (full_name, occupation, department, graduation_year)`)
      .order("created_at", { ascending: false });

    if (!error) setAllOpportunities(data);
    setLoading(false);
  };

  const handlePost = async (e) => {
    e.preventDefault();
    setPosting(true);
    let error;
    if (editingId) {
      const { error: updateError } = await supabase.from("opportunities").update({ ...formData }).eq("id", editingId);
      error = updateError;
    } else {
      const { error: insertError } = await supabase.from("opportunities").insert([{ ...formData, posted_by: user.id }]);
      error = insertError;
    }

    if (error) {
      alert(error.message);
    } else {
      resetForm();
      fetchAllOpportunities();
    }
    setPosting(false);
  };

  const resetForm = () => {
    setFormData({ title: "", company: "", workplace: "Remote", category: "Job", type: "Full-time", description: "", link: "" });
    setEditingId(null);
    setShowForm(false);
  };

  const startEdit = (e, post) => {
    e.stopPropagation();
    setEditingId(post.id);
    setFormData({
      title: post.title, company: post.company, workplace: post.workplace || "Remote",
      category: post.category || "Job", type: post.type || "Full-time",
      description: post.description || "", link: post.link
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!confirm("Remove this post permanently?")) return;
    const { error } = await supabase.from("opportunities").delete().eq("id", id);
    if (!error) fetchAllOpportunities();
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-[#FFFBF5]">
      <Loader2 className="animate-spin text-slate-900" size={32} />
    </div>
  );

  const inputStyle = "w-full p-4 bg-white border-2 border-slate-100 rounded-2xl font-bold mt-2 outline-none focus:border-[#FFCB80] text-slate-900 transition-all";
  const labelStyle = "text-[10px] font-black uppercase text-slate-500 ml-2 tracking-widest";

  return (
    <div className="min-h-screen bg-[#FFFBF5] p-6 md:p-12 font-sans text-slate-900">
      <div className="max-w-5xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16">
          <div>
            <button onClick={() => router.back()} className="text-[10px] font-black uppercase flex items-center gap-2 text-slate-400 hover:text-slate-900 mb-4 transition-colors">
              <ArrowLeft size={14}/> Back to Dashboard
            </button>
            <h1 className="text-6xl font-black italic uppercase tracking-tighter leading-none">
              The <span className="text-[#008080]">Opportunity</span> Hub
            </h1>
            <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em] mt-4">Exclusive Network for APSIT Alumni & Students</p>
          </div>
          
          <button 
            onClick={() => editingId ? resetForm() : setShowForm(!showForm)}
            className="bg-slate-900 text-white px-10 py-5 rounded-[2rem] font-black uppercase text-xs flex items-center gap-3 hover:bg-[#008080] transition-all shadow-[0_20px_50px_rgba(0,0,0,0.1)] active:scale-95"
          >
            {showForm ? "Cancel Posting" : <><Plus size={20}/> Post New Opening</>}
          </button>
        </div>

        {/* Post/Edit Form */}
        {showForm && (
          <section className="bg-white p-8 md:p-12 rounded-[4rem] border-b-[20px] border-[#008080] shadow-2xl mb-16 animate-in fade-in slide-in-from-top-8 duration-500">
            <div className="flex items-center gap-4 mb-10">
              <div className="w-12 h-12 bg-[#008080] rounded-2xl flex items-center justify-center text-white shadow-lg">
                {editingId ? <Edit3 size={24}/> : <Send size={24}/>}
              </div>
              <h2 className="text-4xl font-black italic uppercase tracking-tighter">
                {editingId ? "Update" : "Broadcast"} <span className="text-[#008080]">Details</span>
              </h2>
            </div>
            
            <form onSubmit={handlePost} className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-2">
                <label className={labelStyle}>Job/Internship Title</label>
                <input required className={inputStyle} value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g. Software Engineer (L3)" />
              </div>
              <div>
                <label className={labelStyle}>Company Name</label>
                <input required className={inputStyle} value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} placeholder="e.g. Microsoft" />
              </div>
              <div>
                <label className={labelStyle}>Category</label>
                <select className={inputStyle} value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                  <option value="Job">💼 Job Opening</option>
                  <option value="Internship">🎓 Internship</option>
                </select>
              </div>
              <div>
                <label className={labelStyle}>Workplace Model</label>
                <select className={inputStyle} value={formData.workplace} onChange={e => setFormData({...formData, workplace: e.target.value})}>
                  <option value="Remote">🌐 Remote</option>
                  <option value="On-site">🏢 On-site</option>
                  <option value="Hybrid">🚲 Hybrid</option>
                </select>
              </div>
              <div>
                <label className={labelStyle}>Commitment</label>
                <select className={inputStyle} value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                </select>
              </div>
              <div className="md:col-span-3">
                <label className={labelStyle}>Detailed Description & Requirements</label>
                <textarea required className={`${inputStyle} h-40 resize-none`} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Tell the students what skills are needed, salary range, and how to stand out..." />
              </div>
              <div className="md:col-span-3">
                <label className={labelStyle}>Application Link or Portal</label>
                <input required className={inputStyle} value={formData.link} onChange={e => setFormData({...formData, link: e.target.value})} placeholder="https://careers.company.com/..." />
              </div>
              <button disabled={posting} type="submit" className="md:col-span-3 bg-slate-900 text-[#FFCB80] p-6 rounded-[2rem] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-[#008080] hover:text-white transition-all shadow-xl active:scale-95">
                {posting ? <Loader2 className="animate-spin" /> : editingId ? "SAVE UPDATED DETAILS" : "PUBLISH TO NETWORK"}
              </button>
            </form>
          </section>
        )}

        {/* Feed Section */}
        <div className="grid grid-cols-1 gap-6">
          {allOpportunities.map((post) => (
            <div 
              key={post.id} 
              onClick={() => setSelectedJob(post)} 
              className="bg-white p-8 md:p-10 rounded-[3rem] border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-8 hover:shadow-[0_30px_60px_rgba(0,0,0,0.08)] transition-all cursor-pointer group relative overflow-hidden"
            >
              <div className="flex items-center gap-8 w-full">
                <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-900 shrink-0 border-2 border-slate-100 group-hover:border-[#FFCB80] group-hover:bg-white transition-all shadow-sm">
                  <Briefcase size={32} />
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className={`text-[9px] font-black uppercase px-3 py-1 rounded-full border ${post.category === 'Internship' ? 'bg-purple-50 text-purple-600 border-purple-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'}`}>{post.category}</span>
                    <span className="text-[9px] font-black uppercase px-3 py-1 rounded-full bg-slate-50 border border-slate-100 text-slate-500">{post.workplace}</span>
                  </div>
                  <h4 className="text-3xl font-black italic uppercase text-slate-900 leading-none mb-2">{post.title}</h4>
                  <p className="text-slate-400 font-bold text-[11px] uppercase tracking-widest flex items-center gap-2">
                    <Building2 size={12}/> {post.company} <span className="text-slate-200">|</span> <User size={12}/> {post.profiles?.full_name}
                  </p>
                </div>
              </div>

              <div className="flex gap-3 w-full md:w-auto shrink-0">
                {user && post.posted_by === user.id && (
                  <>
                    <button onClick={(e) => startEdit(e, post)} className="p-5 bg-emerald-50 text-emerald-600 rounded-[1.5rem] hover:bg-emerald-600 hover:text-white transition-all shadow-sm"><Edit3 size={20}/></button>
                    <button onClick={(e) => handleDelete(e, post.id)} className="p-5 bg-rose-50 text-rose-500 rounded-[1.5rem] hover:bg-rose-500 hover:text-white transition-all shadow-sm"><Trash2 size={20}/></button>
                  </>
                )}
                <div className="bg-slate-900 text-[#FFCB80] px-8 py-5 rounded-[1.5rem] font-black uppercase text-[10px] tracking-[0.2em] group-hover:bg-[#008080] group-hover:text-white transition-all shadow-lg flex items-center gap-2">
                  FULL DETAILS <ExternalLink size={14}/>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* HIGHLY INFORMATIVE POPUP MODAL */}
        {selectedJob && (
          <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-xl z-50 flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-3xl rounded-[4rem] shadow-2xl border-b-[20px] border-[#FFCB80] overflow-hidden relative flex flex-col max-h-[95vh] animate-in zoom-in-95 duration-500">
              
              {/* Close Button */}
              <button 
                onClick={() => setSelectedJob(null)} 
                className="absolute top-8 right-8 p-4 bg-slate-100 rounded-full hover:bg-rose-500 hover:text-white transition-all z-20 shadow-lg"
              >
                <X size={24} />
              </button>

              <div className="overflow-y-auto p-8 md:p-16 custom-scrollbar">
                
                {/* 1. Opportunity Header */}
                <header className="mb-12">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="bg-slate-900 text-[#FFCB80] px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">{selectedJob.category}</span>
                    <span className="bg-slate-50 text-slate-400 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-slate-100">Verified Listing</span>
                  </div>
                  <h2 className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter leading-[0.9] text-slate-900 mb-4">{selectedJob.title}</h2>
                  <p className="text-3xl font-bold text-[#008080] uppercase tracking-tight">{selectedJob.company}</p>
                </header>

                {/* 2. Quick Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
                  <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 text-center">
                    <Globe className="mx-auto mb-2 text-blue-500" size={20}/>
                    <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Workplace</p>
                    <p className="font-black text-slate-900 text-xs uppercase">{selectedJob.workplace}</p>
                  </div>
                  <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 text-center">
                    <Clock className="mx-auto mb-2 text-orange-500" size={20}/>
                    <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Commitment</p>
                    <p className="font-black text-slate-900 text-xs uppercase">{selectedJob.type}</p>
                  </div>
                  <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 text-center">
                    <Calendar className="mx-auto mb-2 text-emerald-500" size={20}/>
                    <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Date Posted</p>
                    <p className="font-black text-slate-900 text-xs uppercase">{new Date(selectedJob.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 text-center">
                    <ShieldCheck className="mx-auto mb-2 text-[#008080]" size={20}/>
                    <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Source</p>
                    <p className="font-black text-slate-900 text-xs uppercase">Alumni Ref</p>
                  </div>
                </div>

                {/* 3. Detailed Description */}
                <section className="mb-12">
                  <h3 className="text-xs font-black uppercase tracking-[0.3em] text-slate-900 mb-6 flex items-center gap-2">
                    <div className="w-6 h-1 bg-[#FFCB80]"></div> Job Description & Scope
                  </h3>
                  <div className="bg-slate-50/50 p-8 md:p-12 rounded-[3rem] border-2 border-dashed border-slate-200 text-slate-600 font-medium leading-relaxed whitespace-pre-wrap text-lg">
                    {selectedJob.description || "The poster has not provided additional details. Please refer to the application link for full requirements."}
                  </div>
                </section>

                {/* 4. Alumni Poster Info Card */}
                <section className="bg-slate-900 rounded-[3rem] p-10 text-white mb-12 flex flex-col md:flex-row items-center gap-8 shadow-xl">
                  <div className="w-20 h-20 bg-[#FFCB80] rounded-[1.5rem] flex items-center justify-center text-slate-900 shrink-0 shadow-lg rotate-3">
                    <User size={40} />
                  </div>
                  <div className="text-center md:text-left flex-1">
                    <p className="text-[10px] font-black uppercase text-[#008080] tracking-widest mb-1">Posted By</p>
                    <h4 className="text-3xl font-black italic uppercase tracking-tight">{selectedJob.profiles?.full_name}</h4>
                    <p className="text-slate-400 font-bold text-sm uppercase">{selectedJob.profiles?.occupation || "APSIT Alumnus"}</p>
                    <div className="mt-3 flex flex-wrap justify-center md:justify-start gap-3">
                      <span className="text-[9px] font-black bg-white/10 px-3 py-1 rounded-full uppercase border border-white/10">{selectedJob.profiles?.department || "APSIT Member"}</span>
                      <span className="text-[9px] font-black bg-white/10 px-3 py-1 rounded-full uppercase border border-white/10">Batch of {selectedJob.profiles?.graduation_year || "N/A"}</span>
                    </div>
                  </div>
                </section>

                {/* 5. CTA Footer */}
                <footer className="flex flex-col md:flex-row gap-4 pt-4 sticky bottom-0 bg-white pb-4">
                  <a 
                    href={selectedJob.link.startsWith('http') ? selectedJob.link : `https://${selectedJob.link}`} 
                    target="_blank" 
                    className="flex-1 bg-slate-900 text-[#FFCB80] p-7 rounded-[2rem] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-[#008080] hover:text-white transition-all shadow-2xl active:scale-95 text-sm"
                  >
                    Proceed to Application <ExternalLink size={20}/>
                  </a>
                  <button 
                    onClick={() => copyToClipboard(selectedJob.link)}
                    className="md:w-1/3 bg-slate-50 border-2 border-slate-100 text-slate-900 p-7 rounded-[2rem] font-black uppercase text-[10px] tracking-widest hover:bg-white hover:border-[#FFCB80] transition-all flex items-center justify-center gap-2"
                  >
                    {copied ? <CheckCircle2 className="text-[#008080]" size={18}/> : <Copy size={18}/>}
                    {copied ? "COPIED!" : "COPY LINK"}
                  </button>
                </footer>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}