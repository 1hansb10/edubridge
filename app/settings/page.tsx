'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import Loader from '@/components/Loader';

const gradeOptions = [
  'Grade 1', 'Grade 2', 'Grade 3',
  'Grade 4', 'Grade 5', 'Grade 6',
  'Grade 7', 'Grade 8', 'Grade 9',
  'Grade 10', 'Grade 11', 'Grade 12'
];

export default function SettingsPage() {
  const [profile, setProfile] = useState<any>(null);
  const [selectedGrade, setSelectedGrade] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const loadData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/'); return; }
      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(profileData);
      if (profileData?.grade_level) setSelectedGrade(profileData.grade_level);
      setLoading(false);
    };
    loadData();
  }, []);

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    setMessage('');
    const { error } = await supabase.from('profiles').update({ grade_level: selectedGrade }).eq('id', profile.id);
    if (error) { setMessage('Error: ' + error.message); }
    else { setMessage('✅ Grade updated successfully!'); setTimeout(() => router.push('/dashboard'), 1500); }
    setSaving(false);
  };

  if (loading) return <Loader />;
  if (!profile) return null;

  return (
    <AppShell name={profile.full_name} role={profile.role}>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <div className="text-[11px] font-bold tracking-widest text-violet-600 mb-1">ACCOUNT SETTINGS</div>
          <h1 className="text-2xl font-bold text-slate-900">Profile Settings</h1>
          <p className="text-slate-500 mt-1">Update your grade level and preferences.</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Grade Level</h2>
          <p className="text-sm text-slate-500 mb-4">Select your current grade. This will update your dashboard immediately.</p>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-6">
            {gradeOptions.map((grade) => (
              <button key={grade} onClick={() => setSelectedGrade(grade)} className={`px-3 py-2 rounded-lg text-sm font-medium transition ${selectedGrade === grade ? 'bg-violet-600 text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>{grade}</button>
            ))}
          </div>
          {message && <div className={`mb-4 p-3 rounded-lg text-sm ${message.includes('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{message}</div>}
          <button onClick={handleSave} disabled={saving} className="bg-violet-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-violet-700 transition disabled:opacity-50">{saving ? 'Saving...' : 'Save Changes'}</button>
        </div>
      </div>
    </AppShell>
  );
}