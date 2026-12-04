'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setMessage('Invalid email or password. Please try again.');
      setLoading(false);
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Left Side: Branding (Hidden on mobile) */}
      <div className="hidden lg:flex w-1/2 bg-white border-r border-slate-200 flex-col justify-between p-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M22 10 12 5 2 10l10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>
          </div>
          <div>
            <div className="text-lg font-bold text-slate-900 leading-none">Edu<span className="text-violet-600">Bridge</span></div>
            <div className="text-[10px] tracking-widest text-slate-400 font-semibold mt-1">KENYAN CBE</div>
          </div>
        </div>

        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-4 leading-tight">
            Mastering the <br/>
            <span className="text-violet-600">Kenyan CBE</span>, <br/>
            one lesson at a time.
          </h1>
          <p className="text-slate-500 text-lg max-w-md">
            Join thousands of students achieving academic excellence with our structured, competency-based learning platform.
          </p>
        </div>

        <div className="text-xs text-slate-400">
          © 2026 EduBridge. All rights reserved.
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
             {/* Mobile Logo */}
             <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M22 10 12 5 2 10l10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>
             </div>
             <div className="text-lg font-bold text-slate-900">Edu<span className="text-violet-600">Bridge</span></div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-2">Welcome back</h2>
          <p className="text-slate-500 mb-8">Please enter your details to sign in.</p>

          <form className="space-y-4" onSubmit={handleLogin}>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition text-slate-900 placeholder:text-slate-400"
                placeholder="student@school.com"
                required 
              />
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-sm font-medium text-slate-700">Password</label>
                <a href="#" className="text-xs font-semibold text-violet-600 hover:text-violet-700">Forgot password?</a>
              </div>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition text-slate-900 placeholder:text-slate-400"
                placeholder="••••••••"
                required 
              />
            </div>

            {message && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600 text-center">
                {message}
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-sm transition disabled:opacity-50 mt-2"
            >
              {loading ? 'Signing in...' : 'Log in'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-8">
            Don't have an account? <a href="/signup" className="font-semibold text-violet-600 hover:text-violet-700">Create one</a>
          </p>
        </div>
      </div>
    </div>
  );
}