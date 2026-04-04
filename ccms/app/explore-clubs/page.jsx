"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function ExploreClubs() {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchClubs = async () => {
      const { data } = await supabase.from("clubs").select("*");
      if (data) setClubs(data);
      setLoading(false);
    };
    fetchClubs();
  }, []);

  if (loading) return <div className="p-20 font-black italic text-[#008080] animate-pulse">OPENING DIRECTORY...</div>;

  return (
    <div className="min-h-screen bg-[#F0FDFD] p-10 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="mb-16">
          <h1 className="text-7xl font-black italic uppercase text-slate-900 tracking-tighter">
            APSIT <span className="text-[#008080]">CLUBS</span>
          </h1>
          <p className="text-slate-400 font-bold text-[11px] uppercase tracking-[0.5em] mt-4">Authorized Campus Organizations Registry</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {clubs.map(club => (
            <div key={club.id} className="bg-white p-10 rounded-[3.5rem] border-b-[12px] border-[#FFEA80] shadow-2xl hover:-translate-y-3 transition-all group">
              <span className="text-[9px] font-black text-[#008080] uppercase tracking-widest bg-[#F0FDFD] px-4 py-1 rounded-full border border-[#CCFFFF]">
                {club.department}
              </span>
              <h3 className="text-3xl font-black italic uppercase text-slate-900 mt-4 leading-none group-hover:text-[#008080] transition-colors">
                {club.name}
              </h3>
              <p className="text-slate-400 font-medium text-sm mt-6 mb-10 line-clamp-2 italic">
                "{club.purpose}"
              </p>
              
              <button 
                onClick={() => router.push(`/club-view?id=${club.id}`)}
                className="w-full py-5 bg-slate-900 text-[#38D1B4] rounded-[2rem] font-black uppercase text-[11px] tracking-widest hover:bg-[#008080] hover:text-white transition-all shadow-xl active:scale-95"
              >
                View Profile & Events →
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}