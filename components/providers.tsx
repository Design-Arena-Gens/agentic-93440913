'use client';

import { ThemeProvider } from 'next-themes';
import { SWRConfig } from 'swr';
import { fetcher } from '@/lib/http';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <SWRConfig value={{ fetcher, refreshInterval: 15000, revalidateOnFocus: true }}>
        {children}
      </SWRConfig>
    </ThemeProvider>
  );
}
