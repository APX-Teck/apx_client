'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { GitBranch, Loader2, X } from 'lucide-react';
import type { Quotation } from '@/app/types/quotation.types';
import { Field, inputClass } from '@/app/(roles)/(admin)/admin/invoices/_components/FormPrimitives';
import { defaultRevisionValidUntil, todayIST } from '../../_lib/quotation.utils';
import { revisionFormSchema, type RevisionFormValues } from '../../_schemas/quotation.schema';

interface Props {
  isOpen: boolean;
  quotation: Quotation;
  busy: boolean;
  onClose: () => void;
  onConfirm: (validUntil: string) => Promise<void>;
}

// Asks for the new validity date. The source quotation stays unchanged; the revision is a new DRAFT.
export function RevisionDialog({ isOpen, quotation, busy, onClose, onConfirm }: Props) {
  const { register, handleSubmit, reset, formState } = useForm<RevisionFormValues>({
    resolver: zodResolver(revisionFormSchema),
    mode: 'onTouched',
    defaultValues: { validUntil: defaultRevisionValidUntil(quotation.validUntil) },
  });

  useEffect(() => {
    if (isOpen) reset({ validUntil: defaultRevisionValidUntil(quotation.validUntil) });
  }, [isOpen, quotation.validUntil, reset]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : 'unset';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const submit = handleSubmit(async ({ validUntil }) => {
    await onConfirm(validUntil);
    onClose();
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={busy ? undefined : onClose}
            className="fixed inset-0 z-[100] bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm"
          />
          <div className="fixed inset-0 z-[101] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="revision-dialog-title"
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="w-full max-w-md bg-white dark:bg-[#151515] rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.1)] border border-gray-100 dark:border-white/10 pointer-events-auto overflow-hidden"
            >
              <form onSubmit={(event) => void submit(event)} noValidate>
                <div className="p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-indigo-50 dark:bg-indigo-500/10">
                      <GitBranch className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <button
                      type="button"
                      onClick={onClose}
                      disabled={busy}
                      aria-label="Close"
                      className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 bg-gray-50 hover:bg-gray-100 dark:bg-white/5 dark:hover:bg-white/10 rounded-full transition-colors disabled:opacity-50"
                    >
                      <X size={18} />
                    </button>
                  </div>
                  <div>
                    <h3 id="revision-dialog-title" className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">
                      Create a revision of {quotation.quoteNumber}?
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                      The revision is a new draft with the same items and terms. Set a new validity date; the original is not changed.
                    </p>
                  </div>
                  <Field label="Valid until" required error={formState.errors.validUntil?.message}>
                    <input
                      type="date"
                      min={todayIST()}
                      {...register('validUntil')}
                      className={inputClass(!!formState.errors.validUntil)}
                    />
                  </Field>
                </div>
                <div className="p-5 bg-gray-50/80 dark:bg-[#111111] border-t border-gray-100 dark:border-white/5 flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={busy}
                    className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-300 bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-[0_4px_14px_rgba(79,70,229,0.3)] transition-all disabled:opacity-50 flex items-center gap-2"
                  >
                    {busy && <Loader2 size={16} className="animate-spin" />}
                    Create revision
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
