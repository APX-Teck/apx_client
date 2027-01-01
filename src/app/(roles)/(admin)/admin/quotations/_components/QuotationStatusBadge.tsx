import React from 'react';
import { Ban, CheckCircle, Pencil, Send, XCircle } from 'lucide-react';
import type { QuotationStatus } from '@/app/types/quotation.types';
import { STATUS_LABELS } from '../_lib/quotation.constants';

const STATUS_STYLES: Record<QuotationStatus, { className: string; icon: React.ReactNode }> = {
  DRAFT: {
    className:
      'bg-gray-100/80 text-gray-700 border-gray-200/60 dark:bg-white/5 dark:text-gray-300 dark:border-white/10',
    icon: <Pencil size={13} />,
  },
  SENT: {
    className:
      'bg-blue-50/80 text-blue-700 border-blue-200/50 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20',
    icon: <Send size={13} />,
  },
  ACCEPTED: {
    className:
      'bg-emerald-50/80 text-emerald-700 border-emerald-200/50 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
    icon: <CheckCircle size={13} />,
  },
  REJECTED: {
    className:
      'bg-red-50/80 text-red-700 border-red-200/50 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20',
    icon: <XCircle size={13} />,
  },
  CANCELLED: {
    className:
      'bg-zinc-100/80 text-zinc-600 border-zinc-200/60 dark:bg-zinc-500/10 dark:text-zinc-400 dark:border-zinc-500/20',
    icon: <Ban size={13} />,
  },
};

export function QuotationStatusBadge({ status }: { status: QuotationStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-extrabold rounded-lg uppercase tracking-wider border shadow-sm ${style.className}`}
    >
      {style.icon} {STATUS_LABELS[status]}
    </span>
  );
}
