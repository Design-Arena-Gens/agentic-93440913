import { DashboardHeader } from './header';
import type { PropsWithChildren } from 'react';

export default function DashboardShell({ children }: PropsWithChildren) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-6 py-10">
      <DashboardHeader />
      {children}
    </div>
  );
}
