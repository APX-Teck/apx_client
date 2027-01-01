'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useWatch } from 'react-hook-form';
import { AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react';
import ConfirmModal from '@/components/ui/admin/ConfirmModal';
import { useQuotationDetailLogic } from '../../_hooks/useQuotationDetailLogic';
import { ApiErrorAlert } from '../ApiErrorAlert';
import { QuotationStatusBadge } from '../QuotationStatusBadge';
import { QuotationActionsCard, type StatusAction } from './QuotationActionsCard';
import { QuotationClientCard } from './QuotationClientCard';
import { QuotationItemsCard } from './QuotationItemsCard';
import { QuotationAiChangeCard } from './QuotationAiChangeCard';
import { QuotationTotalsCard } from './QuotationTotalsCard';
import { QuotationInfoCard } from './QuotationInfoCard';
import { SaveChangesBar } from './SaveChangesBar';
import { RevisionDialog } from './RevisionDialog';

interface Props {
  id: number;
}

const CONFIRM_COPY: Record<Exclude<StatusAction, 'revision'>, { title: string; message: string; confirmText: string; type: 'danger' | 'warning' | 'info' }> = {
  markSent: {
    title: 'Mark as sent?',
    message: 'The quotation becomes read-only. Items and totals can no longer be edited; revise it instead.',
    confirmText: 'Mark sent',
    type: 'info',
  },
  accept: {
    title: 'Accept this quotation?',
    message: 'This records the client acceptance. The quotation cannot be changed afterwards.',
    confirmText: 'Accept',
    type: 'info',
  },
  reject: {
    title: 'Reject this quotation?',
    message: 'The client has declined. You can still create a revision from it.',
    confirmText: 'Reject',
    type: 'warning',
  },
  cancel: {
    title: 'Cancel this quotation?',
    message: 'Cancelled quotations cannot be sent or accepted. The number is kept on record.',
    confirmText: 'Cancel quotation',
    type: 'danger',
  },
  delete: {
    title: 'Delete this draft?',
    message: 'The draft is removed from the list. Its quotation number is never reused.',
    confirmText: 'Delete draft',
    type: 'danger',
  },
};

export function QuotationDetailManager({ id }: Props) {
  const logic = useQuotationDetailLogic(id);
  const [confirmAction, setConfirmAction] = useState<Exclude<StatusAction, 'revision'> | null>(null);
  const [revisionOpen, setRevisionOpen] = useState(false);
  // Hooks stay above the early returns below
  const liveItems = useWatch({ control: logic.form.control, name: 'items' });

  if (logic.isLoading && !logic.quotation) return <DetailSkeleton />;

  if (logic.loadError || !logic.quotation) {
    return (
      <div className="max-w-3xl mx-auto mt-10 space-y-4">
        <Link href="/admin/quotations" className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-indigo-600 dark:text-gray-400">
          <ArrowLeft size={16} /> Back to quotations
        </Link>
        {logic.loadError ? (
          <ApiErrorAlert error={logic.loadError} onRetry={() => void logic.reload()} />
        ) : (
          <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-red-700">
            <AlertCircle size={20} /> Quotation not found.
          </div>
        )}
      </div>
    );
  }

  const quotation = logic.quotation;
  const editable = quotation.status === 'DRAFT' && logic.permissions.canUpdate;
  const confirmCopy = confirmAction ? CONFIRM_COPY[confirmAction] : null;

  const runConfirmed = async () => {
    if (!confirmAction) return;
    const run = confirmAction === 'delete' ? logic.actions.remove : logic.actions[confirmAction];
    await run();
    // A failure is shown in the alert at the top of the page
    setConfirmAction(null);
  };

  return (
    <div className={`space-y-6 ${logic.hasManualChanges ? 'pb-36' : 'pb-10'}`}>
      <div className="mt-6">
        <Link
          href="/admin/quotations"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 transition-colors mb-3"
        >
          <ArrowLeft size={16} /> Back to quotations
        </Link>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight break-all">
                {quotation.quoteNumber}
              </h1>
              <QuotationStatusBadge status={quotation.status} />
              {quotation.revisionNumber > 0 && (
                <span className="px-3 py-1.5 rounded-lg text-[11px] font-extrabold uppercase tracking-wider border border-indigo-200/60 text-indigo-700 bg-indigo-50 dark:border-indigo-500/20 dark:text-indigo-300 dark:bg-indigo-500/10">
                  Revision {quotation.revisionNumber}
                </span>
              )}
            </div>
            <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium">
              {quotation.clientName}
              {quotation.clientBusiness ? ` · ${quotation.clientBusiness}` : ''} · {quotation.service.name}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void logic.reload()}
            disabled={logic.isBusy}
            className="self-start lg:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-300 bg-white dark:bg-white/5 border border-gray-200/80 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/10 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={16} /> Reload
          </button>
        </div>
      </div>

      {logic.actionError && (
        <ApiErrorAlert
          error={logic.actionError}
          retryIn={logic.aiRetryIn}
          onReload={logic.actionError.status === 409 ? logic.reloadLatest : undefined}
        />
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <div className="xl:col-span-2 space-y-6">
          <QuotationClientCard quotation={quotation} editable={editable} register={logic.form.register} errors={logic.form.formState.errors} />

          <QuotationItemsCard
            quotation={quotation}
            editable={editable}
            register={logic.form.register}
            errors={logic.form.formState.errors}
            liveItems={liveItems}
            fields={logic.itemsArray}
            onAddItem={logic.addItem}
            hasManualChanges={logic.hasManualChanges}
          />

          {editable && (
            <QuotationAiChangeCard
              form={logic.instructionForm}
              onSubmit={logic.submitInstruction}
              hasManualChanges={logic.hasManualChanges}
              busy={logic.isBusy}
              retryIn={logic.aiRetryIn}
            />
          )}
        </div>

        <div className="space-y-6">
          <QuotationActionsCard
            quotation={quotation}
            permissions={logic.permissions}
            hasManualChanges={logic.hasManualChanges}
            busy={logic.isBusy}
            pending={logic.pending}
            onAction={(action) => (action === 'revision' ? setRevisionOpen(true) : setConfirmAction(action))}
          />
          <QuotationTotalsCard quotation={quotation} unsaved={logic.hasManualChanges} />
          <QuotationInfoCard quotation={quotation} />
        </div>
      </div>

      {logic.hasManualChanges && (
        <SaveChangesBar busy={logic.isBusy} saving={logic.pending === 'save'} onSave={() => void logic.saveChanges()} onDiscard={logic.discardChanges} />
      )}

      {confirmCopy && (
        <ConfirmModal
          isOpen={confirmAction !== null}
          onClose={() => setConfirmAction(null)}
          onConfirm={() => void runConfirmed()}
          title={confirmCopy.title}
          message={confirmCopy.message}
          confirmText={confirmCopy.confirmText}
          type={confirmCopy.type}
          isLoading={logic.isBusy}
        />
      )}

      <RevisionDialog
        isOpen={revisionOpen}
        quotation={quotation}
        busy={logic.isBusy}
        onClose={() => setRevisionOpen(false)}
        onConfirm={async (validUntil) => {
          await logic.actions.createRevision(validUntil);
        }}
      />
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-6 animate-pulse mt-6">
      <div className="h-4 w-40 rounded bg-gray-200 dark:bg-white/10" />
      <div className="h-10 w-72 rounded bg-gray-200 dark:bg-white/10" />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <div className="h-72 rounded-[2rem] bg-white/80 dark:bg-white/5 border border-gray-100 dark:border-white/10" />
          <div className="h-96 rounded-[2rem] bg-white/80 dark:bg-white/5 border border-gray-100 dark:border-white/10" />
        </div>
        <div className="space-y-6">
          <div className="h-48 rounded-[2rem] bg-white/80 dark:bg-white/5 border border-gray-100 dark:border-white/10" />
          <div className="h-64 rounded-[2rem] bg-white/80 dark:bg-white/5 border border-gray-100 dark:border-white/10" />
        </div>
      </div>
    </div>
  );
}
