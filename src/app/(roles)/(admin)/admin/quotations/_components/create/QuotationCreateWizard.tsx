'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, Loader2 } from 'lucide-react';
import { useQuotationCreateLogic } from '../../_hooks/useQuotationCreateLogic';
import { ApiErrorAlert } from '../ApiErrorAlert';
import { ClientDetailsStep } from './ClientDetailsStep';
import { PromptStep } from './PromptStep';

const STEPS = [
  { number: 1, label: 'Client details' },
  { number: 2, label: 'AI prompt' },
] as const;

export function QuotationCreateWizard() {
  const logic = useQuotationCreateLogic();

  return (
    <div className="space-y-6">
      <div className="mt-6 mb-8">
        <Link
          href="/admin/quotations"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 transition-colors mb-3"
        >
          <ArrowLeft size={16} /> Back to quotations
        </Link>
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-indigo-800 to-gray-900 dark:from-white dark:via-indigo-300 dark:to-white">
            New Quotation
          </span>
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-3 font-medium text-base ml-1">
          Enter the client, then describe the work. The draft is saved with totals from the server.
        </p>
      </div>

      <ol className="flex items-center gap-3" aria-label="Progress">
        {STEPS.map((item) => {
          const active = logic.step === item.number;
          const done = logic.step > item.number;
          return (
            <li key={item.number} className="flex items-center gap-3" aria-current={active ? 'step' : undefined}>
              <span
                className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-extrabold ${
                  active
                    ? 'bg-gradient-to-br from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-500/30'
                    : done
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
                      : 'bg-gray-100 text-gray-500 dark:bg-white/5 dark:text-gray-400'
                }`}
              >
                {done ? <Check size={16} strokeWidth={3} /> : item.number}
              </span>
              <span className={`text-sm font-bold ${active ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>
                {item.label}
              </span>
              {item.number === 1 && <span className="hidden sm:block w-12 h-px bg-gray-200 dark:bg-white/10" />}
            </li>
          );
        })}
      </ol>

      {logic.referenceError && <ApiErrorAlert error={logic.referenceError} />}

      {logic.isReferenceLoading ? (
        <div className="h-96 rounded-[2rem] bg-white/80 dark:bg-[#111111]/80 border border-gray-100 dark:border-white/10 animate-pulse" />
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (logic.step === 1) void logic.goToPrompt();
            else void logic.submit();
          }}
          noValidate
          className="space-y-6"
        >
          <div className={logic.step === 1 ? 'block' : 'hidden'}>
            <ClientDetailsStep
              register={logic.form.register}
              errors={logic.form.errors}
              services={logic.services}
              servicesWithTerms={logic.servicesWithTerms}
              leads={logic.leads}
              onLeadChange={logic.applyLead}
            />
            <div className="flex justify-end mt-6">
              <button
                type="button"
                onClick={() => void logic.goToPrompt()}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 shadow-lg shadow-indigo-500/30 transition-all"
              >
                Continue to AI prompt <ArrowRight size={16} />
              </button>
            </div>
          </div>

          {logic.step === 2 && (
            <PromptStep
              register={logic.form.register}
              errors={logic.form.errors}
              prompt={logic.prompt}
              isSubmitting={logic.isSubmitting}
              submitError={logic.submitError}
              cooldownRemaining={logic.cooldownRemaining}
              onBack={logic.goToClient}
            />
          )}

          {logic.isSubmitting && logic.step === 1 && (
            <p className="flex items-center gap-2 text-sm font-bold text-indigo-600 dark:text-indigo-400">
              <Loader2 size={16} className="animate-spin" /> Saving…
            </p>
          )}
        </form>
      )}
    </div>
  );
}
