'use client';

import React from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { useQuotationsLogic } from '../_hooks/useQuotationsLogic';
import { useQuotationPermissions } from '@/hooks/useQuotationPermissions';
import { QuotationTabs } from './QuotationTabs';
import { QuotationFilters } from './QuotationFilters';
import { QuotationsTable } from './QuotationsTable';
import { ApiErrorAlert } from './ApiErrorAlert';

export function QuotationsManager() {
  const logic = useQuotationsLogic();
  const { canCreate } = useQuotationPermissions();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mt-6">
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-indigo-800 to-gray-900 dark:from-white dark:via-indigo-300 dark:to-white">
              Quotations
            </span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-3 font-medium text-base ml-1">
            Draft client quotations with AI, review the items and totals, then send, accept or revise them.
          </p>
        </div>
        {canCreate && (
          <Link
            href="/admin/quotations/new"
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white px-6 py-3.5 rounded-2xl font-bold text-sm transition-all shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5 active:scale-[0.98] shrink-0"
          >
            <Plus size={18} strokeWidth={2.5} /> New Quotation
          </Link>
        )}
      </div>

      <QuotationTabs />

      <QuotationFilters
        filters={logic.filters}
        onChange={logic.updateFilters}
        onClear={logic.clearFilters}
        hasActiveFilters={logic.hasActiveFilters}
        dateRangeError={logic.dateRangeError}
        services={logic.services}
      />

      {logic.error && <ApiErrorAlert error={logic.error} onRetry={logic.retry} />}

      <QuotationsTable
        items={logic.items}
        pagination={logic.pagination}
        isLoading={logic.isLoading}
        hasActiveFilters={logic.hasActiveFilters}
        onClearFilters={logic.clearFilters}
        onPageChange={(page) => logic.updateFilters({ page })}
        onLimitChange={(limit) => logic.updateFilters({ limit, page: 1 })}
      />
    </div>
  );
}
