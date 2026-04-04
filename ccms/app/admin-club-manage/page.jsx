"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function ManageClubs() {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchClubs = async () => {
    const { data, error } = await supabase
      .from("clubs")
      .select("*")
      .order("name", { ascending: true });
    
    if (!error) setClubs(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchClubs();
  }, []);

  if (loading) return <div className="p-20 font-black italic animate-pulse text-[#008080]">LOADING REGISTRY...</div>;

  return (
    <div className="min-h-screen bg-[#F0FDFD] p-8 font-sans">
      <header className="mb-12 flex justify-between items-end">
        <div>
          <h1 className="text-5xl font-black italic text-slate-900 uppercase tracking-tighter">
            Club <span className="text-[#008080]">Registry</span>
          </h1>
          <p className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.4em] mt-2">Active Campus Organizations</p>
        </div>
        <button 
          onClick={() => router.push("/admin-club-new")}
          className="bg-slate-900 text-[#38D1B4] px-6 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-[#008080] transition-all shadow-lg"
        >
          + Add New
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {clubs.map((club) => (
          <div 
            key={club.id}
            className="bg-white p-8 rounded-[2.5rem] border-b-[10px] border-[#FFEA80] shadow-xl hover:-translate-y-2 transition-all group relative overflow-hidden"
          >
            <div className="flex justify-between items-start mb-6">
              <span className="px-3 py-1 bg-[#F0FDFD] text-[#008080] rounded-lg text-[9px] font-black uppercase border border-[#CCFFFF]">
                {club.department}
              </span>
              <button 
                onClick={async () => {
                   if(confirm("Delete this club?")) {
                     await supabase.from("clubs").delete().eq("id", club.id);
                     fetchClubs();
                   }
                }}
                className="text-rose-300 hover:text-rose-600 transition-colors"
              >
                ✕
              </button>
            </div>

            <h3 className="text-2xl font-black italic text-slate-900 uppercase mb-2 leading-none">
              {club.name}
            </h3>
            <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mb-4">
              Lead: {club.handled_by}
            </p>
            
            <p className="text-slate-600 text-sm line-clamp-2 mb-8 font-medium">
              {club.purpose}
            </p>

            

<p className="text-slate-600 text-sm line-clamp-2 mb-8 font-medium">
  {club.purpose}
</p>

{/* PASTE THE UPDATED LINE HERE */}
<button 
  onClick={() => router.push(`/admin-club-view?id=${club.id}`)}
  className="w-full py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:bg-[#008080] group-hover:text-white group-hover:border-[#008080] transition-all"
>
  View Full Overview →
</button>

          </div>
        ))}
      </div>
    </div>
  );
}