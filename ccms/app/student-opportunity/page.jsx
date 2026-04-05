"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, Briefcase, ExternalLink, Loader2, Globe, X, 
  User, Calendar, Building2, Clock, ShieldCheck, Copy, 
  CheckCircle2, Search, Filter
} from "lucide-react";

export default function StudentOpportunityFeed() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [allOpportunities, setAllOpportunities] = useState([]);
  const [filteredOps, setFilteredOps] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [copied, setCopied] = useState(false);
  
  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");

  useEffect(() => {
    const fetchOpportunities = async () => {
      const { data, error } = await supabase
        .from("opportunities")
        .select(`*, profiles (full_name, occupation, department, graduation_year)`)
        .order("created_at", { ascending: false });

      if (!error) {
        setAllOpportunities(data);
        setFilteredOps(data);
      }
      setLoading(false);
    };
    fetchOpportunities();
  }, []);

  // Handle Search and Filter Logic
  useEffect(() => {
    let results = allOpportunities.filter(op => 
      op.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      op.company.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filterCategory !== "All") {
      results = results.filter(op => op.category === filterCategory);
    }
    setFilteredOps(results);
  }, [searchTerm, filterCategory, allOpportunities]);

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

  return (
    <div className="min-h-screen bg-[#FFFBF5] p-6 md:p-12 font-sans text-slate-900">
      <div className="max-w-5xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
          <div>
            <button onClick={() => router.back()} className="text-[10px] font-black uppercase flex items-center gap-2 text-slate-400 hover:text-slate-900 mb-4 transition-colors">
              <ArrowLeft size={14}/> Back
            </button>
            <h1 className="text-6xl font-black italic uppercase tracking-tighter leading-none">
              Career <span className="text-[#008080]">Vault</span>
            </h1>
            <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em] mt-4">Verified Alumni Referrals & Openings</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            {/* Search Bar */}
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text"
                placeholder="Search Roles..."
                className="w-full pl-12 pr-4 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-[#008080] transition-all text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {/* Category Filter */}
            <select 
              className="px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-black uppercase text-[10px] tracking-widest outline-none focus:border-[#008080] transition-all"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option value="Job">Jobs</option>
              <option value="Internship">Internships</option>
            </select>
          </div>
        </div>

        {/* Feed Section */}
        <div className="grid grid-cols-1 gap-4">
          {filteredOps.length > 0 ? (
            filteredOps.map((post) => (
              <div 
                key={post.id} 
                onClick={() => setSelectedJob(post)} 
                className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6 hover:shadow-[0_20px_40px_rgba(0,0,0,0.05)] transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-6 w-full">
                  <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-900 shrink-0 border-2 border-slate-100 group-hover:bg-[#008080] group-hover:text-white transition-all shadow-sm">
                    <Briefcase size={28} />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap gap-2 mb-2">
                      <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full border ${post.category === 'Internship' ? 'bg-purple-50 text-purple-600 border-purple-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'}`}>{post.category}</span>
                      <span className="text-[8px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-50 border border-slate-100 text-slate-500">{post.workplace}</span>
                    </div>
                    <h4 className="text-2xl font-black italic uppercase text-slate-900 leading-none mb-1">{post.title}</h4>
                    <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest flex items-center gap-2">
                      <Building2 size={10}/> {post.company} <span className="text-slate-200">|</span> <User size={10}/> Shared by {post.profiles?.full_name}
                    </p>
                  </div>
                </div>

                <div className="bg-slate-900 text-[#FFCB80] px-8 py-4 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] group-hover:bg-[#008080] group-hover:text-white transition-all shadow-lg flex items-center gap-2 w-full md:w-auto justify-center">
                  VIEW & APPLY <ExternalLink size={14}/>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-20 bg-white rounded-[4rem] border-2 border-dashed border-slate-100">
              <p className="font-black uppercase text-slate-300 tracking-[0.5em]">No Opportunities Found</p>
            </div>
          )}
        </div>

        {/* DETAILS MODAL (Exact same as your original, but optimized for student view) */}
        {selectedJob && (
          <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-xl z-50 flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-3xl rounded-[4rem] shadow-2xl border-b-[20px] border-[#008080] overflow-hidden relative flex flex-col max-h-[95vh] animate-in zoom-in-95 duration-500">
              
              <button onClick={() => setSelectedJob(null)} className="absolute top-8 right-8 p-4 bg-slate-100 rounded-full hover:bg-rose-500 hover:text-white transition-all z-20">
                <X size={24} />
              </button>

              <div className="overflow-y-auto p-8 md:p-16">
                <header className="mb-10">
                  <span className="bg-slate-900 text-[#FFCB80] px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">{selectedJob.category}</span>
                  <h2 className="text-5xl md:text-6xl font-black italic uppercase tracking-tighter leading-none text-slate-900 mt-6 mb-2">{selectedJob.title}</h2>
                  <p className="text-2xl font-bold text-[#008080] uppercase">{selectedJob.company}</p>
                </header>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
                  {[
                    { icon: Globe, label: "Workplace", value: selectedJob.workplace, color: "text-blue-500" },
                    { icon: Clock, label: "Type", value: selectedJob.type, color: "text-orange-500" },
                    { icon: Calendar, label: "Posted", value: new Date(selectedJob.created_at).toLocaleDateString(), color: "text-emerald-500" },
                    { icon: ShieldCheck, label: "Referral", value: "Verified", color: "text-[#008080]" }
                  ].map((stat, i) => (
                    <div key={i} className="bg-slate-50 p-4 rounded-3xl border border-slate-100 text-center">
                      <stat.icon className={`mx-auto mb-2 ${stat.color}`} size={18}/>
                      <p className="text-[8px] font-black text-slate-400 uppercase">{stat.label}</p>
                      <p className="font-black text-slate-900 text-[10px] uppercase">{stat.value}</p>
                    </div>
                  ))}
                </div>

                <section className="mb-10">
                  <h3 className="text-xs font-black uppercase tracking-widest text-slate-900 mb-4 flex items-center gap-2">
                    <div className="w-6 h-1 bg-[#008080]"></div> Description
                  </h3>
                  <div className="bg-slate-50/50 p-8 rounded-[2.5rem] border-2 border-dashed border-slate-200 text-slate-600 font-medium leading-relaxed whitespace-pre-wrap">
                    {selectedJob.description}
                  </div>
                </section>

                <footer className="flex flex-col md:flex-row gap-4 pt-4 sticky bottom-0 bg-white pb-4">
                  <a 
                    href={selectedJob.link.startsWith('http') ? selectedJob.link : `https://${selectedJob.link}`} 
                    target="_blank" 
                    className="flex-1 bg-slate-900 text-[#FFCB80] p-6 rounded-[2rem] font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-[#008080] hover:text-white transition-all shadow-2xl text-sm"
                  >
                    Apply Now <ExternalLink size={20}/>
                  </a>
                  <button 
                    onClick={() => copyToClipboard(selectedJob.link)}
                    className="md:w-1/3 bg-slate-50 border-2 border-slate-100 text-slate-900 p-6 rounded-[2rem] font-black uppercase text-[10px] transition-all flex items-center justify-center gap-2"
                  >
                    {copied ? <CheckCircle2 className="text-[#008080]" size={18}/> : <Copy size={18}/>}
                    {copied ? "COPIED" : "LINK"}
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