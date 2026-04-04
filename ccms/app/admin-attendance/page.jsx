"use client";
import { useEffect, useState, useMemo } from "react"; // Added useMemo
import { supabase } from "@/lib/supabaseClient";
import { 
  Search, CheckCircle2, Loader2, ArrowLeft, RefreshCw, XCircle
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function AdminAttendance() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [eventFilter, setEventFilter] = useState("All Events");
  const router = useRouter();

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("event_registrations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Admin Fetch Error:", error);
      alert("Database access denied.");
    } else {
      setRegistrations(data || []);
    }
    setLoading(false);
  };

  // 1. DYNAMIC DROPDOWN LOGIC: Recalculates every time registrations change
  const uniqueEvents = useMemo(() => {
    const eventsInDb = registrations.map(reg => reg.event_title);
    // Set ensures no duplicates; filter(Boolean) removes any empty/null titles
    return ["All Events", ...new Set(eventsInDb.filter(Boolean))];
  }, [registrations]);

  // 2. FILTERING LOGIC: Combines search and dropdown selection
  const filteredData = useMemo(() => {
    return registrations.filter((reg) => {
      const name = reg.full_name?.toLowerCase() || "";
      const roll = reg.roll_no?.toLowerCase() || "";
      const search = searchTerm.toLowerCase();
      
      const matchesSearch = name.includes(search) || roll.includes(search);
      const matchesEvent = eventFilter === "All Events" || reg.event_title === eventFilter;
      
      return matchesSearch && matchesEvent;
    });
  }, [registrations, searchTerm, eventFilter]);

  const handleAttendanceChange = async (registrationId, newStatus) => {
    const originalRegistrations = [...registrations];
    setRegistrations(prev => 
      prev.map(reg => reg.id === registrationId ? { ...reg, attendance_status: newStatus } : reg)
    );

    const { error } = await supabase
      .from("event_registrations")
      .update({ attendance_status: newStatus })
      .eq("id", registrationId);

    if (error) {
      setRegistrations(originalRegistrations);
      alert(`Failed to save: ${error.message}`);
    }
  };

  if (loading) return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-900">
      <Loader2 className="animate-spin text-[#38D1B4] mb-4" size={40} />
      <p className="text-slate-500 font-black uppercase text-[10px] tracking-widest text-center">Syncing...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900">
      {/* --- HEADER --- */}
      <header className="bg-slate-900 text-white p-8 md:p-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-[#38D1B4] mb-4 transition-colors">
              <ArrowLeft size={14} /> Back
            </button>
            <h1 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter">
              Attendance <span className="text-[#38D1B4]">Control</span>
            </h1>
          </div>

          <div className="flex flex-wrap gap-4 w-full md:w-auto">
            {/* DYNAMIC SELECT */}
            <select 
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="w-full md:w-64 bg-slate-800 border-none rounded-2xl py-4 px-6 text-xs font-bold text-[#38D1B4] outline-none appearance-none cursor-pointer"
            >
              {uniqueEvents.map((event) => (
                <option key={event} value={event}>{event}</option>
              ))}
            </select>

            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input 
                type="text" 
                placeholder="Search..." 
                className="w-full bg-slate-800 border-none rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-white outline-none focus:ring-2 focus:ring-[#38D1B4]"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button onClick={fetchRegistrations} className="bg-white/5 hover:bg-white/10 p-4 rounded-2xl text-[#38D1B4] transition-all">
              <RefreshCw size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* --- STATS --- */}
      <div className="max-w-7xl mx-auto px-8 -mt-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-3xl shadow-xl border border-slate-100">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total Registered</p>
            <p className="text-3xl font-black mt-1">{filteredData.length}</p>
          </div>
          <div className="bg-white p-6 rounded-3xl shadow-xl border border-slate-100">
            <p className="text-[9px] font-black text-[#38D1B4] uppercase tracking-widest">Present (Filtered)</p>
            <p className="text-3xl font-black mt-1 text-slate-900">
              {filteredData.filter(r => r.attendance_status === 'present').length}
            </p>
          </div>
          <div className="bg-slate-900 p-6 rounded-3xl shadow-xl text-white">
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Active Filter</p>
            <p className="text-lg font-bold mt-1 truncate text-[#38D1B4] uppercase italic">{eventFilter}</p>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto p-8">
        <div className="bg-white rounded-[2.5rem] shadow-xl overflow-hidden border border-slate-100">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Student Details</th>
                  <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Event Name</th>
                  <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredData.length > 0 ? filteredData.map((reg) => (
                  <tr key={reg.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-6">
                      <p className="font-black text-slate-900 uppercase italic">{reg.full_name}</p>
                      <p className="text-[10px] text-slate-400 font-bold">{reg.roll_no}</p>
                    </td>
                    <td className="p-6">
                      <span className="bg-[#F0FDFD] text-[#008080] px-3 py-1.5 rounded-lg font-black uppercase text-[9px] tracking-widest border border-[#38D1B4]/20">
                        {reg.event_title}
                      </span>
                    </td>
                    <td className="p-6">
                      <div className="flex justify-center items-center gap-2">
                        <button 
                          onClick={() => handleAttendanceChange(reg.id, 'present')}
                          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                            reg.attendance_status === 'present' ? 'bg-emerald-500 text-white shadow-lg' : 'bg-slate-100 text-slate-400 hover:bg-emerald-50'
                          }`}
                        >
                          <CheckCircle2 size={14} /> Present
                        </button>
                        <button 
                          onClick={() => handleAttendanceChange(reg.id, 'absent')}
                          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                            reg.attendance_status === 'absent' ? 'bg-rose-500 text-white shadow-lg' : 'bg-slate-100 text-slate-400 hover:bg-rose-50'
                          }`}
                        >
                          <XCircle size={14} /> Absent
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="3" className="p-20 text-center text-slate-300 font-black uppercase italic tracking-widest">
                      No records found for this filter
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}