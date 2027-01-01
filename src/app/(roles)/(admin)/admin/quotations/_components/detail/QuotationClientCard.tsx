'use client';

import React from 'react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import type { Quotation } from '@/app/types/quotation.types';
import { Field, Section, inputClass } from '@/app/(roles)/(admin)/admin/invoices/_components/FormPrimitives';
import { GST_STATES, GST_STATE_OPTIONS } from '../../_lib/quotation.constants';
import { formatDate, todayIST } from '../../_lib/quotation.utils';
import type { QuotationEditValues } from '../../_schemas/quotation.schema';
import { DefinitionRow } from './DefinitionRow';

interface Props {
  quotation: Quotation;
  editable: boolean;
  register: UseFormRegister<QuotationEditValues>;
  errors: FieldErrors<QuotationEditValues>;
}

export function QuotationClientCard({ quotation, editable, register, errors }: Props) {
  if (!editable) {
    return (
      <Section title="Client" description="Copied when the quotation was created. Later changes to the lead do not affect it.">
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
          <DefinitionRow label="Client name" value={quotation.clientName} />
          <DefinitionRow label="Business" value={quotation.clientBusiness} />
          <DefinitionRow label="Email" value={quotation.clientEmail} />
          <DefinitionRow label="Phone" value={quotation.clientPhone} />
          <DefinitionRow label="Address" value={quotation.clientAddress} className="sm:col-span-2" />
          <DefinitionRow label="GSTIN" value={quotation.clientGSTIN} />
          <DefinitionRow label="Client state" value={quotation.clientStateCode ? GST_STATES[quotation.clientStateCode] : null} />
          <DefinitionRow label="Valid until" value={formatDate(quotation.validUntil)} />
        </dl>
      </Section>
    );
  }

  return (
    <Section title="Client" description="Editing a draft recalculates nothing until you save. Totals then come from the server.">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="Client name" required error={errors.clientName?.message}>
          <input {...register('clientName')} className={inputClass(!!errors.clientName)} />
        </Field>
        <Field label="Business name" error={errors.clientBusiness?.message}>
          <input {...register('clientBusiness')} placeholder="Optional" className={inputClass(!!errors.clientBusiness)} />
        </Field>
        <Field label="Email" error={errors.clientEmail?.message}>
          <input type="email" {...register('clientEmail')} placeholder="Optional" className={inputClass(!!errors.clientEmail)} />
        </Field>
        <Field label="Phone" required error={errors.clientPhone?.message}>
          <input type="tel" {...register('clientPhone')} className={inputClass(!!errors.clientPhone)} />
        </Field>
        <Field label="Address" required error={errors.clientAddress?.message} className="sm:col-span-2">
          <textarea {...register('clientAddress')} rows={3} className={`${inputClass(!!errors.clientAddress)} resize-none`} />
        </Field>
        <Field label="GSTIN" error={errors.clientGSTIN?.message} hint="Its first two digits set the client state">
          <input {...register('clientGSTIN')} maxLength={15} className={`${inputClass(!!errors.clientGSTIN)} uppercase`} />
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
        <Field label="Valid until" required error={errors.validUntil?.message} className="sm:max-w-xs">
          <input type="date" min={todayIST()} {...register('validUntil')} className={inputClass(!!errors.validUntil)} />
        </Field>
      </div>
    </Section>
  );
}
