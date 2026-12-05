export default function Loader() {
  return (
    <div className="flex flex-col items-center justify-center w-full py-12 gap-5">
      {/* Pulsing Logo */}
      <div className="relative flex items-center justify-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-900 flex items-center justify-center shadow-xl z-10">
          <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
            <path d="M22 10 12 5 2 10l10 5z" />
            <path d="M6 12v5c3 3 9 3 12 0v-5" />
          </svg>
        </div>
        {/* Ping effect behind the logo */}
        <div className="absolute w-16 h-16 rounded-2xl bg-violet-500 animate-ping opacity-30" />
      </div>
      
      {/* Brand Name and Progress Bar */}
      <div className="flex flex-col items-center gap-3">
        <div className="text-sm font-bold text-slate-900 tracking-wide">
          Edu<span className="text-violet-600">Bridge</span>
        </div>
        <div className="w-40 h-1.5 bg-slate-200 rounded-full overflow-hidden">
          <div className="h-full bg-violet-600 rounded-full animate-[shimmer_1.5s_ease-in-out_infinite]" style={{ width: '40%' }} />
        </div>
      </div>
    </div>
  );
}