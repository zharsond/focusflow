import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { FocusFlowProvider } from '@/context/FocusFlowContext';
import { BottomNav } from '@/components/BottomNav';
import { FocusTimerModal } from '@/components/FocusTimerModal';
import { CompletionPopUp } from '@/components/CompletionPopUp';
import { ThemeToggle } from '@/components/ThemeToggle';
import { StreakBadge } from '@/components/StreakBadge';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'FocusFlow — Zharfan Sondjaja',
  description: 'Manajemen tugas harian Anti-Overwhelm & Guilt-Free berbasis Eisenhower Matrix.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'FocusFlow',
  },
};

export const viewport: Viewport = {
  themeColor: '#0f172a',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${inter.className} bg-slate-50 text-slate-900 antialiased transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100`}>
        <FocusFlowProvider>
          <StreakBadge />
          <ThemeToggle />
          <main className="mx-auto min-h-screen max-w-2xl px-4 pb-24 pt-6">
            {children}
          </main>
          <FocusTimerModal />
          <CompletionPopUp />
          <BottomNav />
        </FocusFlowProvider>
      </body>
    </html>
  );
}