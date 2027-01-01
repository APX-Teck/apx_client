'use client';

import React from 'react';
import type { FormEventHandler } from 'react';
import { useWatch, type UseFormReturn } from 'react-hook-form';
import { AlertTriangle, Loader2, Sparkles } from 'lucide-react';
import { Field, Section, inputClass } from '@/app/(roles)/(admin)/admin/invoices/_components/FormPrimitives';
import { CONTACT_WARNING, INSTRUCTION_MAX_LENGTH } from '../../_lib/quotation.constants';
import { containsContactDetails, type InstructionFormValues } from '../../_schemas/quotation.schema';

interface Props {
  form: UseFormReturn<InstructionFormValues>;
  onSubmit: FormEventHandler<HTMLFormElement>;
  hasManualChanges: boolean;
  busy: boolean;
  retryIn: number;
}

// A separate box from the manual editor. An instruction is sent on its own, never with manual changes.
export function QuotationAiChangeCard({ form, onSubmit, hasManualChanges, busy, retryIn }: Props) {
  const { register, control, formState } = form;
  const instruction = useWatch({ control, name: 'instruction' }) ?? '';
  const contactInText = containsContactDetails(instruction);
  const disabled = hasManualChanges || busy || retryIn > 0 || contactInText;

  return (
    <Section title="Ask AI to change" description="Describe what to change: add, remove or rename items, or adjust descriptions and quantities.">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {hasManualChanges && (
          <div className="flex gap-3 rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-4 py-3">
            <AlertTriangle size={18} className="shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
              You have unsaved manual changes. Save or discard them first. Manual changes and AI instructions are never sent together.
            </p>
          </div>
        )}

        <div className="flex gap-3 rounded-2xl border border-gray-200/80 dark:border-white/10 bg-gray-50/60 dark:bg-white/[0.02] px-4 py-3">
          <p className="text-xs font-semibold text-gray-600 dark:text-gray-400">{CONTACT_WARNING}</p>
        </div>

        <Field
          label="Instruction"
          error={formState.errors.instruction?.message ?? (contactInText ? 'Remove email addresses, phone numbers and GSTINs first' : undefined)}
          hint={`${instruction.length}/${INSTRUCTION_MAX_LENGTH}. Prices and GST rates are not changed by AI; set them manually.`}
        >
          <textarea
            {...register('instruction')}
            rows={4}
            maxLength={INSTRUCTION_MAX_LENGTH}
            readOnly={hasManualChanges}
            placeholder="e.g. Add an SEO audit item and remove the hosting line."
            className={`${inputClass(!!formState.errors.instruction || contactInText)} resize-y min-h-[7rem]`}
          />
        </Field>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400" aria-live="polite">
            {busy ? 'Applying the change with AI. This can take up to 30 seconds.' : 'Your instruction stays here if the request fails.'}
          </p>
          <button
            type="submit"
            disabled={disabled}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 shadow-lg shadow-indigo-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {busy ? (
              <>
                <Loader2 size={18} className="animate-spin" /> Applying…
              </>
            ) : retryIn > 0 ? (
              <>Try again in {retryIn}s</>
            ) : (
              <>
                <Sparkles size={18} /> Apply AI change
              </>
            )}
          </button>
        </div>
      </form>
    </Section>
  );
}
