"use client";
import Script from "next/script";
import React from "react";


export default function LoginPage() {
  

  
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f1226] to-[#1a1d33]">
      <div className="wrapper bg-white/5 p-8 rounded-2xl shadow-xl w-[95%] max-w-md backdrop-blur-md">
        <section className="form login">
          <header className="text-center text-2xl font-semibold text-white mb-6">
            Login
          </header>

          <form
            action="#" method="POST" enctype="multipart/form-data" autocomplete="off"
          >
            

            <div className="field input flex flex-col gap-1">
              <label className="text-gray-300 text-sm">Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                
                 required
                className="p-3 rounded-md bg-white/10 border border-white/10 text-white outline-none focus:border-blue-400"
              />
            </div>

            <div className="field input flex flex-col gap-1 relative">
              <label className="text-gray-300 text-sm">Password</label>
              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                
                
                required
                className="p-3 rounded-md bg-white/10 border border-white/10 text-white outline-none focus:border-blue-400"
              />
              
            </div>

            <div className="field button mt-3">
              <input
                type="submit"
                name="submit"
                value="Continue to Chat"
                className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 rounded-md cursor-pointer transition"
              />
            </div>
          </form>

          <div className="link text-center text-gray-400 text-sm mt-6">
            
            <a href="/" className="text-blue-400 hover:underline">
              
            </a>
          </div>
        </section>
      </div>
      <Script src="/login.js" strategy="afterInteractive" />
  
   
    </main>
    
      
   
  );
}


