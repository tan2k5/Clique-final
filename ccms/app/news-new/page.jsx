"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, Send, Type, AlignLeft, 
  Link as LinkIcon, User, Users, Trash2, 
  Edit3, CheckCircle, XCircle, RefreshCcw 
} from "lucide-react";

export default function NewsManagement() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [allNews, setAllNews] = useState([]);
  const [editingId, setEditingId] = useState(null); // Track if we are editing
  
  const [formData, setFormData] = useState({
    headline: "",
    info: "",
    link: "",
    club: "",
    article_by: ""
  });

  // 1. Fetch Existing News
  const fetchNews = async () => {
    const { data, error } = await supabase
      .from("news")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error) setAllNews(data);
  };

  useEffect(() => { fetchNews(); }, []);

  // 2. Handle Create or Update
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = { 
      title: formData.headline,
      excerpt: formData.info,
      link: formData.link,
      club_name: formData.club,
      author: formData.article_by,
    };

    if (editingId) {
      // UPDATE Logic
      const { error } = await supabase.from("news").update(payload).eq("id", editingId);
      if (error) alert(error.message);
      else {
        setEditingId(null);
        resetForm();
      }
    } else {
      // INSERT Logic
      const { error } = await supabase.from("news").insert([payload]);
      if (error) alert(error.message);
      else resetForm();
    }

    fetchNews();
    setLoading(false);
  };

  // 3. Handle Delete
  const handleDelete = async (id) => {
    if (confirm("Permanently delete this broadcast?")) {
      const { error } = await supabase.from("news").delete().eq("id", id);
      if (error) alert(error.message);
      fetchNews();
    }
  };

  // 4. Trigger Edit Mode
  const startEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      headline: item.title,
      info: item.excerpt,
      link: item.link || "",
      club: item.club_name,
      article_by: item.author
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setFormData({ headline: "", info: "", link: "", club: "", article_by: "" });
    setEditingId(null);
  };

  return (
    <div className="min-h-screen bg-[#F0FDFD] font-sans pb-20 selection:bg-[#38D1B4]">
      
      {/* --- NAV --- */}
      <nav className="p-8 flex justify-between items-center bg-white/50 backdrop-blur-md sticky top-0 z-50 border-b border-[#CCFFFF]">
        <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 hover:text-[#008080]">
          <ChevronLeft size={16} /> Back to Dashboard
        </button>
        <div className="flex items-center gap-3">
            <span className="w-2 h-2 bg-[#38D1B4] rounded-full animate-ping"></span>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-900 italic">Global News Terminal</p>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-8 py-12">
        
        {/* --- FORM PANEL --- */}
        <section className="bg-white p-10 rounded-[3.5rem] shadow-2xl shadow-[#008080]/5 border border-white mb-20">
          <header className="mb-10 flex justify-between items-end">
            <div>
              <h1 className="text-5xl font-black text-slate-900 tracking-tighter italic leading-none">
                {editingId ? "Edit" : "Post"} <span className="text-[#008080] not-italic">News</span>.
              </h1>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-[9px] mt-3">Broadcast Intelligence to APSIT Network</p>
            </div>
            {editingId && (
                <button onClick={resetForm} className="text-[10px] font-black text-rose-500 uppercase tracking-widest bg-rose-50 px-4 py-2 rounded-full flex items-center gap-2">
                    <XCircle size={14}/> Cancel Edit
                </button>
            )}
          </header>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-6">
                <InputGroup label="Headline" icon={<Type size={14}/>} name="headline" value={formData.headline} onChange={(val) => setFormData({...formData, headline: val})} required />
                <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4 flex items-center gap-2"><AlignLeft size={14}/> Info</label>
                    <textarea 
                        required rows="5" 
                        value={formData.info} 
                        onChange={(e) => setFormData({...formData, info: e.target.value})}
                        className="w-full bg-[#F8FAFC] border-2 border-slate-50 p-5 rounded-[2rem] focus:border-[#38D1B4] outline-none font-medium text-slate-600 transition-all resize-none"
                    />
                </div>
            </div>

            <div className="space-y-6">
                <InputGroup label="Club Name" icon={<Users size={14}/>} name="club" value={formData.club} onChange={(val) => setFormData({...formData, club: val})} required />
                <InputGroup label="Article By" icon={<User size={14}/>} name="article_by" value={formData.article_by} onChange={(val) => setFormData({...formData, article_by: val})} required />
                <InputGroup label="External Link" icon={<LinkIcon size={14}/>} name="link" value={formData.link} onChange={(val) => setFormData({...formData, link: val})} />
                
                <button 
                  type="submit" 
                  disabled={loading}
                  className={`w-full py-6 rounded-[2rem] font-black uppercase tracking-[0.3em] text-[10px] shadow-xl transition-all flex items-center justify-center gap-3 active:scale-95 ${editingId ? 'bg-amber-400 text-white shadow-amber-400/20' : 'bg-[#008080] text-white shadow-[#008080]/20 hover:bg-[#38D1B4]'}`}
                >
                  {loading ? <RefreshCcw className="animate-spin" size={18}/> : editingId ? <><Edit3 size={18}/> Update Broadcast</> : <><Send size={18}/> Push to Feed</>}
                </button>
            </div>
          </form>
        </section>

        {/* --- MANAGEMENT REGISTRY --- */}
        <section>
          <div className="flex items-center gap-4 mb-10">
            <h2 className="text-xl font-black uppercase italic tracking-tighter text-slate-900">Live Registry</h2>
            <div className="h-[1px] flex-1 bg-slate-200"></div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{allNews.length} Posts</span>
          </div>

          <div className="grid gap-4">
            {allNews.map((news) => (
              <div key={news.id} className="group bg-white p-6 rounded-[2.5rem] border border-slate-100 hover:border-[#38D1B4] transition-all flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-[8px] font-black uppercase bg-[#F0FDFD] text-[#008080] px-3 py-1 rounded-full border border-[#CCFFFF]">{news.club_name}</span>
                    <span className="text-[8px] font-black text-slate-300 uppercase italic">{new Date(news.created_at).toLocaleDateString()}</span>
                  </div>
                  <h4 className="text-lg font-black text-slate-900 leading-tight italic uppercase">{news.title}</h4>
                  <p className="text-[11px] text-slate-400 font-medium line-clamp-1">{news.excerpt}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button onClick={() => startEdit(news)} className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-400 hover:bg-amber-50 hover:text-amber-500 transition-all flex items-center justify-center">
                    <Edit3 size={18} />
                  </button>
                  <button onClick={() => handleDelete(news.id)} className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-400 hover:bg-rose-50 hover:text-rose-500 transition-all flex items-center justify-center">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

// Sub-component for clean inputs
function InputGroup({ label, icon, name, value, onChange, required = false }) {
    return (
        <div className="space-y-2">
            <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4 flex items-center gap-2">{icon} {label}</label>
            <input
                required={required}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={`Enter ${label}...`}
                className="w-full bg-[#F8FAFC] border-2 border-slate-50 p-5 rounded-[2rem] focus:border-[#38D1B4] outline-none font-bold text-slate-800 transition-all shadow-sm"
            />
        </div>
    );
}