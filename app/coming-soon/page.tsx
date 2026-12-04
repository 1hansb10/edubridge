'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import AppShell, { Icon } from '@/components/AppShell';

export default function ComingSoonPage() {
  const [profile, setProfile] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const loadData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/'); return; }
      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(profileData);
    };
    loadData();
  }, []);

  if (!profile) return <div className="flex min-h-screen items-center justify-center bg-slate-50">Loading...</div>;

  return (
    <AppShell name={profile.full_name} role={profile.role}>
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="w-20 h-20 bg-violet-100 rounded-full flex items-center justify-center mb-6">
          <Icon name="spark" className="w-10 h-10 text-violet-600" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Coming Soon!</h1>
        <p className="text-slate-500 max-w-md mb-8">
          We are working hard to build this feature. Check back soon for updates!
        </p>
        <button onClick={() => router.push('/dashboard')} className="bg-violet-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-violet-700 transition shadow-sm">
          Back to Dashboard
        </button>
      </div>
    </AppShell>
  );
}