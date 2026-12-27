'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CheckSquare, Grid2X2, History, SlidersHorizontal } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', label: 'To Do List', icon: CheckSquare },
  { href: '/matrix', label: 'Matriks', icon: Grid2X2 },
  { href: '/history', label: 'History', icon: History },
  { href: '/customize', label: 'Kustomisasi', icon: SlidersHorizontal },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex max-w-2xl items-center justify-around px-2 py-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex min-h-11 min-w-17 flex-col items-center justify-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}