'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Loader from '@/components/Loader';

export default function AdminStrands() {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [strands, setStrands] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [newStrandName, setNewStrandName] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const router = useRouter();

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/'); return; }

      const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
      const userRole = profile?.role?.toString().toLowerCase() || '';
      
      if (userRole !== 'admin') { router.push('/dashboard'); return; }
      setIsAdmin(true);

      // Fetch data
      const { data: subjectsData } = await supabase.from('subjects').select('id, name, grade_level').order('name');
      setSubjects(subjectsData || []);

      const { data: strandsData } = await supabase
        .from('strands')
        .select('id, name, subjects(name)')
        .order('created_at', { ascending: false });
      setStrands(strandsData || []);

      setLoading(false);
    };
    init();
  }, [router]);

  const handleAddStrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubject || !newStrandName.trim()) {
      setMessage('Please select a subject and enter a strand name.');
      return;
    }

    setSaving(true);
    setMessage('');

    const { error } = await supabase
      .from('strands')
      .insert({ subject_id: selectedSubject, name: newStrandName.trim() });

    if (error) {
      setMessage('Error adding strand: ' + error.message);
    } else {
      setMessage('Strand added successfully!');
      setNewStrandName('');
      // Refresh strands list
      const { data } = await supabase.from('strands').select('id, name, subjects(name)').order('created_at', { ascending: false });
      setStrands(data || []);
    }
    setSaving(false);
  };

  if (loading) return <Loader />;
  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <Link href="/admin" className="text-sm text-violet-600 hover:underline mb-2 inline-block">← Back to Admin Dashboard</Link>
            <h1 className="text-3xl font-bold text-slate-900">Strand Manager</h1>
            <p className="text-slate-500 mt-1">Add and manage topics for your learning areas.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add Strand Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Add New Strand</h2>
              
              <form onSubmit={handleAddStrand} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                  <select 
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none"
                  >
                    <option value="">Select a subject...</option>
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} (Grade {s.grade_level})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Strand Name</label>
                  <input 
                    type="text"
                    value={newStrandName}
                    onChange={(e) => setNewStrandName(e.target.value)}
                    placeholder="e.g. Algebra, Biology..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none"
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={saving}
                  className="w-full bg-violet-600 text-white font-semibold py-2 rounded-lg hover:bg-violet-700 transition disabled:opacity-50"
                >
                  {saving ? 'Adding...' : 'Add Strand'}
                </button>

                {message && (
                  <p className={`text-xs text-center mt-2 ${message.includes('Error') ? 'text-red-500' : 'text-emerald-600'}`}>
                    {message}
                  </p>
                )}
              </form>
            </div>
          </div>

          {/* Existing Strands List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Existing Strands ({strands.length})</h2>
              
              {strands.length === 0 ? (
                <p className="text-slate-500 text-sm text-center py-8">No strands added yet.</p>
              ) : (
                <div className="space-y-2">
                  {strands.map((strand) => (
                    <div key={strand.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition">
                      <div>
                        <span className="font-semibold text-slate-900">{strand.name}</span>
                        <span className="mx-2 text-slate-300">•</span>
                        <span className="text-sm text-slate-500">{strand.subjects?.name || 'Unknown Subject'}</span>
                      </div>
                      <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full">Active</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}