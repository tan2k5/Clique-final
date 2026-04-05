"use client";
import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/lib/supabaseClient";
import { 
  Search, CheckCircle2, Loader2, ArrowLeft, RefreshCw, XCircle, UserCheck, Clock, AlertCircle
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function AdminAttendance() {
  const [students, setStudents] = useState([]);
  const [alumniRequests, setAlumniRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [eventFilter, setEventFilter] = useState("All Events");
  const router = useRouter();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    
    // 1. Fetch Student Attendance (Your original logic)
    const { data: studentData } = await supabase
      .from("event_registrations")
      .select("*")
      .order("created_at", { ascending: false });

    // 2. Fetch Alumni Invitations (New separate source)
    const { data: alumniData } = await supabase
      .from("event_requests")
      .select("*, profiles(full_name)")
      .order("created_at", { ascending: false });

    setStudents(studentData || []);
    setAlumniRequests(alumniData || []);
    setLoading(false);
  };

  // Filtered lists for the UI
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const name = s.full_name?.toLowerCase() || "";
      const roll = s.roll_no?.toLowerCase() || "";
      const search = searchTerm.toLowerCase();
      const matchesSearch = name.includes(search) || roll.includes(search);
      const matchesEvent = eventFilter === "All Events" || s.event_title === eventFilter;
      return matchesSearch && matchesEvent;
    });
  }, [students, searchTerm, eventFilter]);

  const filteredAlumni = useMemo(() => {
    return alumniRequests.filter((a) => {
      const name = a.profiles?.full_name?.toLowerCase() || "";
      const search = searchTerm.toLowerCase();
      const matchesSearch = name.includes(search);
      const matchesEvent = eventFilter === "All Events" || a.event_name === eventFilter;
      return matchesSearch && matchesEvent;
    });
  }, [alumniRequests, searchTerm, eventFilter]);

  const uniqueEvents = useMemo(() => {
    const events = students.map(s => s.event_title).concat(alumniRequests.map(a => a.event_name));
    return ["All Events", ...new Set(events.filter(Boolean))];
  }, [students, alumniRequests]);

  const handleAttendanceChange = async (registrationId, newStatus) => {
    const originalStudents = [...students];
    setStudents(prev => 
      prev.map(reg => reg.id === registrationId ? { ...reg, attendance_status: newStatus } : reg)
    );

    const { error } = await supabase
      .from("event_registrations")
      .update({ attendance_status: newStatus })
      .eq("id", registrationId);

    if (error) {
      setStudents(originalStudents);
      alert(`Failed to save: ${error.message}`);
    }
  };

  if (loading) return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-900">
      <Loader2 className="animate-spin text-[#38D1B4] mb-4" size={40} />
      <p className="text-slate-500 font-black uppercase text-[10px] tracking-widest text-center">Syncing Dashboard...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900 pb-20">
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
            <select value={eventFilter} onChange={(e) => setEventFilter(e.target.value)} className="w-full md:w-64 bg-slate-800 border-none rounded-2xl py-4 px-6 text-xs font-bold text-[#38D1B4] outline-none">
              {uniqueEvents.map(event => <option key={event} value={event}>{event}</option>)}
            </select>
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input type="text" placeholder="Search..." className="w-full bg-slate-800 border-none rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-white outline-none" onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
            <button onClick={fetchData} className="bg-white/5 hover:bg-white/10 p-4 rounded-2xl text-[#38D1B4] transition-all">
              <RefreshCw size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-8 space-y-12">
        
        {/* --- NEW ALUMNI REQUEST STATUS SECTION --- */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <UserCheck className="text-[#38D1B4]" size={24} />
            <h2 className="text-xl font-black uppercase italic tracking-tight">Alumni Invite <span className="text-slate-400">Tracker</span></h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAlumni.length > 0 ? filteredAlumni.map((req) => (
              <div key={req.id} className="bg-white p-6 rounded-[2rem] border-b-4 border-slate-200 shadow-sm hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-4">
                  <div className="max-w-[70%]">
                    <p className="font-black text-slate-900 uppercase italic leading-tight truncate">{req.profiles?.full_name}</p>
                    <p className="text-[9px] font-black text-[#38D1B4] uppercase tracking-widest truncate">{req.event_name}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase border ${
                    req.status === 'accepted' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                    req.status === 'declined' ? 'bg-rose-50 text-rose-500 border-rose-200' : 'bg-amber-50 text-amber-600 border-amber-200 animate-pulse'
                  }`}>
                    {req.status}
                  </span>
                </div>
                
                <div className="flex items-center gap-2 text-slate-400">
                  {req.status === 'pending' ? <Clock size={12}/> : <CheckCircle2 size={12}/>}
                  <p className="text-[10px] font-bold">
                    {req.status === 'pending' ? "Waiting for Response" : "Response Received"}
                  </p>
                </div>
              </div>
            )) : (
              <div className="col-span-full py-10 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200 text-center">
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">No Alumni Invites to show</p>
              </div>
            )}
          </div>
        </section>

        <hr className="border-slate-100" />

        {/* --- ORIGINAL STUDENT ATTENDANCE TABLE --- */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <AlertCircle className="text-slate-900" size={24} />
            <h2 className="text-xl font-black uppercase italic tracking-tight">Student <span className="text-slate-400">Attendance</span></h2>
          </div>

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
                  {filteredStudents.length > 0 ? filteredStudents.map((reg) => (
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
                        No student records found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}