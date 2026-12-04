'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

// Kenyan Counties List
const counties = [
  "Mombasa", "Kwale", "Kilifi", "Tana River", "Lamu", "Taita-Taveta", "Garissa", "Wajir", "Mandera", "Marsabit",
  "Isiolo", "Meru", "Tharaka-Nithi", "Embu", "Kitui", "Machakos", "Makueni", "Nyandarua", "Nyeri", "Kirinyaga",
  "Murang'a", "Kiambu", "Turkana", "West Pokot", "Samburu", "Trans-Nzoia", "Uasin Gishu", "Elgeyo-Marakwet",
  "Nandi", "Baringo", "Laikipia", "Nakuru", "Narok", "Kajiado", "Kericho", "Bomet", "Kakamega", "Vihiga",
  "Bungoma", "Busia", "Siaya", "Kisumu", "Homa Bay", "Migori", "Kisii", "Nyamira", "Nairobi"
];

// CBE Grades
const grades = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];

export default function SignUpPage() {
  const router = useRouter();
  
  // Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [county, setCounty] = useState('');
  const [gradeLevel, setGradeLevel] = useState('');
  const [preferredSubjects, setPreferredSubjects] = useState<string[]>([]);
  const [availableSubjects, setAvailableSubjects] = useState<any[]>([]);
  
  // UI State
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // FIX 1: Fetch subjects for Grade 10, 11, and 12 (since we renamed Senior Secondary)
    useEffect(() => {
     const fetchSubjects = async () => {
       const { data } = await supabase.from('subjects').select('name').in('grade_level', ['Grade 10', 'Grade 11', 'Grade 12']);
       if (data) {
         // This removes all duplicate names
         const uniqueNames = [...new Set(data.map(item => item.name))];
         // Convert them back to the format the buttons expect
         const uniqueSubjects = uniqueNames.map(name => ({ name }));
         setAvailableSubjects(uniqueSubjects);
       }
     };
     fetchSubjects();
   }, []);

  // Password Strength Logic
  const getStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };
  const strength = getStrength(password);
  const strengthColors = ['bg-slate-200', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-emerald-500'];
  const strengthLabels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];

  const toggleSubject = (name: string) => {
    setPreferredSubjects(prev => 
      prev.includes(name) ? prev.filter(s => s !== name) : [...prev, name]
    );
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // 1. Client-side Validation
    if (password !== confirmPassword) { setError('Passwords do not match.'); setLoading(false); return; }
    if (strength < 2) { setError('Password is too weak. Use at least 8 characters, a number, and a capital letter.'); setLoading(false); return; }
    if (!acceptTerms) { setError('You must accept the Terms of Service.'); setLoading(false); return; }

    try {
      // 2. Create Auth User
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } }
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Signup failed. Please try again.');

        // 3. Update Profile Data (trigger already created the row)
         // 3. Update Profile Data (trigger already created the row)
      const { error: profileError } = await supabase.from('profiles').update({
        full_name: fullName,
        username: username.toLowerCase(),
        school_name: schoolName,
        county: county,
        grade_level: gradeLevel,
        preferred_subjects: preferredSubjects
      }).eq('id', authData.user.id);
      if (profileError) throw profileError;

      // 4. Auto-Login
      const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
      if (loginError) throw loginError;

      setSuccess('Account created successfully! Redirecting...');
      setTimeout(() => router.push('/dashboard'), 1500);

    } catch (err: any) {
      if (err.message?.includes('duplicate')) setError('An account with this email or username already exists.');
      else setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Reusable input class to fix visibility issues
  const inputClass = "w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500";

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Left Side: Branding */}
      <div className="hidden lg:flex w-1/2 bg-white border-r border-slate-200 flex-col justify-between p-12 relative overflow-hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-5 h-5"><path d="M22 10 12 5 2 10l10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>
          </div>
          <div>
            <div className="text-lg font-bold text-slate-900 leading-none">Edu<span className="text-violet-600">Bridge</span></div>
            <div className="text-[10px] tracking-widest text-slate-400 font-semibold mt-1">KENYAN CBE</div>
          </div>
        </div>

        <div className="relative z-10">
          <h1 className="text-4xl font-bold text-slate-900 mb-4 leading-tight">
            Start your <br/>
            <span className="text-violet-600">learning journey</span> <br/>
            today.
          </h1>
          <p className="text-slate-500 text-lg max-w-md">
            Join thousands of Kenyan students mastering the Competency-Based Curriculum with interactive lessons and quizzes.
          </p>
        </div>
        
        <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-violet-100 rounded-full blur-3xl opacity-50"></div>
      </div>

      {/* Right Side: Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 overflow-y-auto">
        <div className="w-full max-w-lg">
          <div className="lg:hidden flex items-center gap-3 mb-8">
             <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-5 h-5"><path d="M22 10 12 5 2 10l10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>
             </div>
             <div className="text-lg font-bold text-slate-900">Edu<span className="text-violet-600">Bridge</span></div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-2">Create your account</h2>
          <p className="text-slate-500 mb-6">Fill in your details to get started.</p>

          <form onSubmit={handleSignUp} className="space-y-4">
            {/* Row 1: Name & Username */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">FULL NAME *</label>
                <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required className={inputClass} placeholder="John Doe" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">USERNAME *</label>
                <input type="text" value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} required className={inputClass} placeholder="johndoe123" />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">EMAIL ADDRESS *</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputClass} placeholder="student@school.com" />
            </div>

            {/* Passwords */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">PASSWORD *</label>
                <div className="relative">
                  <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required className={`${inputClass} pr-10`} placeholder="••••••••" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold">{showPassword ? 'HIDE' : 'SHOW'}</button>
                </div>
                {password && (
                  <div className="mt-2">
                    <div className="flex gap-1 h-1 mb-1">
                      {[1, 2, 3, 4].map(i => <div key={i} className={`flex-1 rounded-full transition-all ${i <= strength ? strengthColors[strength] : 'bg-slate-200'}`} />)}
                    </div>
                    <p className="text-[10px] text-slate-400">{strengthLabels[strength]}</p>
                  </div>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">CONFIRM PASSWORD *</label>
                <div className="relative">
                  <input type={showConfirm ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className={`${inputClass} pr-10`} placeholder="••••••••" />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold">{showConfirm ? 'HIDE' : 'SHOW'}</button>
                </div>
              </div>
            </div>

            {/* Student Info */}
            <div className="pt-2 border-t border-slate-100">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Student Profile</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <input type="text" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} className={inputClass} placeholder="School Name (Optional)" />
                <select value={county} onChange={(e) => setCounty(e.target.value)} className={inputClass}>
                  <option value="">Select County (Optional)</option>
                  {counties.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                
                {/* Made Grade Required */}
                <select value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value)} required className={inputClass}>
                  <option value="">Select Grade *</option>
                  {grades.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              
              {/* FIX 2 & 3: Only show subjects if they select Senior School, and renamed label */}
              {['Grade 10', 'Grade 11', 'Grade 12'].includes(gradeLevel) && (
                <div className="mt-4 p-4 bg-violet-50 rounded-xl border border-violet-100">
                  <p className="text-xs font-bold text-violet-700 mb-2">Subject selection:</p>
                  <div className="flex flex-wrap gap-2">
                    {availableSubjects.map(s => (
                      <button key={s.name} type="button" onClick={() => toggleSubject(s.name)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition border ${
                          preferredSubjects.includes(s.name) ? 'bg-violet-600 text-white border-violet-600' : 'bg-white text-slate-600 border-slate-200 hover:border-violet-300'
                        }`}>
                        {s.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Terms */}
            <div className="flex items-start gap-2 pt-2">
              <input type="checkbox" id="terms" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)} className="mt-1 w-4 h-4 text-violet-600 rounded border-slate-300 focus:ring-violet-500" />
              <label htmlFor="terms" className="text-xs text-slate-500">I agree to the <a href="#" className="text-violet-600 font-semibold hover:underline">Terms of Service</a> and <a href="#" className="text-violet-600 font-semibold hover:underline">Privacy Policy</a>.</label>
            </div>

            {/* Errors & Success */}
            {error && <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600 text-center">{error}</div>}
            {success && <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-sm text-emerald-600 text-center">{success}</div>}

            {/* Submit */}
            <button type="submit" disabled={loading} className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 rounded-xl shadow-sm transition disabled:opacity-50 mt-2">
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>

            <p className="text-center text-sm text-slate-500 mt-4">
              Already have an account? <Link href="/" className="font-semibold text-violet-600 hover:text-violet-700">Log in</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}