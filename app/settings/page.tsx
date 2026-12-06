'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import Loader from '@/components/Loader';

const gradeOptions = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];

export default function SettingsPage() {
  const [profile, setProfile] = useState<any>(null);
  const [selectedGrade, setSelectedGrade] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [availableSubjects, setAvailableSubjects] = useState<any[]>([]);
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
      if (profileData) {
        setSelectedGrade(profileData.grade_level || '');
        setSelectedSubjects(profileData.selected_subjects || []);
      }
      setLoading(false);
    };
    loadData();
  }, []);

  // Fetch subjects when grade changes
  useEffect(() => {
    const fetchSubjects = async () => {
      if (!selectedGrade) return;
      const { data } = await supabase.from('subjects').select('name').eq('grade_level', selectedGrade);
      if (data) {
        const uniqueNames = [...new Set(data.map(item => item.name))];
        setAvailableSubjects(uniqueNames.map(name => ({ name })));
      }
    };
    fetchSubjects();
  }, [selectedGrade]);

  const toggleSubject = (name: string) => {
    setSelectedSubjects(prev => prev.includes(name) ? prev.filter(s => s !== name) : [...prev, name]);
  };

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    setMessage('');
    const { error } = await supabase.from('profiles').update({ 
      grade_level: selectedGrade,
      selected_subjects: selectedSubjects 
    }).eq('id', profile.id);
    
    if (error) { setMessage('Error: ' + error.message); }
    else { setMessage('✅ Settings updated successfully!'); setTimeout(() => router.push('/dashboard'), 1500); }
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
          <p className="text-slate-500 mt-1">Update your grade level and subjects.</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Grade Level</label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {gradeOptions.map((grade) => (
                <button key={grade} onClick={() => { setSelectedGrade(grade); setSelectedSubjects([]); }} 
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition ${selectedGrade === grade ? 'bg-violet-600 text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                  {grade}
                </button>
              ))}
            </div>
          </div>

          {selectedGrade && availableSubjects.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Your Subjects</label>
              <div className="flex flex-wrap gap-2 p-4 bg-violet-50 rounded-xl border border-violet-100">
                {availableSubjects.map(s => (
                  <button key={s.name} type="button" onClick={() => toggleSubject(s.name)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition border ${
                      selectedSubjects.includes(s.name) ? 'bg-violet-600 text-white border-violet-600' : 'bg-white text-slate-600 border-slate-200 hover:border-violet-300'
                    }`}>
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {message && <div className={`p-3 rounded-lg text-sm ${message.includes('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{message}</div>}

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button onClick={handleSave} disabled={saving} className="bg-violet-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-violet-700 transition disabled:opacity-50">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}