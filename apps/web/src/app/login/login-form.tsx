

"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginForm(){
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleLogin(event:React.FormEvent<HTMLFormElement>) {
       event.preventDefault() 

       setLoading(true)
       setError("")

       const supabase = createClient()

       const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
       })

       if (error) {
        console.error("Supabase Login error:", error.message)
        setError(error.message)
        setLoading(false)
        return
       }

       router.replace("/")
       router.refresh()
    }

    return (
        <form onSubmit={handleLogin} className="space-y-5">
            <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium text-zinc-700">Your email</label>
                <input id='email' type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)}
                placeholder="administrator@company.com"
                className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:right-2 focus:ring-emerald-100"/>
            </div>
            <div>
             <div className="mb-2 flex items-center justify-between">
                  <label htmlFor="password" className="text-sm font-medium text-zinc-700">
                     Password
                  </label>
             </div>

             <div className="relative">
                  <input id="password" type={showPassword ? "text" : "password"}
                    autoComplete="current-password" required
                    value={password} onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 pr-20 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"/>

                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                       className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-emerald-700">
                       {showPassword ? "Hide" : "Show"}
                  </button>
             </div>
           </div>

           {error && 
             (
                 <div
                     role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                     {error}
                 </div>
              )
            }

           <button type="submit" disabled={loading}
             className="w-full rounded-xl bg-emerald-700 px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60">
               {loading ? "Signing in..." : "Sign in to your account"}
           </button>
        </form>
    )
}