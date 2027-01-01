'use client';

import React from 'react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { AlertTriangle, ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import type { ApiErrorInfo } from '@/lib/api/apiError';
import { Field, Section, inputClass } from '@/app/(roles)/(admin)/admin/invoices/_components/FormPrimitives';
import { ApiErrorAlert } from '../ApiErrorAlert';
import { CONTACT_WARNING, PROMPT_MAX_LENGTH } from '../../_lib/quotation.constants';
import { containsContactDetails, type CreateQuotationFormValues } from '../../_schemas/quotation.schema';

interface Props {
  register: UseFormRegister<CreateQuotationFormValues>;
  errors: FieldErrors<CreateQuotationFormValues>;
  prompt: string;
  isSubmitting: boolean;
  submitError: ApiErrorInfo | null;
  cooldownRemaining: number;
  onBack: () => void;
}

// Step 2: what to quote. Only the service scope goes here; client details stay in step 1.
export function PromptStep({ register, errors, prompt, isSubmitting, submitError, cooldownRemaining, onBack }: Props) {
  const contactInPrompt = containsContactDetails(prompt);
  const blocked = isSubmitting || cooldownRemaining > 0;

  return (
    <Section
      title="Describe the work"
      description="Claude drafts line items from this text. Prices and GST rates stay empty unless you state them."
    >
      <div className="space-y-5">
        <div className="flex gap-3 rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-4 py-3">
          <AlertTriangle size={18} className="shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
          <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">{CONTACT_WARNING}</p>
        </div>

        {contactInPrompt && (
          <p role="alert" className="text-sm font-bold text-red-600 dark:text-red-400">
            The prompt contains an email, phone number or GSTIN. Remove it before generating.
          </p>
        )}

        <Field
          label="Prompt"
          required
          error={errors.prompt?.message}
          hint={`Example: "Corporate website with 6 pages, SEO setup and 3 months of support." ${prompt.length}/${PROMPT_MAX_LENGTH}`}
        >
          <textarea
            {...register('prompt')}
            rows={7}
            maxLength={PROMPT_MAX_LENGTH}
            placeholder="Describe the services and deliverables for this client..."
            className={`${inputClass(!!errors.prompt)} resize-y min-h-[10rem]`}
          />
        </Field>

        {submitError && (
          <div className="space-y-2">
            <ApiErrorAlert error={submitError} retryIn={cooldownRemaining} />
            {submitError.status !== 400 && (
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                Nothing was saved. Your prompt and client details are still filled in.
              </p>
            )}
          </div>
        )}

        {isSubmitting && (
          <p className="flex items-center gap-2 text-sm font-bold text-indigo-600 dark:text-indigo-400" aria-live="polite">
            <Loader2 size={16} className="animate-spin" /> Drafting items with AI. This can take up to 30 seconds. Keep this page open.
          </p>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onBack}
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-300 bg-white dark:bg-white/5 border border-gray-200/80 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/10 transition-colors disabled:opacity-50"
          >
            <ArrowLeft size={16} /> Back to client details
          </button>
          <button
            type="submit"
            disabled={blocked || contactInPrompt}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 shadow-lg shadow-indigo-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={18} className="animate-spin" /> Generating…
              </>
            ) : cooldownRemaining > 0 ? (
              <>Try again in {cooldownRemaining}s</>
            ) : (
              <>
                <Sparkles size={18} /> Generate draft with AI
              </>
            )}
          </button>
        </div>
      </div>
    </Section>
  );
}
