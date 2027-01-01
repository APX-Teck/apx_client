'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Pagination } from '@/app/types/quotation.types';
import { PAGE_SIZE_OPTIONS } from '../_lib/quotation.constants';

interface Props {
  pagination: Pagination;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

// Page and page-size controls for server-paginated lists (quotations and terms templates)
export function Pager({ pagination, onPageChange, onLimitChange }: Props) {
  const from = (pagination.page - 1) * pagination.limit + 1;
  const to = Math.min(pagination.page * pagination.limit, pagination.total);

  return (
    <div className="flex flex-col lg:flex-row items-center justify-between gap-4 bg-white/80 dark:bg-[#111111]/80 backdrop-blur-xl rounded-2xl border border-gray-100/80 dark:border-white/10 px-5 py-4">
      <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-gray-700 dark:text-gray-300">
        <span>
          Showing {from}–{to} of {pagination.total}
        </span>
        <label className="flex items-center gap-2">
          <span className="text-gray-500 dark:text-gray-400">Per page</span>
          <select
            value={pagination.limit}
            onChange={(event) => onLimitChange(Number(event.target.value))}
            className="rounded-xl border border-gray-200/80 dark:border-white/10 bg-white dark:bg-[#151515] px-3 py-2 text-sm font-bold text-gray-900 dark:text-white"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(pagination.page - 1)}
          disabled={!pagination.hasPrevPage}
          aria-label="Previous page"
          className="w-10 h-10 flex items-center justify-center rounded-xl border border-gray-200/80 dark:border-white/10 bg-white/80 dark:bg-white/5 text-gray-600 dark:text-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-white/10 transition-colors"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="px-3 text-sm font-bold text-gray-700 dark:text-gray-300">
          Page {pagination.page} of {Math.max(pagination.totalPages, 1)}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(pagination.page + 1)}
          disabled={!pagination.hasNextPage}
          aria-label="Next page"
          className="w-10 h-10 flex items-center justify-center rounded-xl border border-gray-200/80 dark:border-white/10 bg-white/80 dark:bg-white/5 text-gray-600 dark:text-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-white/10 transition-colors"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
