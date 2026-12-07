'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Loader from '@/components/Loader';

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [stats, setStats] = useState({ students: 0, lessons: 0, quizzes: 0 });
  const router = useRouter();

  useEffect(() => {
    const checkAdmin = async () => {
      // 1. Check if logged in
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/'); return; }

      // 2. Check if Admin (Case-insensitive check)
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
      
      // Convert role to string and lowercase to be safe (e.g., 'Admin' or 'admin')
      const userRole = profile?.role?.toString().toLowerCase() || '';
      
      if (userRole !== 'admin') {
        // Not an admin! Kick them out.
        router.push('/dashboard'); 
        return;
      }

      setIsAdmin(true);

      // 3. Fetch real stats from the database
      const { count: studentCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
      const { count: lessonCount } = await supabase.from('lessons').select('*', { count: 'exact', head: true });
      const { count: quizCount } = await supabase.from('quizzes').select('*', { count: 'exact', head: true });

      setStats({
        students: studentCount || 0,
        lessons: lessonCount || 0,
        quizzes: quizCount || 0,
      });

      setLoading(false);
    };

    checkAdmin();
  }, [router]);

  if (loading) return <Loader />;
  if (!isAdmin) return null; 

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Super Admin Dashboard</h1>
            <p className="text-slate-500 mt-1">Welcome back, Administrator.</p>
          </div>
          <a href="/dashboard" className="text-sm text-violet-600 hover:underline">Back to Student View</a>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500 mb-2">Total Students</p>
            <p className="text-4xl font-bold text-slate-900">{stats.students}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500 mb-2">Total Lessons</p>
            <p className="text-4xl font-bold text-slate-900">{stats.lessons}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500 mb-2">Total Quizzes</p>
            <p className="text-4xl font-bold text-slate-900">{stats.quizzes}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Quick Actions</h2>
          <div className="flex gap-4">
            <button className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition">
              Add New Strand
            </button>
            <button className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition">
              Manage Students
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}