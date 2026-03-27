"use client";

import Link from "next/link";

export default function LandingPage() {
  const portalOptions = [
    { 
      title: "Student Portal", 
      desc: "Register for clubs, track events, and manage your student profile.", 
      link: "/login", 
      icon: "🎓",
      // Using Mint Green (#CCFFFF) and Teal (#008080)
      accent: "bg-[#CCFFFF] text-[#008080]", 
      hoverShadow: "hover:shadow-[#CCFFFF]/40"
    },
    { 
      title: "Admin Portal", 
      desc: "Faculty and Club Head access to manage events and approvals.", 
      link: "/admin-login", 
      icon: "🛡️",
      // Using Jasmine (#FFEA80) and Teal (#008080)
      accent: "bg-[#FFEA80] text-[#008080]",
      hoverShadow: "hover:shadow-[#FFEA80]/40"
    },
    { 
      title: "Alumni Network", 
      desc: "Connect with graduates, find mentors, and explore opportunities.", 
      link: "/alumni-register", 
      icon: "🤝",
      // Using Sunset (#FFCB80) and Teal (#008080)
      accent: "bg-[#FFCB80] text-[#008080]",
      hoverShadow: "hover:shadow-[#FFCB80]/40"
    }
  ];

  return (
    // Background uses the Mint Green (#CCFFFF) as a very subtle wash
    <div className="min-h-screen bg-[#F0FDFD] flex flex-col items-center justify-center p-6 font-sans">
      
      <header className="text-center mb-16">
        <div className="inline-block px-4 py-1.5 mb-4 text-xs font-black tracking-widest text-[#008080] uppercase bg-[#CCFFFF] rounded-full border border-[#38D1B4]/30">
          APSIT Institute // 2026
        </div>
        <h1 className="text-5xl font-black tracking-tight text-slate-900">
         Welcome to CLIQUE <span className="text-[#008080]"></span>
        </h1>
        <p className="text-slate-600 font-bold mt-3 text-lg">Select your Role</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl">
        {portalOptions.map((option, i) => (
          <Link href={option.link} key={i} className="group">
            {/* White cards with colorful accents from your palette */}
            <div className={`h-full bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.05)] transition-all duration-500 group-hover:-translate-y-3 shadow-xl ${option.hoverShadow}`}>
              
              {/* Icon Circle using your specific palette colors */}
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-8 transition-all duration-500 group-hover:rotate-6 shadow-sm ${option.accent}`}>
                {option.icon}
              </div>

              <h2 className="text-2xl font-black mb-4 text-slate-800 tracking-tight italic">
                {option.title}
              </h2>
              
              <p className="text-slate-500 font-medium leading-relaxed mb-10">
                {option.desc}
              </p>

              <div className="mt-auto flex items-center font-black text-sm text-[#008080] group-hover:tracking-widest transition-all uppercase">
                Enter Portal 
                <span className="ml-2 group-hover:translate-x-2 transition-transform">→</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}