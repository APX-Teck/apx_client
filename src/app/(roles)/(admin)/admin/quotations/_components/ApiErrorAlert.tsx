'use client';

import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import type { ApiErrorInfo } from '@/lib/api/apiError';

interface Props {
  error: ApiErrorInfo;
  // Seconds still to wait after a 429 (from Retry-After)
  retryIn?: number;
  onReload?: () => void;
  onRetry?: () => void;
}

// One alert for every failed request. 409 offers a reload, 429 shows the wait.
export function ApiErrorAlert({ error, retryIn = 0, onReload, onRetry }: Props) {
  const showReload = error.status === 409 && onReload;
  const showRetry = !showReload && onRetry;

  return (
    <div
      role="alert"
      className="flex flex-col sm:flex-row sm:items-start gap-3 rounded-2xl border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 px-5 py-4"
    >
      <AlertTriangle size={20} className="shrink-0 text-red-600 dark:text-red-400 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-extrabold text-red-800 dark:text-red-300">{error.title}</p>
        <p className="text-sm font-medium text-red-700 dark:text-red-400 mt-0.5 break-words">{error.message}</p>
        {error.status === 429 && (
          <p className="text-xs font-bold text-red-700 dark:text-red-400 mt-1">
            {retryIn > 0
              ? `You can try again in ${retryIn} second${retryIn === 1 ? '' : 's'}.`
              : error.retryAfterSeconds
                ? `Wait ${error.retryAfterSeconds} seconds before trying again.`
                : 'Wait a moment before trying again.'}
          </p>
        )}
      </div>
      {showReload && (
        <button
          type="button"
          onClick={onReload}
          className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-red-700 dark:text-red-300 bg-white dark:bg-white/5 border border-red-200 dark:border-red-500/30 hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors"
        >
          <RefreshCw size={16} /> Reload latest
        </button>
      )}
      {showRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-red-700 dark:text-red-300 bg-white dark:bg-white/5 border border-red-200 dark:border-red-500/30 hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors"
        >
          <RefreshCw size={16} /> Try again
        </button>
      )}
    </div>
  );
}
