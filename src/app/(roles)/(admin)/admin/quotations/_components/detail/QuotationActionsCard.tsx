'use client';

import React from 'react';
import { Ban, CheckCircle, FileText, Send, Trash2, XCircle, GitBranch } from 'lucide-react';
import type { Quotation } from '@/app/types/quotation.types';
import { cn } from '@/lib/utils';
import type { DetailAction } from '../../_hooks/useQuotationDetailLogic';
import { getItemIssues, isExpiredSent } from '../../_lib/quotation.utils';
import { Section } from '@/app/(roles)/(admin)/admin/invoices/_components/FormPrimitives';

export type StatusAction = 'markSent' | 'accept' | 'reject' | 'cancel' | 'revision' | 'delete';

interface Props {
  quotation: Quotation;
  permissions: { canCreate: boolean; canUpdate: boolean; canDelete: boolean };
  hasManualChanges: boolean;
  busy: boolean;
  pending: DetailAction | null;
  onAction: (action: StatusAction) => void;
}

type Tone = 'primary' | 'warning' | 'danger';

const TONE_CLASS: Record<Tone, string> = {
  primary: 'text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 shadow-lg shadow-indigo-500/25',
  warning: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 hover:bg-amber-100 dark:hover:bg-amber-500/20',
  danger: 'text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 hover:bg-red-100 dark:hover:bg-red-500/20',
};

// Which actions a status allows. The backend enforces the same rules; this only hides and explains.
export function QuotationActionsCard({ quotation, permissions, hasManualChanges, busy, pending, onAction }: Props) {
  const status = quotation.status;
  const incomplete = quotation.items.filter((item) => getItemIssues(item).missingPrice || getItemIssues(item).missingGst);
  const expired = isExpiredSent(status, quotation.validUntil);

  const options: {
    action: StatusAction;
    label: string;
    tone: Tone;
    icon: React.ReactNode;
    allowed: boolean;
    reason?: string;
    pendingKey: DetailAction;
  }[] = [];

  if (status === 'DRAFT') {
    options.push({
      action: 'markSent',
      label: 'Mark as sent',
      tone: 'primary',
      icon: <Send size={16} />,
      allowed: permissions.canUpdate,
      pendingKey: 'markSent',
      reason: hasManualChanges
        ? 'Save your changes first. Sending uses the saved items.'
        : quotation.items.length === 0
          ? 'Add at least one item first.'
          : incomplete.length > 0
            ? `${incomplete.length} item${incomplete.length === 1 ? '' : 's'} need a unit price and GST rate (highlighted below).`
            : undefined,
    });
    options.push({
      action: 'cancel',
      label: 'Cancel quotation',
      tone: 'danger',
      icon: <Ban size={16} />,
      allowed: permissions.canUpdate,
      pendingKey: 'cancel',
    });
    options.push({
      action: 'delete',
      label: 'Delete draft',
      tone: 'danger',
      icon: <Trash2 size={16} />,
      allowed: permissions.canDelete,
      pendingKey: 'delete',
    });
  }

  if (status === 'SENT') {
    options.push({
      action: 'accept',
      label: 'Mark accepted',
      tone: 'primary',
      icon: <CheckCircle size={16} />,
      allowed: permissions.canUpdate && !expired,
      pendingKey: 'accept',
      reason: expired ? 'The validity date has passed. Create a revision with a new date instead.' : undefined,
    });
    options.push({
      action: 'reject',
      label: 'Mark rejected',
      tone: 'warning',
      icon: <XCircle size={16} />,
      allowed: permissions.canUpdate,
      pendingKey: 'reject',
    });
    options.push({
      action: 'cancel',
      label: 'Cancel quotation',
      tone: 'danger',
      icon: <Ban size={16} />,
      allowed: permissions.canUpdate,
      pendingKey: 'cancel',
    });
  }

  if (status === 'SENT' || status === 'REJECTED') {
    options.push({
      action: 'revision',
      label: 'Create revision',
      tone: 'primary',
      icon: <GitBranch size={16} />,
      allowed: permissions.canCreate,
      pendingKey: 'revision',
      reason: 'Only the latest version can be revised. The original stays unchanged.',
    });
  }

  const visible = options.filter((option) => option.allowed);
  const closedMessage =
    status === 'ACCEPTED'
      ? 'This quotation was accepted. It cannot be changed.'
      : status === 'CANCELLED'
        ? 'This quotation was cancelled. It cannot be changed.'
        : null;

  return (
    <Section title="Actions" description="Each change asks for confirmation.">
      {closedMessage && (
        <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 flex items-start gap-2">
          <FileText size={16} className="shrink-0 mt-0.5" /> {closedMessage}
        </p>
      )}

      {!closedMessage && visible.length === 0 && (
        <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">
          No actions are available for your role on this quotation.
        </p>
      )}

      <div className="space-y-3">
        {visible.map((option) => {
          // A revision reads the saved source, so its reason is information only and never blocks it
          const blockedByReason = option.action !== 'revision' && Boolean(option.reason);
          const disabled = busy || hasManualChanges || blockedByReason;
          const isPending = pending === option.pendingKey;
          return (
            <div key={`${option.action}-${option.label}`} className="space-y-1.5">
              <button
                type="button"
                onClick={() => onAction(option.action)}
                disabled={disabled}
                className={cn(
                  'w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed',
                  TONE_CLASS[option.tone]
                )}
              >
                {isPending ? <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" /> : option.icon}
                {option.label}
              </button>
              {(option.reason || hasManualChanges) && (
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 px-1">
                  {hasManualChanges && option.action !== 'revision' ? 'Save or discard your changes before this action.' : option.reason}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </Section>
  );
}
