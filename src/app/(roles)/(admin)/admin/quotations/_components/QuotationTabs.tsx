'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const TABS = [
  { label: 'Quotations', href: '/admin/quotations' },
  { label: 'Terms Templates', href: '/admin/quotations/terms' },
];

// Tab bar shared by the list and the terms page. The detail and create pages do not show it.
export function QuotationTabs() {
  const pathname = usePathname();

  return (
    <nav aria-label="Quotation sections" className="inline-flex p-1.5 rounded-2xl bg-white/80 dark:bg-white/5 border border-gray-200/80 dark:border-white/10 shadow-sm">
      {TABS.map((tab) => {
        const active = tab.href === '/admin/quotations' ? pathname === tab.href : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'px-5 py-2.5 rounded-xl text-sm font-bold transition-all',
              active
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-500/30'
                : 'text-gray-600 dark:text-gray-400 hover:text-indigo-700 dark:hover:text-indigo-300'
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
