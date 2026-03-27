"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function Dashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-green-50">
      <h1 className="text-4xl font-bold text-green-600 mb-4">Yaay! You Logged In! 🎉</h1>
      <p className="text-gray-700">Welcome to your APSIT Student Dashboard.</p>
      {user && <p className="mt-2 font-mono bg-white p-2 rounded">Logged in as: {user.email}</p>}
      
      <button 
        onClick={() => { supabase.auth.signOut(); window.location.href="/login"; }}
        className="mt-6 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
      >
        Logout
      </button>
    </div>
  );
}