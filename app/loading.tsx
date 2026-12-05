import Loader from '@/components/Loader';

export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <Loader />
    </div>
  );
}