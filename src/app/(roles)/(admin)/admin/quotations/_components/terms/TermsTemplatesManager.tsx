'use client';

import React, { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import ConfirmModal from '@/components/ui/admin/ConfirmModal';
import { useTermsTemplatesLogic, type TermsActiveFilter } from '../../_hooks/useTermsTemplatesLogic';
import { useQuotationPermissions } from '@/hooks/useQuotationPermissions';
import { Field, inputClass } from '@/app/(roles)/(admin)/admin/invoices/_components/FormPrimitives';
import type { TermsTemplateSummary } from '@/app/types/quotation.types';
import { QuotationTabs } from '../QuotationTabs';
import { ApiErrorAlert } from '../ApiErrorAlert';
import { Pager } from '../Pager';
import { TermsLookupPanel } from './TermsLookupPanel';
import { TermsTemplatesTable } from './TermsTemplatesTable';
import { TermsTemplateDialog } from './TermsTemplateDialog';

type Confirmation = { kind: 'deactivate' | 'delete'; item: TermsTemplateSummary } | null;

export function TermsTemplatesManager() {
  const logic = useTermsTemplatesLogic();
  const { canCreate, canUpdate, canDelete } = useQuotationPermissions();
  const [confirmation, setConfirmation] = useState<Confirmation>(null);
  const hasFilters = logic.search.trim() !== '' || logic.activeFilter !== 'ALL';

  const runConfirmation = async () => {
    if (!confirmation) return;
    const { kind, item } = confirmation;
    setConfirmation(null);
    if (kind === 'deactivate') await logic.setActive(item, false);
    else await logic.remove(item);
  };

  const confirmationCopy =
    confirmation?.kind === 'delete'
      ? {
          title: 'Delete this terms template?',
          message: 'Quotations keep their own copy of the terms. Future quotations for this service will have no template until you create one.',
          confirmText: 'Delete template',
          type: 'danger' as const,
        }
      : {
          title: 'Deactivate this template?',
          message: 'New quotations for this service cannot be created until the template is active again.',
          confirmText: 'Deactivate',
          type: 'warning' as const,
        };

  return (
    <div className="space-y-6">
      <div className="mt-6">
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-indigo-800 to-gray-900 dark:from-white dark:via-indigo-300 dark:to-white">
            Quotations
          </span>
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-3 font-medium text-base ml-1">
          Terms templates are copied into each new quotation. One active template per service.
        </p>
      </div>

      <QuotationTabs />

      <TermsLookupPanel
        services={logic.services}
        serviceId={logic.lookupServiceId}
        onServiceChange={logic.setLookupServiceId}
        lookup={logic.lookup}
      />

      <section className="bg-white/80 dark:bg-[#111111]/80 backdrop-blur-xl rounded-[2rem] border border-gray-100/80 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
            <div className="sm:col-span-2 relative group">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
              <input
                type="search"
                value={logic.search}
                maxLength={100}
                onChange={(event) => logic.setSearch(event.target.value)}
                placeholder="Search by service name"
                aria-label="Search terms templates"
                className={`${inputClass()} pl-11`}
              />
            </div>
            <Field label="Status">
              <select
                value={logic.activeFilter}
                onChange={(event) => logic.setActiveFilter(event.target.value as TermsActiveFilter)}
                className={inputClass()}
              >
                <option value="ALL">All templates</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </Field>
          </div>
          {canCreate && (
            <button
              type="button"
              onClick={logic.openCreate}
              className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white px-6 py-3.5 rounded-2xl font-bold text-sm transition-all shadow-lg shadow-indigo-500/30 hover:-translate-y-0.5 active:scale-[0.98] shrink-0"
            >
              <Plus size={18} strokeWidth={2.5} /> New template
            </button>
          )}
        </div>

        {logic.listError && (
          <div className="mb-5">
            <ApiErrorAlert error={logic.listError} onRetry={logic.retry} />
          </div>
        )}

        <TermsTemplatesTable
          items={logic.items}
          isLoading={logic.isLoading}
          busyId={logic.busyId}
          canUpdate={canUpdate}
          canDelete={canDelete}
          hasFilters={hasFilters}
          onView={logic.openView}
          onEdit={logic.openEdit}
          onToggle={(item) => (item.isActive ? setConfirmation({ kind: 'deactivate', item }) : void logic.setActive(item, true))}
          onDelete={(item) => setConfirmation({ kind: 'delete', item })}
        />

        {logic.pagination && logic.pagination.total > 0 && (
          <div className="mt-5">
            <Pager
              pagination={logic.pagination}
              onPageChange={logic.setPage}
              onLimitChange={logic.setLimit}
            />
          </div>
        )}
      </section>

      <TermsTemplateDialog
        dialog={logic.dialog}
        template={logic.dialogTemplate}
        loading={logic.dialogLoading}
        error={logic.dialogError}
        services={logic.services}
        templatedServiceIds={logic.templatedServiceIds}
        canUpdate={canUpdate}
        onClose={logic.closeDialog}
        onEdit={logic.openEdit}
        onSaveCreate={logic.saveCreate}
        onSaveEdit={logic.saveEdit}
      />

      <ConfirmModal
        isOpen={confirmation !== null}
        onClose={() => setConfirmation(null)}
        onConfirm={() => void runConfirmation()}
        title={confirmationCopy.title}
        message={confirmationCopy.message}
        confirmText={confirmationCopy.confirmText}
        type={confirmationCopy.type}
        isLoading={logic.busyId !== null}
      />
    </div>
  );
}
