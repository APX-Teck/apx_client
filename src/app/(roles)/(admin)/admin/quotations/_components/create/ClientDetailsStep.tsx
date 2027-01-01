'use client';

import React from 'react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import type { Service } from '@/services/admin/services.service';
import type { Lead } from '@/app/types/lead.types';
import { Field, Section, inputClass } from '@/app/(roles)/(admin)/admin/invoices/_components/FormPrimitives';
import { GST_STATE_OPTIONS } from '../../_lib/quotation.constants';
import { todayIST } from '../../_lib/quotation.utils';
import type { CreateQuotationFormValues } from '../../_schemas/quotation.schema';

interface Props {
  register: UseFormRegister<CreateQuotationFormValues>;
  errors: FieldErrors<CreateQuotationFormValues>;
  services: Service[];
  servicesWithTerms: Set<number>;
  leads: Lead[];
  onLeadChange: (value: string) => void;
}

// Step 1: who the quotation is for. Contact details live here, never in the AI prompt.
export function ClientDetailsStep({ register, errors, services, servicesWithTerms, leads, onLeadChange }: Props) {
  return (
    <Section title="Client details" description="Stored on the quotation. Contact details are kept out of the AI prompt.">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="Service" required error={errors.serviceId?.message} hint="Services without an active terms template cannot be quoted yet">
          <select
            {...register('serviceId', { valueAsNumber: true })}
            className={inputClass(!!errors.serviceId)}
          >
            <option value={0} disabled>
              Select a service
            </option>
            {services.map((service) => {
              const hasTerms = servicesWithTerms.has(service.id);
              return (
                <option key={service.id} value={service.id} disabled={!hasTerms}>
                  {service.name}
                  {hasTerms ? '' : ' (no active terms)'}
                </option>
              );
            })}
          </select>
        </Field>

        <Field label="Lead" error={errors.leadId?.message} hint="Optional. Picking a lead fills empty client fields.">
          <select
            {...register('leadId', {
              setValueAs: (value: string) => (value === '' ? null : Number(value)),
              onChange: (event) => onLeadChange(event.target.value),
            })}
            className={inputClass(!!errors.leadId)}
          >
            <option value="">No lead</option>
            {leads.map((lead) => (
              <option key={lead.id} value={lead.id}>
                {lead.fullName} · {lead.phone}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Client name" required error={errors.clientName?.message}>
          <input {...register('clientName')} placeholder="e.g. Phoenix Infotainment" className={inputClass(!!errors.clientName)} />
        </Field>

        <Field label="Business name" error={errors.clientBusiness?.message}>
          <input {...register('clientBusiness')} placeholder="Optional" className={inputClass(!!errors.clientBusiness)} />
        </Field>

        <Field label="Email" error={errors.clientEmail?.message}>
          <input type="email" {...register('clientEmail')} placeholder="Optional" autoComplete="off" className={inputClass(!!errors.clientEmail)} />
        </Field>

        <Field label="Phone" required error={errors.clientPhone?.message}>
          <input type="tel" {...register('clientPhone')} placeholder="+91 98765 43210" autoComplete="off" className={inputClass(!!errors.clientPhone)} />
        </Field>

        <Field label="Address" required error={errors.clientAddress?.message} className="sm:col-span-2">
          <textarea
            {...register('clientAddress')}
            rows={3}
            placeholder="Street, area, city - PIN"
            className={`${inputClass(!!errors.clientAddress)} resize-none`}
          />
        </Field>

        <Field
          label="GSTIN"
          error={errors.clientGSTIN?.message}
          hint="Optional. Its first two digits set the client state."
        >
          <input
            {...register('clientGSTIN')}
            placeholder="27ABCDE1234F1Z5"
            maxLength={15}
            autoComplete="off"
            className={`${inputClass(!!errors.clientGSTIN)} uppercase`}
          />
        </Field>

        <Field label="Client state" error={errors.clientStateCode?.message} hint="Required when there is no GSTIN">
          <select {...register('clientStateCode')} className={inputClass(!!errors.clientStateCode)}>
            <option value="">Select a state</option>
            {GST_STATE_OPTIONS.map((state) => (
              <option key={state.code} value={state.code}>
                {state.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Valid until" required error={errors.validUntil?.message} className="sm:col-span-2 sm:max-w-xs">
          <input type="date" min={todayIST()} {...register('validUntil')} className={inputClass(!!errors.validUntil)} />
        </Field>
      </div>
    </Section>
  );
}
