"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, Check, X, User, Calendar, 
  Mail, GraduationCap, Loader2, ShieldAlert, Search, ShieldCheck, Briefcase
} from "lucide-react";

export default function AlumniRequests() {
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const initializeAdmin = async () => {
      console.log("Checking Admin Status...");
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        console.log("No user session found. Redirecting to login.");
        router.push("/alumni-login");
        return;
      }

      // Fetch profile to verify role
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      console.log("Auth User ID:", user.id);
      console.log("Database Profile:", profile);
      
      if (error) {
        console.error("Supabase Error:", error.message);
      }

      // Logic check: Must have profile and role must be exactly 'admin'
      if (!profile || profile.role !== "admin") {
        console.log("Access Denied: Role is", profile?.role || "undefined");
        // UNCOMMENT THE LINE BELOW TO ENABLE REDIRECT ONCE DEBUGGED
        // router.push("/dashboard"); 
        setIsVerifying(false); // Temporarily stay on page for debugging
      } else {
        console.log("Admin Verified. Loading requests...");
        setIsVerifying(false);
        fetchRequests();
      }
    };

    initializeAdmin();
  }, [router]);

  const fetchRequests = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (error) console.error("Fetch Error:", error.message);
    else setRequests(data);
    setLoading(false);
  };

  const handleUpdateStatus = async (id, newStatus) => {
    setActionLoading(id);
    const { error } = await supabase
      .from("profiles")
      .update({ status: newStatus })
      .eq("id", id);

    if (!error) {
      setRequests(requests.filter(req => req.id !== id));
    } else {
      alert("Error: " + error.message);
    }
    setActionLoading(null);
  };

  const filteredRequests = requests.filter(req => 
    req.full_name?.toLowerCase().includes(search.toLowerCase()) || 
    req.email?.toLowerCase().includes(search.toLowerCase())
  );

  if (isVerifying) return (
    <div className="h-screen flex flex-col items-center justify-center bg-[#FFFBF5]">
      <Loader2 className="animate-spin text-slate-900 mb-4" size={40} />
      <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 italic">Verifying Admin Permissions...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFFBF5] p-6 md:p-12 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16">
          <div>
            <button onClick={() => router.back()} className="text-[10px] font-black uppercase flex items-center gap-2 text-slate-400 hover:text-slate-900 mb-6 transition-colors">
              <ArrowLeft size={14}/> Back to Dashboard
            </button>
            <h1 className="text-6xl font-black italic uppercase tracking-tighter leading-none">
              Pending <span className="text-[#008080]">Verification</span>
            </h1>
            <div className="flex items-center gap-4 mt-6">
              <div className="bg-[#FFCB80] px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-sm">
                <ShieldCheck size={14}/> Admin Secure Access
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-96 group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#008080] transition-colors" size={20}/>
            <input 
              type="text" 
              placeholder="SEARCH BY NAME OR EMAIL..."
              className="w-full pl-14 pr-6 py-5 bg-white border-2 border-slate-100 rounded-[2rem] font-bold text-xs uppercase tracking-widest outline-none focus:border-[#FFCB80] focus:shadow-2xl transition-all shadow-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Requests Feed */}
        <div className="grid grid-cols-1 gap-8">
          {loading ? (
             <div className="flex flex-col items-center justify-center py-24 gap-4">
                <Loader2 className="animate-spin text-slate-200" size={48}/>
                <p className="text-[10px] font-black uppercase text-slate-300 tracking-widest">Scanning Profiles...</p>
             </div>
          ) : filteredRequests.length > 0 ? filteredRequests.map((req) => (
            <div key={req.id} className="bg-white p-10 rounded-[4rem] border border-slate-100 flex flex-col lg:flex-row justify-between items-center gap-10 hover:shadow-[0_40px_80px_rgba(0,0,0,0.06)] transition-all group relative">
              
              <div className="flex items-center gap-10 w-full">
                <div className="w-24 h-24 bg-slate-900 rounded-[2rem] flex items-center justify-center text-[#FFCB80] shrink-0 rotate-3 group-hover:rotate-0 transition-transform shadow-xl">
                  <User size={40} />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 flex-1">
                  <div>
                    <h4 className="text-3xl font-black italic uppercase text-slate-900 tracking-tight">{req.full_name || "Unknown User"}</h4>
                    <p className="text-slate-400 font-bold text-[11px] uppercase flex items-center gap-2 mt-2 tracking-widest">
                      <Mail size={14}/> {req.email}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-black uppercase text-slate-300 mb-2 tracking-[0.2em]">Academic Profile</p>
                    <p className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                      <GraduationCap size={18} className="text-[#008080]"/> 
                      {req.department || "N/A"} <span className="text-slate-200">|</span> Class of {req.graduation_year || "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-black uppercase text-slate-300 mb-2 tracking-[0.2em]">Current Role</p>
                    <p className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                      <Briefcase size={18} className="text-[#FFCB80]"/> 
                      {req.occupation || "Registered Member"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Approval Actions */}
              <div className="flex gap-4 w-full lg:w-auto shrink-0 z-10">
                <button 
                  onClick={() => handleUpdateStatus(req.id, 'rejected')}
                  disabled={actionLoading === req.id}
                  className="flex-1 lg:flex-none px-8 py-5 bg-rose-50 text-rose-500 rounded-[1.5rem] hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center gap-3 font-black text-xs uppercase tracking-widest shadow-sm"
                >
                  <X size={20}/> Reject
                </button>
                <button 
                  onClick={() => handleUpdateStatus(req.id, 'approved')}
                  disabled={actionLoading === req.id}
                  className="flex-1 lg:flex-none px-10 py-5 bg-slate-900 text-[#FFCB80] rounded-[1.5rem] hover:bg-[#008080] hover:text-white transition-all flex items-center justify-center gap-3 font-black text-xs uppercase tracking-widest shadow-2xl active:scale-95"
                >
                  {actionLoading === req.id ? <Loader2 className="animate-spin" size={20}/> : <Check size={20}/>}
                  Verify Access
                </button>
              </div>
            </div>
          )) : (
            <div className="text-center py-32 bg-white rounded-[5rem] border-4 border-dashed border-slate-100 flex flex-col items-center">
              <ShieldAlert className="text-slate-100 mb-6" size={64}/>
              <p className="text-slate-300 font-black uppercase text-xs tracking-[0.6em]">Queue Clean. No pending requests.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}