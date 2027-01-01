'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FileSignature } from 'lucide-react';
import type { ColumnDef } from '@/components/ui/admin/DataTable';
import type { Pagination, QuotationSummary } from '@/app/types/quotation.types';
import { cn } from '@/lib/utils';
import { formatAmount, formatDate, isExpiredSent } from '../_lib/quotation.utils';
import { QuotationStatusBadge } from './QuotationStatusBadge';
import { Pager } from './Pager';

interface Props {
  items: QuotationSummary[];
  pagination: Pagination | null;
  isLoading: boolean;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

const detailHref = (id: number) => `/admin/quotations/${id}`;

// Server-side pagination: this table does not reuse DataTable's client paging, only its look.
export function QuotationsTable({
  items,
  pagination,
  isLoading,
  hasActiveFilters,
  onClearFilters,
  onPageChange,
  onLimitChange,
}: Props) {
  const router = useRouter();

  const columns: ColumnDef<QuotationSummary>[] = useMemo(
    () => [
      {
        header: 'Quotation',
        cell: (quotation) => (
          <div>
            <Link
              href={detailHref(quotation.id)}
              onClick={(event) => event.stopPropagation()}
              className="font-bold text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              {quotation.quoteNumber}
            </Link>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-0.5">
              {quotation.revisionNumber > 0 ? `Revision ${quotation.revisionNumber} · ` : ''}
              {formatDate(quotation.createdAt)}
            </p>
          </div>
        ),
      },
      {
        header: 'Client',
        cell: (quotation) => (
          <div>
            <p className="font-bold text-gray-900 dark:text-white">{quotation.clientName}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{quotation.clientBusiness ?? '—'}</p>
          </div>
        ),
      },
      {
        header: 'Service',
        cell: (quotation) => <span className="font-semibold text-gray-700 dark:text-gray-300">{quotation.service.name}</span>,
      },
      {
        header: 'Amount',
        cell: (quotation) => <span className="font-bold text-gray-900 dark:text-white">{formatAmount(quotation.totalAmount)}</span>,
      },
      {
        header: 'Valid until',
        cell: (quotation) => {
          const expired = isExpiredSent(quotation.status, quotation.validUntil);
          return (
            <span className={cn('font-semibold', expired ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300')}>
              {formatDate(quotation.validUntil)}
              {expired && <span className="block text-[11px] font-bold">Expired</span>}
            </span>
          );
        },
      },
      {
        header: 'Status',
        cell: (quotation) => <QuotationStatusBadge status={quotation.status} />,
      },
    ],
    []
  );

  const tableEmpty = !isLoading && items.length === 0;

  return (
    <div className="space-y-4">
      <div className="hidden md:block bg-white/80 dark:bg-[#111111]/80 backdrop-blur-xl rounded-[2rem] border border-gray-100/80 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 dark:bg-black/20 border-b border-gray-100/80 dark:border-white/10 text-xs font-extrabold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                {columns.map((column) => (
                  <th key={column.header} className="px-6 lg:px-8 py-5 whitespace-nowrap">
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50/80 dark:divide-white/5">
              {items.map((quotation) => (
                <tr
                  key={quotation.id}
                  onClick={() => router.push(detailHref(quotation.id))}
                  className="cursor-pointer hover:bg-indigo-50/60 dark:hover:bg-indigo-500/10 transition-colors"
                >
                  {columns.map((column) => (
                    <td key={column.header} className="px-6 lg:px-8 py-5 text-[15px] text-gray-700 dark:text-gray-300 whitespace-nowrap">
                      {column.cell?.(quotation)}
                    </td>
                  ))}
                </tr>
              ))}
              {isLoading && <SkeletonRows columns={columns.length} />}
              {tableEmpty && (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-16">
                    <EmptyState hasActiveFilters={hasActiveFilters} onClearFilters={onClearFilters} />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="md:hidden space-y-3">
        {isLoading && items.length === 0 && <CardSkeleton />}
        {items.map((quotation) => (
          <Link
            key={quotation.id}
            href={detailHref(quotation.id)}
            className="block bg-white/80 dark:bg-[#111111]/80 backdrop-blur-xl rounded-2xl border border-gray-100/80 dark:border-white/10 p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-bold text-gray-900 dark:text-white text-sm break-all">{quotation.quoteNumber}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{quotation.service.name}</p>
              </div>
              <QuotationStatusBadge status={quotation.status} />
            </div>
            <div className="mt-3 flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="font-bold text-gray-900 dark:text-white text-sm truncate">{quotation.clientName}</p>
                <p className={cn('text-xs', isExpiredSent(quotation.status, quotation.validUntil) ? 'text-red-600 dark:text-red-400 font-bold' : 'text-gray-500 dark:text-gray-400')}>
                  Valid until {formatDate(quotation.validUntil)}
                </p>
              </div>
              <p className="font-extrabold text-indigo-600 dark:text-indigo-400 shrink-0">{formatAmount(quotation.totalAmount)}</p>
            </div>
          </Link>
        ))}
        {tableEmpty && <EmptyState hasActiveFilters={hasActiveFilters} onClearFilters={onClearFilters} />}
      </div>

      {pagination && pagination.total > 0 && (
        <Pager pagination={pagination} onPageChange={onPageChange} onLimitChange={onLimitChange} />
      )}
    </div>
  );
}

function EmptyState({ hasActiveFilters, onClearFilters }: { hasActiveFilters: boolean; onClearFilters: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 gap-3">
      <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
        <FileSignature size={26} />
      </div>
      <p className="text-base font-extrabold text-gray-900 dark:text-white">
        {hasActiveFilters ? 'No quotations match these filters' : 'No quotations yet'}
      </p>
      <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
        {hasActiveFilters
          ? 'Try a different search or clear the filters.'
          : 'Create a quotation to draft line items with AI, then review and send it.'}
      </p>
      {hasActiveFilters && (
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-1 px-4 py-2 rounded-xl text-sm font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

function SkeletonRows({ columns }: { columns: number }) {
  return (
    <>
      {[0, 1, 2, 3].map((row) => (
        <tr key={row} className="animate-pulse">
          {Array.from({ length: columns }).map((_, col) => (
            <td key={col} className="px-6 lg:px-8 py-5">
              <div className="h-4 rounded bg-gray-200 dark:bg-white/10 w-3/4" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

function CardSkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      {[0, 1, 2].map((row) => (
        <div key={row} className="h-28 rounded-2xl bg-white/80 dark:bg-white/5 border border-gray-100 dark:border-white/10" />
      ))}
    </div>
  );
}
