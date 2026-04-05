"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, Calendar, MapPin, Bell, CheckCircle2, 
  XCircle, Loader2, Info, Ticket, Clock
} from "lucide-react";

export default function AlumniEventRequests() {
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    const init = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) return router.push("/alumni-login");
      setUser(authUser);
      fetchEventRequests(authUser.id);
    };
    init();
  }, [router]);

  const fetchEventRequests = async (userId) => {
    setLoading(true);
    const { data, error } = await supabase
      .from("event_requests")
      .select("*")
      .eq("alumni_id", userId)
      .order("created_at", { ascending: false });

    if (!error) setRequests(data);
    setLoading(false);
  };

  const handleResponse = async (requestId, newStatus) => {
    setProcessingId(requestId);
    
    // Update the database
    const { error } = await supabase
      .from("event_requests")
      .update({ 
        status: newStatus 
      })
      .eq("id", requestId);

    if (!error) {
      // Update local state to show the change immediately in the UI
      setRequests(prevRequests => 
        prevRequests.map(req => 
          req.id === requestId ? { ...req, status: newStatus } : req
        )
      );
    } else {
      console.error("Update failed:", error.message);
      alert("Error updating request. Make sure you have the correct database permissions (RLS).");
    }
    setProcessingId(null);
  };

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-[#FFFBF5]">
      <Loader2 className="animate-spin text-slate-900 mb-4" size={32} />
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Loading Invitations...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFFBF5] p-6 md:p-12 font-sans text-slate-900">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="mb-12">
          <button onClick={() => router.back()} className="text-[10px] font-black uppercase flex items-center gap-2 text-slate-400 hover:text-slate-900 mb-6 transition-colors">
            <ArrowLeft size={14}/> Back
          </button>
          <div className="flex items-center gap-4">
            <div className="bg-[#008080] p-3 rounded-2xl text-white">
              <Bell size={24} />
            </div>
            <h1 className="text-5xl font-black italic uppercase tracking-tighter leading-none">
              Event <span className="text-[#008080]">Invitations</span>
            </h1>
          </div>
          <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em] mt-4">
            Requests from Administration for Special Events
          </p>
        </div>

        {/* Requests List */}
        <div className="space-y-6">
          {requests.length > 0 ? requests.map((req) => (
            <div key={req.id} className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group overflow-hidden relative">
              
              {/* Status Badge */}
              <div className="absolute top-8 right-8">
                <span className={`text-[9px] font-black uppercase px-4 py-1.5 rounded-full border ${
                  req.status === 'pending' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                  req.status === 'accepted' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                  'bg-rose-50 text-rose-500 border-rose-100'
                }`}>
                  {req.status}
                </span>
              </div>

              <div className="flex flex-col md:flex-row gap-8">
                {/* Event Icon */}
                <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-900 shrink-0 border-2 border-slate-100 group-hover:border-[#FFCB80] transition-colors">
                  <Ticket size={28} />
                </div>

                <div className="flex-1">
                  <h3 className="text-3xl font-black italic uppercase text-slate-900 mb-4">{req.event_name}</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="flex items-center gap-3 text-slate-500 font-bold text-xs uppercase tracking-tight">
                      <Calendar size={16} className="text-[#008080]"/>
                      {new Date(req.event_date).toDateString()}
                    </div>
                    <div className="flex items-center gap-3 text-slate-500 font-bold text-xs uppercase tracking-tight">
                      <MapPin size={16} className="text-[#FFCB80]"/>
                      {req.location || "APSIT Campus"}
                    </div>
                  </div>

                  <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-8">
                    <p className="text-[9px] font-black uppercase text-slate-400 mb-2 flex items-center gap-2">
                      <Info size={12}/> Message from Admin
                    </p>
                    <p className="text-slate-600 text-sm font-medium leading-relaxed italic">
                      "{req.description || "You are cordially invited to attend and share your insights with current students."}"
                    </p>
                  </div>

                  {/* Actions (Only show buttons if pending) */}
                  {req.status === 'pending' ? (
                    <div className="flex gap-4">
                      <button 
                        onClick={() => handleResponse(req.id, 'accepted')}
                        disabled={processingId === req.id}
                        className="flex-1 bg-slate-900 text-[#FFCB80] py-4 rounded-xl font-black uppercase text-xs tracking-widest hover:bg-[#008080] hover:text-white transition-all flex items-center justify-center gap-2"
                      >
                        {processingId === req.id ? <Loader2 className="animate-spin" size={16}/> : <CheckCircle2 size={16}/>}
                        Accept Invite
                      </button>
                      <button 
                        onClick={() => handleResponse(req.id, 'declined')}
                        disabled={processingId === req.id}
                        className="flex-1 bg-white border-2 border-slate-100 text-slate-400 py-4 rounded-xl font-black uppercase text-xs tracking-widest hover:border-rose-500 hover:text-rose-500 transition-all flex items-center justify-center gap-2"
                      >
                        <XCircle size={16}/> Decline
                      </button>
                    </div>
                  ) : (
                    <div className="text-[10px] font-black uppercase text-slate-300 tracking-[0.2em] flex items-center gap-2 mt-4">
                      <Clock size={14}/> Selection finalized. Thank you for your response!
                    </div>
                  )}
                </div>
              </div>
            </div>
          )) : (
            <div className="text-center py-24 bg-white rounded-[4rem] border-4 border-dashed border-slate-50">
              <Ticket className="mx-auto text-slate-100 mb-4" size={64}/>
              <p className="text-slate-300 font-black uppercase text-[11px] tracking-[0.5em]">No new event requests</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}