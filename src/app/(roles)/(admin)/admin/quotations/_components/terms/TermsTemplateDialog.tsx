'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Pencil, X } from 'lucide-react';
import type { Service } from '@/services/admin/services.service';
import type { CreateTermsTemplatePayload, TermsTemplate } from '@/app/types/quotation.types';
import type { ApiErrorInfo } from '@/lib/api/apiError';
import { Field, inputClass } from '@/app/(roles)/(admin)/admin/invoices/_components/FormPrimitives';
import { TERMS_MAX_LENGTH } from '../../_lib/quotation.constants';
import {
  termsContentFormSchema,
  termsCreateFormSchema,
  type TermsContentFormValues,
  type TermsCreateFormValues,
} from '../../_schemas/quotation.schema';
import { ApiErrorAlert } from '../ApiErrorAlert';
import type { TermsDialogState } from '../../_hooks/useTermsTemplatesLogic';

interface Props {
  dialog: TermsDialogState;
  template: TermsTemplate | null;
  loading: boolean;
  error: ApiErrorInfo | null;
  services: Service[];
  templatedServiceIds: Set<number>;
  canUpdate: boolean;
  onClose: () => void;
  onEdit: (templateId: number) => void;
  onSaveCreate: (payload: CreateTermsTemplatePayload) => Promise<boolean>;
  onSaveEdit: (templateId: number, content: string) => Promise<boolean>;
}

export function TermsTemplateDialog(props: Props) {
  const { dialog, loading, onClose } = props;
  const open = dialog !== null;

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : 'unset';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [open]);

  const title =
    dialog?.mode === 'create' ? 'New terms template' : dialog?.mode === 'edit' ? 'Edit terms template' : 'Terms template';

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={loading ? undefined : onClose}
            className="fixed inset-0 z-[100] bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm"
          />
          <div className="fixed inset-0 z-[101] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="terms-dialog-title"
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto bg-white dark:bg-[#151515] rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.1)] border border-gray-100 dark:border-white/10 pointer-events-auto"
            >
              <div className="flex items-start justify-between gap-4 p-6 pb-4">
                <h3 id="terms-dialog-title" className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">
                  {title}
                </h3>
                <button
                  type="button"
                  onClick={onClose}
                  disabled={loading}
                  aria-label="Close"
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 bg-gray-50 hover:bg-gray-100 dark:bg-white/5 dark:hover:bg-white/10 rounded-full transition-colors disabled:opacity-50"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="px-6 pb-6">
                {dialog?.mode === 'create' && <CreateForm {...props} />}
                {dialog && dialog.mode !== 'create' && <ViewOrEdit {...props} mode={dialog.mode} />}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

// Content rules match the backend (5 to 5000 characters)
function ContentCounter({ length }: { length: number }) {
  return (
    <span className={`text-xs font-semibold ${length > TERMS_MAX_LENGTH ? 'text-red-500' : 'text-gray-400'}`}>
      {length}/{TERMS_MAX_LENGTH}
    </span>
  );
}

function CreateForm({ services, templatedServiceIds, error, onSaveCreate, onClose }: Props) {
  const form = useForm<TermsCreateFormValues>({
    resolver: zodResolver(termsCreateFormSchema),
    mode: 'onTouched',
    defaultValues: { serviceId: 0, content: '', isActive: true },
  });
  const { register, handleSubmit, control, formState } = form;
  const content = useWatch({ control, name: 'content' }) ?? '';
  const available = services.filter((service) => !templatedServiceIds.has(service.id));

  // On failure the dialog keeps the typed values and shows the server's message (for example, "already exists")
  const submit = handleSubmit(async (values) => {
    await onSaveCreate({ serviceId: values.serviceId, content: values.content, isActive: values.isActive });
  });

  return (
    <form onSubmit={(event) => void submit(event)} noValidate className="space-y-5">
      {error && <ApiErrorAlert error={error} />}
      {available.length === 0 && (
        <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">Every active service already has a terms template.</p>
      )}
      <Field label="Service" required error={formState.errors.serviceId?.message} hint="Each service has one template">
        <select {...register('serviceId', { valueAsNumber: true })} className={inputClass(!!formState.errors.serviceId)}>
          <option value={0} disabled>
            Select a service
          </option>
          {available.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name}
            </option>
          ))}
        </select>
      </Field>
      <Field
        label="Terms and conditions"
        required
        error={formState.errors.content?.message}
        hint={<span className="flex justify-between"><span>Shown on the quotation. Copied when it is created.</span><ContentCounter length={content.length} /></span>}
      >
        <textarea {...register('content')} rows={10} className={`${inputClass(!!formState.errors.content)} resize-y`} />
      </Field>
      <label className="flex items-center gap-3 text-sm font-bold text-gray-700 dark:text-gray-300">
        <input type="checkbox" {...register('isActive')} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
        Active (used for new quotations)
      </label>
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onClose}
          disabled={formState.isSubmitting}
          className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-300 bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={formState.isSubmitting || available.length === 0}
          className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-[0_4px_14px_rgba(79,70,229,0.3)] transition-all disabled:opacity-50 flex items-center gap-2"
        >
          {formState.isSubmitting && <Loader2 size={16} className="animate-spin" />} Create template
        </button>
      </div>
    </form>
  );
}

function ViewOrEdit({ mode, template, loading, error, canUpdate, onEdit, onClose, onSaveEdit }: Props & { mode: 'view' | 'edit' }) {
  if (loading) return <div className="h-64 rounded-2xl bg-gray-100 dark:bg-white/5 animate-pulse" />;
  if (error) return <ApiErrorAlert error={error} />;
  if (!template) return null;

  if (mode === 'view') {
    return (
      <div className="space-y-5">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-gray-400">Service</p>
          <p className="text-sm font-bold text-gray-900 dark:text-white mt-1">{template.service.name}</p>
        </div>
        <pre className="whitespace-pre-wrap break-words rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 p-5 text-sm text-gray-700 dark:text-gray-300 font-sans leading-relaxed">
          {template.content}
        </pre>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-300 bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
          >
            Close
          </button>
          {canUpdate && (
            <button
              type="button"
              onClick={() => onEdit(template.id)}
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 flex items-center gap-2 transition-colors"
            >
              <Pencil size={16} /> Edit
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <EditForm
      key={template.id}
      template={template}
      error={error}
      onClose={onClose}
      onSave={(content) => onSaveEdit(template.id, content)}
    />
  );
}

function EditForm({
  template,
  error,
  onClose,
  onSave,
}: {
  template: TermsTemplate;
  error: ApiErrorInfo | null;
  onClose: () => void;
  onSave: (content: string) => Promise<boolean>;
}) {
  const form = useForm<TermsContentFormValues>({
    resolver: zodResolver(termsContentFormSchema),
    mode: 'onTouched',
    defaultValues: { content: template.content },
  });
  const { register, handleSubmit, control, formState } = form;
  const content = useWatch({ control, name: 'content' }) ?? '';

  const submit = handleSubmit(async ({ content: nextContent }) => {
    await onSave(nextContent);
  });

  return (
    <form onSubmit={(event) => void submit(event)} noValidate className="space-y-5">
      <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
        Editing changes future quotations only. Existing quotations keep the terms they were created with.
      </p>
      {error && <ApiErrorAlert error={error} />}
      <Field
        label="Terms and conditions"
        required
        error={formState.errors.content?.message}
        hint={<span className="flex justify-between"><span>For {template.service.name}</span><ContentCounter length={content.length} /></span>}
      >
        <textarea {...register('content')} rows={12} className={`${inputClass(!!formState.errors.content)} resize-y`} />
      </Field>
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onClose}
          disabled={formState.isSubmitting}
          className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-300 bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={formState.isSubmitting}
          className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-[0_4px_14px_rgba(79,70,229,0.3)] transition-all disabled:opacity-50 flex items-center gap-2"
        >
          {formState.isSubmitting && <Loader2 size={16} className="animate-spin" />} Save terms
        </button>
      </div>
    </form>
  );
}
