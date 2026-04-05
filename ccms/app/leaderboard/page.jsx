"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, Trophy, Medal, 
  User, Zap, Crown, 
  ArrowUpRight, Loader2, Search
} from "lucide-react";

export default function Leaderboard() {
  const router = useRouter();
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      
      // 1. Fetch only confirmed "present" registrations
      // We pull everything from here since your schema already has student details
      const { data: attendanceData, error } = await supabase
        .from("event_registrations")
        .select("user_id, full_name, department, year, moodle_id")
        .eq("attendance_status", "present");

      if (!error && attendanceData) {
        // 2. Aggregate counts and student info using Moodle ID as a unique key
        const studentMap = attendanceData.reduce((acc, curr) => {
          const id = curr.moodle_id || curr.user_id; // Fallback to user_id if moodle_id is null
          if (!acc[id]) {
            acc[id] = {
              id: id,
              full_name: curr.full_name,
              department: curr.department,
              year: curr.year,
              eventCount: 0
            };
          }
          acc[id].eventCount += 1;
          return acc;
        }, {});

        // 3. Convert to array and sort by highest attendance
        const leaderData = Object.values(studentMap).sort((a, b) => b.eventCount - a.eventCount);

        setRankings(leaderData);
      }
      setLoading(false);
    };

    fetchLeaderboard();
  }, []);

  if (loading) return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-[#F0F7F7]">
        <Loader2 className="animate-spin text-[#38D1B4]" size={40} />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F0F7F7] text-[#020617] font-sans selection:bg-[#FFEA80]">
      
      {/* --- STEALTH NAV --- */}
      <nav className="p-8 flex justify-between items-center bg-white/40 backdrop-blur-md sticky top-0 z-40 border-b border-[#CCFFFF]">
        <button 
          onClick={() => router.push("/dashboard")} // Updated Route
          className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-[#008080] hover:translate-x-[-4px] transition-all"
        >
          <ChevronLeft size={18} /> Back to Hub
        </button>
        <div className="text-right">
          <p className="text-[10px] font-black uppercase tracking-widest text-[#38D1B4]">Clique_Rankings_2026</p>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-8 py-20">
        
        {/* --- HEADER --- */}
        <header className="mb-20">
          <div className="flex items-center gap-4 mb-6">
             <div className="p-3 bg-[#FFEA80] rounded-2xl text-[#008080] shadow-sm">
                <Trophy size={24} />
             </div>
             <span className="text-[11px] font-black uppercase tracking-[0.5em] text-[#008080]">Elite Community Ranking</span>
          </div>
          <h1 className="text-7xl md:text-8xl font-black uppercase italic tracking-tighter leading-none text-slate-900">
            The <span className="text-[#008080] not-italic">Elite</span> List.
          </h1>
          <p className="mt-6 text-slate-500 font-medium max-w-lg leading-relaxed">
            Recognizing the most active contributors in the Clique ecosystem based on verified event attendance and community engagement.
          </p>
        </header>

        {/* --- TOP 3 PODIUM (Visual) --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          {rankings.slice(0, 3).map((student, index) => (
            <div 
              key={student.id} 
              className={`relative p-10 rounded-[3rem] border-4 flex flex-col items-center text-center transition-all hover:scale-105 ${
                index === 0 ? 'bg-[#008080] border-[#FFEA80] text-white shadow-2xl shadow-[#008080]/30' : 'bg-white border-[#CCFFFF] text-slate-900'
              }`}
            >
              {index === 0 && <Crown className="absolute -top-6 text-[#FFEA80] fill-[#FFEA80]" size={48} />}
              <div className={`w-16 h-16 rounded-2xl mb-6 flex items-center justify-center font-black text-xl ${
                index === 0 ? 'bg-[#FFEA80] text-[#008080]' : 'bg-[#F0F7F7] text-[#008080]'
              }`}>
                {index + 1}
              </div>
              <h3 className="text-2xl font-black uppercase italic tracking-tight mb-2 line-clamp-1">{student.full_name}</h3>
              <p className={`text-[10px] font-bold uppercase tracking-widest mb-6 ${index === 0 ? 'text-[#38D1B4]' : 'text-slate-400'}`}>
                {student.department} • {student.year} Year
              </p>
              <div className="flex items-center gap-2">
                <Zap size={16} className="text-[#FFEA80] fill-[#FFEA80]" />
                <span className="text-3xl font-black">{student.eventCount}</span>
                <span className="text-[10px] font-black uppercase tracking-tighter opacity-60">Events</span>
              </div>
            </div>
          ))}
        </div>

        {/* --- THE FULL LIST --- */}
        <div className="bg-white rounded-[3.5rem] border border-[#CCFFFF] overflow-hidden shadow-sm">
          <div className="p-8 border-b border-[#F0F7F7] bg-[#F0F7F7]/30 flex justify-between items-center">
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Standard Rankings</h4>
            <div className="flex items-center gap-2 text-[10px] font-black uppercase text-[#008080]">
              Filter By Activity <ArrowUpRight size={14} />
            </div>
          </div>
          
          <div className="divide-y divide-[#F0F7F7]">
            {rankings.slice(3).map((student, index) => (
              <div key={student.id} className="group p-8 flex items-center justify-between hover:bg-[#F0FDFD] transition-colors cursor-default">
                <div className="flex items-center gap-8">
                  <span className="text-sm font-black text-slate-300 w-6">#{index + 4}</span>
                  <div>
                    <h5 className="text-lg font-black uppercase italic tracking-tight text-slate-900 group-hover:text-[#008080] transition-colors">
                      {student.full_name}
                    </h5>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                      {student.department} Dept.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-xl font-black text-slate-900 leading-none">{student.eventCount}</p>
                    <p className="text-[8px] font-black uppercase text-slate-400 tracking-tighter mt-1">Verified Entries</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-[#F0F7F7] flex items-center justify-center text-[#008080] opacity-0 group-hover:opacity-100 transition-all">
                    <User size={16} />
                  </div>
                </div>
              </div>
            ))}
            
            {rankings.length === 0 && (
              <div className="p-20 text-center">
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-300 italic">No attendance records found</p>
              </div>
            )}
          </div>
        </div>

      </main>

      <footer className="py-24 text-center">
        <p className="text-[10px] font-black uppercase tracking-[1em] text-[#008080]/30 italic">Ranking Algorithm v1.2 • Clique 2026</p>
      </footer>
    </div>
  );
}
