'use client';

import React from 'react';
import { Search } from 'lucide-react';
import type { Service } from '@/services/admin/services.service';
import { Field, Section, inputClass } from '@/app/(roles)/(admin)/admin/invoices/_components/FormPrimitives';
import type { LookupState } from '../../_hooks/useTermsTemplatesLogic';
import { ApiErrorAlert } from '../ApiErrorAlert';

interface Props {
  services: Service[];
  serviceId: number;
  onServiceChange: (serviceId: number) => void;
  lookup: LookupState;
}

// Shows the active template a service would use when a quotation is created
export function TermsLookupPanel({ services, serviceId, onServiceChange, lookup }: Props) {
  return (
    <Section title="Look up by service" description="Shows the active terms a new quotation for this service would copy.">
      <div className="space-y-5">
        <Field label="Service">
          <select value={serviceId} onChange={(event) => onServiceChange(Number(event.target.value))} className={inputClass()}>
            <option value={0}>Select a service</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name}
              </option>
            ))}
          </select>
        </Field>

        {lookup.status === 'idle' && (
          <p className="flex items-center gap-2 text-sm font-semibold text-gray-500 dark:text-gray-400">
            <Search size={16} /> Choose a service to see its active terms.
          </p>
        )}
        {lookup.status === 'loading' && <div className="h-24 rounded-2xl bg-gray-100 dark:bg-white/5 animate-pulse" />}
        {lookup.status === 'none' && (
          <div className="rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-5 py-4">
            <p className="text-sm font-extrabold text-amber-800 dark:text-amber-300">No active terms for this service</p>
            <p className="text-sm font-medium text-amber-700 dark:text-amber-400 mt-1">
              Create or activate a template for it. Quotations for this service cannot be created until then.
            </p>
          </div>
        )}
        {lookup.status === 'error' && <ApiErrorAlert error={lookup.error} />}
        {lookup.status === 'found' && (
          <div className="rounded-2xl border border-gray-200/80 dark:border-white/10 bg-gray-50/60 dark:bg-white/[0.02] p-5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-gray-400 mb-3">
              Active terms for {lookup.template.service.name}
            </p>
            <pre className="whitespace-pre-wrap break-words text-sm text-gray-700 dark:text-gray-300 font-sans leading-relaxed">
              {lookup.template.content}
            </pre>
          </div>
        )}
      </div>
    </Section>
  );
}
