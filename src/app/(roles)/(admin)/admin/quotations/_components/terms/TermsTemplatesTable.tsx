'use client';

import React from 'react';
import { Eye, Loader2, Pencil, Power, PowerOff, ScrollText, Trash2 } from 'lucide-react';
import type { TermsTemplateSummary } from '@/app/types/quotation.types';
import { cn } from '@/lib/utils';
import { formatDate } from '../../_lib/quotation.utils';

interface Props {
  items: TermsTemplateSummary[];
  isLoading: boolean;
  busyId: number | null;
  canUpdate: boolean;
  canDelete: boolean;
  hasFilters: boolean;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onToggle: (item: TermsTemplateSummary) => void;
  onDelete: (item: TermsTemplateSummary) => void;
}

// Terms list. The list does not include the content; View loads it.
export function TermsTemplatesTable({ items, isLoading, busyId, canUpdate, canDelete, hasFilters, onView, onEdit, onToggle, onDelete }: Props) {
  const empty = !isLoading && items.length === 0;

  return (
    <div className="space-y-3">
      <div className="hidden md:block bg-white/80 dark:bg-[#111111]/80 backdrop-blur-xl rounded-[2rem] border border-gray-100/80 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 dark:bg-black/20 border-b border-gray-100/80 dark:border-white/10 text-xs font-extrabold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              <th className="px-6 lg:px-8 py-5">Service</th>
              <th className="px-6 lg:px-8 py-5">Status</th>
              <th className="px-6 lg:px-8 py-5">Last updated</th>
              <th className="px-6 lg:px-8 py-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50/80 dark:divide-white/5">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-indigo-50/60 dark:hover:bg-indigo-500/10 transition-colors">
                <td className="px-6 lg:px-8 py-5">
                  <p className="font-bold text-gray-900 dark:text-white">{item.service.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{item.service.slug}</p>
                </td>
                <td className="px-6 lg:px-8 py-5">
                  <StatusPill active={item.isActive} />
                </td>
                <td className="px-6 lg:px-8 py-5 text-sm font-semibold text-gray-600 dark:text-gray-300">{formatDate(item.updatedAt)}</td>
                <td className="px-6 lg:px-8 py-5">
                  <RowActions item={item} busy={busyId === item.id} canUpdate={canUpdate} canDelete={canDelete} onView={onView} onEdit={onEdit} onToggle={onToggle} onDelete={onDelete} />
                </td>
              </tr>
            ))}
            {isLoading && <SkeletonRows />}
            {empty && (
              <tr>
                <td colSpan={4} className="px-6 py-14">
                  <EmptyState hasFilters={hasFilters} />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="md:hidden space-y-3">
        {items.map((item) => (
          <div key={item.id} className="bg-white/80 dark:bg-[#111111]/80 backdrop-blur-xl rounded-2xl border border-gray-100/80 dark:border-white/10 p-4 shadow-sm space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-bold text-gray-900 dark:text-white text-sm truncate">{item.service.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Updated {formatDate(item.updatedAt)}</p>
              </div>
              <StatusPill active={item.isActive} />
            </div>
            <RowActions item={item} busy={busyId === item.id} canUpdate={canUpdate} canDelete={canDelete} onView={onView} onEdit={onEdit} onToggle={onToggle} onDelete={onDelete} />
          </div>
        ))}
        {isLoading && items.length === 0 && <div className="h-28 rounded-2xl bg-white/80 dark:bg-white/5 animate-pulse" />}
        {empty && <EmptyState hasFilters={hasFilters} />}
      </div>
    </div>
  );
}

function StatusPill({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-extrabold rounded-lg uppercase tracking-wider border shadow-sm',
        active
          ? 'bg-emerald-50/80 text-emerald-700 border-emerald-200/50 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
          : 'bg-gray-100/80 text-gray-600 border-gray-200/60 dark:bg-white/5 dark:text-gray-400 dark:border-white/10'
      )}
    >
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}

interface RowActionsProps {
  item: TermsTemplateSummary;
  busy: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onToggle: (item: TermsTemplateSummary) => void;
  onDelete: (item: TermsTemplateSummary) => void;
}

function RowActions({ item, busy, canUpdate, canDelete, onView, onEdit, onToggle, onDelete }: RowActionsProps) {
  const iconButton =
    'p-2 rounded-xl border border-transparent transition-all disabled:opacity-40 disabled:cursor-not-allowed';
  return (
    <div className="flex items-center justify-end gap-2">
      {busy && <Loader2 size={16} className="animate-spin text-gray-400" aria-label="Working" />}
      <button type="button" onClick={() => onView(item.id)} title="View" aria-label={`View terms for ${item.service.name}`} className={cn(iconButton, 'text-indigo-600 bg-indigo-50 hover:bg-indigo-100 dark:text-indigo-400 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20')}>
        <Eye size={18} />
      </button>
      {canUpdate && (
        <>
          <button type="button" onClick={() => onEdit(item.id)} disabled={busy} title="Edit" aria-label={`Edit terms for ${item.service.name}`} className={cn(iconButton, 'text-gray-700 bg-gray-100 hover:bg-gray-200 dark:text-gray-300 dark:bg-white/5 dark:hover:bg-white/10')}>
            <Pencil size={18} />
          </button>
          <button
            type="button"
            onClick={() => onToggle(item)}
            disabled={busy}
            title={item.isActive ? 'Deactivate' : 'Activate'}
            aria-label={`${item.isActive ? 'Deactivate' : 'Activate'} terms for ${item.service.name}`}
            className={cn(
              iconButton,
              item.isActive
                ? 'text-amber-700 bg-amber-50 hover:bg-amber-100 dark:text-amber-400 dark:bg-amber-500/10 dark:hover:bg-amber-500/20'
                : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20'
            )}
          >
            {item.isActive ? <PowerOff size={18} /> : <Power size={18} />}
          </button>
        </>
      )}
      {canDelete && (
        <button type="button" onClick={() => onDelete(item)} disabled={busy} title="Delete" aria-label={`Delete terms for ${item.service.name}`} className={cn(iconButton, 'text-red-600 bg-red-50 hover:bg-red-100 dark:text-red-400 dark:bg-red-500/10 dark:hover:bg-red-500/20')}>
          <Trash2 size={18} />
        </button>
      )}
    </div>
  );
}

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center text-center gap-3">
      <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
        <ScrollText size={26} />
      </div>
      <p className="text-base font-extrabold text-gray-900 dark:text-white">{hasFilters ? 'No templates match these filters' : 'No terms templates yet'}</p>
      <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
        {hasFilters ? 'Try a different search or status.' : 'Create one per service. Quotations copy the active template when they are created.'}
      </p>
    </div>
  );
}

function SkeletonRows() {
  return (
    <>
      {[0, 1, 2].map((row) => (
        <tr key={row} className="animate-pulse">
          {[0, 1, 2, 3].map((col) => (
            <td key={col} className="px-6 lg:px-8 py-5">
              <div className="h-4 rounded bg-gray-200 dark:bg-white/10 w-3/4" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
