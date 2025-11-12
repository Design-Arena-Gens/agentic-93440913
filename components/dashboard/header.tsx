'use client';

import { format } from 'date-fns';
import { useEffect, useState } from 'react';
import { ThemeToggle } from './theme-toggle';

export function DashboardHeader() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="flex w-full items-center justify-between rounded-3xl border border-white/5 bg-slate-900/80 px-6 py-4 backdrop-blur-xl">
      <div>
        <p className="text-xs uppercase tracking-widest text-slate-400">Biometric Command Center</p>
        <h1 className="text-2xl font-semibold text-white">Realtime Attendance & Device Orchestration</h1>
      </div>
      <div className="flex items-center gap-3 text-right">
        <div>
          <p className="text-slate-400 text-xs">{format(now, 'EEE, dd MMM yyyy')}</p>
          <p className="text-lg font-semibold text-slate-100">{format(now, 'hh:mm:ss a')}</p>
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}
