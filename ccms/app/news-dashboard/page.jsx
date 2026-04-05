"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, X, Maximize2, 
  Calendar, User, Share2, 
  ArrowUpRight, Sparkles, Megaphone 
} from "lucide-react";

export default function NewsDashboard() {
  const router = useRouter();
  const [news, setNews] = useState([]);
  const [selectedNews, setSelectedNews] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("news")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error) setNews(data);
      setLoading(false);
    };
    fetchNews();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F0FDFD] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#008080] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0FDFD] text-slate-900 font-sans selection:bg-[#FFEA80] selection:text-[#008080]">
      
      {/* --- CLEAN NAV (NO PROFILE) --- */}
      <nav className="p-8 flex justify-between items-center bg-white/40 backdrop-blur-md sticky top-0 z-40 border-b border-[#CCFFFF]">
        <button 
          onClick={() => router.push("/dashboard")} 
          className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-[#008080] hover:translate-x-[-4px] transition-all"
        >
          <ChevronLeft size={18} /> Exit Terminal
        </button>
        <div className="text-right">
          <p className="text-[10px] font-black uppercase tracking-widest text-[#38D1B4]">APSIT_INTEL_v2</p>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-8 py-20">
        
        {/* --- HEADER --- */}
        <header className="mb-24">
          <div className="flex items-center gap-4 mb-6">
             <div className="p-3 bg-[#FFEA80] rounded-2xl text-[#008080] shadow-sm">
                <Megaphone size={24} />
             </div>
             <span className="text-[11px] font-black uppercase tracking-[0.5em] text-[#008080]">Live Broadcast Feed</span>
          </div>
          <h1 className="text-8xl md:text-9xl font-black uppercase italic tracking-tighter leading-none text-slate-900">
            Global <span className="text-[#008080] not-italic">News</span>.
          </h1>
        </header>

        {/* --- DISTINCT TEAL BOX GRID --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {news.map((item) => (
            <div 
              key={item.id} 
              onClick={() => setSelectedNews(item)}
              className="group relative bg-[#008080] p-10 rounded-[3.5rem] shadow-xl shadow-[#008080]/10 hover:shadow-[#008080]/20 hover:-translate-y-2 transition-all duration-500 cursor-pointer flex flex-col justify-between overflow-hidden border-4 border-transparent hover:border-[#FFEA80]"
            >
              {/* Top Section */}
              <div>
                <div className="flex justify-between items-center mb-10">
                  <span className="text-[9px] font-black uppercase tracking-widest text-[#FFEA80] bg-white/10 px-4 py-1.5 rounded-full">
                    {item.club_name}
                  </span>
                  <Sparkles size={16} className="text-[#FFEA80] opacity-30 group-hover:opacity-100 transition-all" />
                </div>
                
                <h3 className="text-3xl font-black uppercase italic tracking-tight leading-[0.9] mb-6 text-white group-hover:text-[#FFEA80] transition-colors">
                  {item.title}
                </h3>
                
                <p className="text-sm text-white/70 font-medium leading-relaxed mb-8 line-clamp-3">
                  {item.excerpt}
                </p>
              </div>
              
              {/* Bottom Section */}
              <div className="flex items-center justify-between pt-8 border-t border-white/10">
                <div className="flex flex-col">
                   <span className="text-[8px] font-black uppercase text-white/40 tracking-widest">Posted on</span>
                   <span className="text-[10px] font-black uppercase text-[#38D1B4]">
                     {new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                   </span>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-white group-hover:bg-[#FFEA80] group-hover:text-[#008080] transition-all">
                    <Maximize2 size={16} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* --- GLASS MODAL --- */}
      {selectedNews && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-[#008080]/30 backdrop-blur-xl" onClick={() => setSelectedNews(null)}></div>
          
          <div className="relative bg-white w-full max-w-2xl rounded-[4rem] border-8 border-[#008080] shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-10 duration-500">
            <div className="p-10 md:p-14">
              <div className="flex justify-between items-center mb-10">
                <span className="bg-[#008080] text-[#FFEA80] px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em]">
                  {selectedNews.club_name}
                </span>
                <button onClick={() => setSelectedNews(null)} className="w-12 h-12 flex items-center justify-center bg-slate-50 text-slate-400 hover:text-rose-500 rounded-2xl transition-all">
                  <X size={24} />
                </button>
              </div>

              <h2 className="text-5xl md:text-6xl font-black uppercase italic tracking-tighter leading-[0.85] mb-8 text-slate-900">
                {selectedNews.title}
              </h2>

              <div className="flex flex-wrap gap-8 mb-10 pb-10 border-b border-slate-100">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#008080] italic">
                  <Calendar size={14}/> {new Date(selectedNews.created_at).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 italic">
                  <User size={14} className="text-[#38D1B4]"/> AUTHOR: {selectedNews.author}
                </div>
              </div>

              <div className="mb-12">
                <p className="text-slate-600 text-xl leading-relaxed font-medium italic">
                  "{selectedNews.excerpt}"
                </p>
              </div>

              <div className="flex items-center justify-between">
                {selectedNews.link ? (
                  <a href={selectedNews.link} target="_blank" className="flex items-center gap-3 bg-[#008080] text-[#FFEA80] px-10 py-6 rounded-[2rem] font-black text-[10px] uppercase tracking-[0.2em] shadow-lg hover:scale-105 transition-all">
                    Full Article <ArrowUpRight size={18} />
                  </a>
                ) : <div />}
                
                <button className="flex items-center gap-2 text-slate-300 hover:text-[#008080] transition-colors text-[10px] font-black uppercase tracking-widest">
                  <Share2 size={18} /> Share
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <footer className="py-24 text-center">
        <p className="text-[10px] font-black uppercase tracking-[1em] text-[#008080]/30 italic">APSIT Intelligence Network</p>
      </footer>
    </div>
  );
}