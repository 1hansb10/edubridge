'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';

const grades = [
  'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6',
  'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'
];

export default function SettingsPage() {
  const [profile, setProfile] = useState<any>(null);
  const [selectedGrade, setSelectedGrade] = useState('');
  const [message, setMessage] = useState('');
  const router = useRouter();

  useEffect(() => {
    const loadProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/'); return; }
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (data) {
        setProfile(data);
        setSelectedGrade(data.grade_level || 'Grade 8');
      }
    };
    loadProfile();
  }, []);

  const handleSave = async () => {
    if (!profile) return;
    setMessage('Saving...');
    const { error } = await supabase.from('profiles').update({ grade_level: selectedGrade }).eq('id', profile.id);
    
    if (error) {
      setMessage('Error saving.');
    } else {
      setMessage('Grade updated successfully! Refreshing...');
      setTimeout(() => router.refresh(), 1500);
    }
  };

  if (!profile) return <div className="flex min-h-screen items-center justify-center">Loading...</div>;

  return (
    <AppShell name={profile.full_name} role={profile.role}>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <div className="text-[11px] font-bold tracking-widest text-violet-600 mb-1">ACCOUNT SETTINGS</div>
          <h1 className="text-2xl font-bold text-slate-900">Profile Settings</h1>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
          {/* Read Only Info */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
            <input type="text" value={profile.full_name} disabled className="w-full p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-500" />
          </div>
          
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email</label>
            <input type="email" value={profile.email} disabled className="w-full p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-500" />
          </div>

          {/* Editable Grade */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Current Grade Level</label>
            <select 
              value={selectedGrade} 
              onChange={(e) => setSelectedGrade(e.target.value)}
              className="w-full p-3 bg-white rounded-lg border border-slate-300 font-semibold text-slate-900 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 outline-none transition"
            >
              {grades.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
            <p className="text-xs text-slate-400 mt-2">Changing this will update the subjects on your dashboard.</p>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            {message && <span className="text-sm text-violet-600 font-medium">{message}</span>}
            <button 
              onClick={handleSave}
              className="bg-violet-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-violet-700 transition shadow-sm ml-auto"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}