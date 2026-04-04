"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { 
  User, Calendar, LayoutDashboard, 
  Users, LogOut, Loader2, CheckCircle2 
} from "lucide-react";

export default function StudentDashboard() {
  const [clubs, setClubs] = useState([]);
  const [events, setEvents] = useState([]);
  const [attendedEvents, setAttendedEvents] = useState([]); 
  const [userName, setUserName] = useState("Student");
  const [userDept, setUserDept] = useState("Loading...");
  const [userYear, setUserYear] = useState("");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const getDashboardData = async () => {
      setLoading(true);
      
      // 1. Get Current Authenticated User
      const { data: { user }, error: userError } = await supabase.auth.getUser();

      if (userError || !user) {
        router.push("/login");
        return;
      }

      // 2. Fetch all data in parallel
      // NOTE: We fetch attendance where status is EXACTLY 'present'
      const [clubsRes, profileRes, eventsRes, attendanceRes] = await Promise.all([
        supabase.from("clubs").select("name, purpose, department, id").limit(4),
        supabase.from("profiles").select("full_name, department, year").eq("id", user.id).maybeSingle(),
        supabase.from("events").select("id, title, date, time").order("date", { ascending: true }).limit(3),
        supabase.from("event_registrations")
          .select("*")
          .eq("user_id", user.id)
          .eq("attendance_status", "present") 
      ]);

      // 3. Handle Profile Data
      if (profileRes.data) {
        setUserName(profileRes.data.full_name || "Student");
        setUserDept(profileRes.data.department || "General");
        setUserYear(profileRes.data.year || "1");
      }

      // 4. Handle State Updates
      if (clubsRes.data) setClubs(clubsRes.data);
      if (eventsRes.data) setEvents(eventsRes.data);
      
      // If Admin marked 'present' in the 'attendance_status' column, it shows here
      if (attendanceRes.data) {
        console.log("Found Attended Events:", attendanceRes.data);
        setAttendedEvents(attendanceRes.data);
      }

      setLoading(false);
    };

    getDashboardData();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-white">
        <Loader2 className="animate-spin text-[#38D1B4] mb-4" size={40} />
        <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Loading Portal...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] font-sans text-slate-900">
      {/* --- SIDEBAR --- */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col p-6 shadow-sm">
        <div className="mb-10">
          <h1 className="text-2xl font-black italic uppercase text-slate-900 tracking-tighter">
            APSIT <span className="text-[#38D1B4]">Portal</span>
          </h1>
        </div>

        <nav className="space-y-2 flex-1">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-wider bg-[#38D1B4] text-white shadow-lg shadow-cyan-100">
            <LayoutDashboard size={18}/> Dashboard
          </button>
          <button onClick={() => router.push('/explore-clubs')} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-wider text-slate-400 hover:bg-slate-50 transition-all">
            <Users size={18}/> View Clubs
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-wider text-slate-400 hover:bg-slate-50 transition-all">
            <Calendar size={18}/> Calendar
          </button>
        </nav>

        <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-slate-400 font-bold text-sm uppercase hover:text-red-500 transition-colors border-t border-slate-100 pt-6">
          <LogOut size={18}/> Logout
        </button>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-4xl font-black uppercase tracking-tight text-slate-900">
              Welcome, <span className="text-[#38D1B4]">{userName.split(' ')[0]}</span>
            </h2>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] mt-2">
              {userDept} • Year {userYear}
            </p>
          </div>
          
          <div className="flex items-center gap-4">
              <div className="hidden sm:block text-right">
                <p className="text-xs font-black uppercase">{userName}</p>
                <button onClick={() => router.push('/student-edit-profile')} className="text-[9px] text-[#38D1B4] font-bold uppercase hover:underline">Edit Profile</button>
              </div>
              <button onClick={() => router.push('/student-edit-profile')} className="w-14 h-14 bg-white border-2 border-slate-100 rounded-2xl shadow-sm flex items-center justify-center text-slate-400 hover:border-[#38D1B4] transition-all">
                <User size={28} />
              </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-12"> 
            
            {/* ATTENDED EVENTS SECTION */}
            <section>
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 px-1">Events You Attended</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {attendedEvents.length > 0 ? attendedEvents.map((record) => (
                  <div key={record.id} className="p-6 bg-white border-2 border-emerald-100 rounded-[2rem] shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4">
                       <CheckCircle2 className="text-emerald-500" size={20} />
                    </div>
                    <span className="text-[8px] font-black uppercase text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
                      Verified Attendance
                    </span>
                    <h4 className="text-lg font-black uppercase mt-3 italic tracking-tight">
                      {record.event_title}
                    </h4>
                    <p className="text-slate-400 text-[9px] font-bold uppercase mt-2">
                      Registered as: {record.roll_no}
                    </p>
                  </div>
                )) : (
                  <div className="col-span-2 p-10 bg-white border border-dashed border-slate-200 rounded-[2rem] text-center">
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">No verified attendance records yet.</p>
                  </div>
                )}
              </div>
            </section>

            {/* View Clubs Section */}
            <section>
              <div className="flex justify-between items-end mb-6 px-1">
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Available Clubs</h3>
                <button onClick={() => router.push('/explore-clubs')} className="text-[10px] font-black uppercase text-[#38D1B4] hover:text-slate-900 transition-colors">View All →</button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {clubs.map((club) => (
                  <div key={club.id} onClick={() => router.push(`/explore-clubs?id=${club.id}`)} className="p-6 bg-white border border-slate-100 rounded-[2rem] hover:border-[#38D1B4] transition-all cursor-pointer group shadow-sm">
                    <span className="text-[8px] font-black uppercase text-[#008080] bg-[#F0FDFD] px-2 py-1 rounded-md">{club.department}</span>
                    <h4 className="text-lg font-black uppercase mt-3 group-hover:text-[#38D1B4] transition-colors">{club.name}</h4>
                    <p className="text-slate-500 text-xs mt-2 line-clamp-2 leading-relaxed">{club.purpose}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* SIDEBAR: EVENTS */}
          <div className="space-y-8">
            <section className="bg-slate-900 text-white p-8 rounded-[3rem] shadow-2xl">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#38D1B4] mb-8">Upcoming Events</h3>
              <div className="space-y-8">
                {events.length > 0 ? events.map((event) => (
                  <div key={event.id} className="flex gap-5 group cursor-pointer">
                    <div className="text-center shrink-0">
                      <p className="text-[#38D1B4] text-[10px] font-black uppercase">{new Date(event.date).toLocaleString('default', { month: 'short' })}</p>
                      <p className="text-2xl font-black">{new Date(event.date).getDate()}</p>
                    </div>
                    <div>
                      <p className="font-bold text-sm group-hover:text-[#38D1B4] transition-colors leading-tight">{event.title}</p>
                      <p className="text-slate-500 text-[10px] font-bold uppercase mt-1">{event.time || "TBA"}</p>
                    </div>
                  </div>
                )) : (
                  <p className="text-slate-500 text-xs italic font-medium">No events found.</p>
                )}
              </div>
            </section>

            <div className="p-8 bg-[#38D1B4] rounded-[2.5rem] text-white shadow-xl shadow-cyan-100/50">
               <p className="text-[9px] font-black uppercase tracking-[0.2em] opacity-80">Profile Strength</p>
               <p className="text-3xl font-black mt-1">85%</p>
               <div className="w-full bg-black/10 h-1.5 rounded-full mt-4">
                  <div className="bg-white h-full rounded-full w-[85%]"></div>
               </div>
               <p className="text-[9px] font-bold mt-4 uppercase tracking-tighter">Complete your bio to reach 100%</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}