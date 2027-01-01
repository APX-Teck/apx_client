'use client';

import React from 'react';
import type { FieldErrors, UseFieldArrayReturn, UseFormRegister } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import type { Quotation } from '@/app/types/quotation.types';
import { cn } from '@/lib/utils';
import { Field, Section, inputClass } from '@/app/(roles)/(admin)/admin/invoices/_components/FormPrimitives';
import { MAX_ITEMS, PRICE_TYPE_OPTIONS } from '../../_lib/quotation.constants';
import { formatAmount, getItemIssues } from '../../_lib/quotation.utils';
import type { QuotationEditValues, QuotationItemFormValues } from '../../_schemas/quotation.schema';

interface Props {
  quotation: Quotation;
  editable: boolean;
  register: UseFormRegister<QuotationEditValues>;
  errors: FieldErrors<QuotationEditValues>;
  liveItems: QuotationItemFormValues[] | undefined;
  fields: UseFieldArrayReturn<QuotationEditValues, 'items'>;
  onAddItem: () => void;
  hasManualChanges: boolean;
}

const selectAll = (event: React.FocusEvent<HTMLInputElement>) => event.target.select();

export function QuotationItemsCard({ quotation, editable, register, errors, liveItems, fields, onAddItem, hasManualChanges }: Props) {
  const itemsError = (errors.items as { message?: string; root?: { message?: string } } | undefined);
  const arrayMessage = itemsError?.root?.message ?? itemsError?.message;

  if (!editable) {
    return (
      <Section title="Items" description="Totals are calculated by the server when the quotation is saved.">
        {quotation.items.length === 0 ? (
          <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">No items on this quotation.</p>
        ) : (
          <div className="overflow-x-auto -mx-2">
            <table className="w-full text-left text-sm min-w-[640px]">
              <thead>
                <tr className="text-[11px] font-extrabold uppercase tracking-wider text-gray-400 border-b border-gray-100 dark:border-white/10">
                  <th className="py-3 px-2">#</th>
                  <th className="py-3 px-2">Item</th>
                  <th className="py-3 px-2 text-right">Qty</th>
                  <th className="py-3 px-2 text-right">Unit price</th>
                  <th className="py-3 px-2 text-right">GST</th>
                  <th className="py-3 px-2 text-right">Taxable</th>
                  <th className="py-3 px-2 text-right">Line total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-white/5">
                {quotation.items.map((item, index) => {
                  const issues = getItemIssues(item);
                  return (
                    <tr key={item.id} className={cn('align-top', (issues.missingPrice || issues.missingGst) && 'bg-amber-50/60 dark:bg-amber-500/5')}>
                      <td className="py-3 px-2 text-gray-500">{index + 1}</td>
                      <td className="py-3 px-2">
                        <p className="font-bold text-gray-900 dark:text-white">{item.name}</p>
                        {item.description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.description}</p>}
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                          {[item.sacHsnCode && `SAC/HSN ${item.sacHsnCode}`, item.unit, item.priceType === 'TAX_INCLUSIVE' ? 'Price incl. GST' : 'Price excl. GST'].filter(Boolean).join(' · ')}
                        </p>
                      </td>
                      <td className="py-3 px-2 text-right">{Number(item.quantity)}</td>
                      <td className="py-3 px-2 text-right">
                        {issues.missingPrice ? <MissingBadge label="Missing price" /> : formatAmount(item.unitPrice)}
                      </td>
                      <td className="py-3 px-2 text-right">
                        {issues.missingGst ? <MissingBadge label="Missing GST" /> : item.gstRate === null ? '—' : `${Number(item.gstRate)}%`}
                      </td>
                      <td className="py-3 px-2 text-right">{formatAmount(item.lineSubtotal)}</td>
                      <td className="py-3 px-2 text-right font-bold text-gray-900 dark:text-white">{formatAmount(item.lineTotal)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    );
  }

  const canAdd = fields.fields.length < MAX_ITEMS;

  return (
    <Section
      title="Items"
      description="Add a price and GST rate to every item before marking the quotation as sent."
      action={
        <button
          type="button"
          onClick={onAddItem}
          disabled={!canAdd}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 dark:text-indigo-400 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20 border border-transparent hover:border-indigo-200 dark:hover:border-indigo-500/30 transition-all disabled:opacity-50"
        >
          <Plus size={16} strokeWidth={2.5} /> Add item
        </button>
      }
    >
      <div className="space-y-4">
        {fields.fields.map((field, index) => {
          const itemErrors = errors.items?.[index];
          const live = liveItems?.[index];
          const issues = live ? getItemIssues(live) : { missingPrice: false, missingGst: false };
          const savedTotal = !hasManualChanges ? quotation.items[index]?.lineTotal : undefined;

          return (
            <div
              key={field.id}
              className={cn(
                'rounded-2xl border p-4 sm:p-5 space-y-4',
                issues.missingPrice || issues.missingGst
                  ? 'border-amber-300 dark:border-amber-500/40 bg-amber-50/60 dark:bg-amber-500/5'
                  : 'border-gray-200/80 dark:border-white/10 bg-gray-50/40 dark:bg-white/[0.02]'
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-gray-400">Item {index + 1}</span>
                  {issues.missingPrice && <MissingBadge label="Missing price" />}
                  {issues.missingGst && <MissingBadge label="Missing GST" />}
                </div>
                <button
                  type="button"
                  onClick={() => fields.remove(index)}
                  disabled={fields.fields.length === 1}
                  aria-label={`Remove item ${index + 1}`}
                  className="p-2 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Name" required error={itemErrors?.name?.message}>
                  <input {...register(`items.${index}.name`)} className={inputClass(!!itemErrors?.name)} />
                </Field>
                <Field label="Description" error={itemErrors?.description?.message}>
                  <input {...register(`items.${index}.description`)} placeholder="Optional" className={inputClass(!!itemErrors?.description)} />
                </Field>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-6 gap-4">
                <Field label="SAC/HSN" error={itemErrors?.sacHsnCode?.message}>
                  <input {...register(`items.${index}.sacHsnCode`)} inputMode="numeric" maxLength={8} className={inputClass(!!itemErrors?.sacHsnCode)} />
                </Field>
                <Field label="Unit" error={itemErrors?.unit?.message}>
                  <input {...register(`items.${index}.unit`)} placeholder="e.g. project" className={inputClass(!!itemErrors?.unit)} />
                </Field>
                <Field label="Quantity" required error={itemErrors?.quantity?.message}>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    onFocus={selectAll}
                    {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                    className={inputClass(!!itemErrors?.quantity)}
                  />
                </Field>
                <Field label="Unit price (₹)" error={itemErrors?.unitPrice?.message} hint={issues.missingPrice ? 'Required to send' : undefined}>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Enter"
                    onFocus={selectAll}
                    {...register(`items.${index}.unitPrice`, {
                      setValueAs: (value: string) => (value === '' ? null : Number(value)),
                    })}
                    className={inputClass(!!itemErrors?.unitPrice)}
                  />
                </Field>
                <Field label="Price type" error={itemErrors?.priceType?.message}>
                  <select {...register(`items.${index}.priceType`)} className={inputClass(!!itemErrors?.priceType)}>
                    {PRICE_TYPE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="GST %" error={itemErrors?.gstRate?.message} hint={issues.missingGst ? 'Required to send' : undefined}>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    placeholder="Enter"
                    onFocus={selectAll}
                    {...register(`items.${index}.gstRate`, {
                      setValueAs: (value: string) => (value === '' ? null : Number(value)),
                    })}
                    className={inputClass(!!itemErrors?.gstRate)}
                  />
                </Field>
              </div>

              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                Line total:{' '}
                {savedTotal !== undefined ? formatAmount(savedTotal) : <span className="text-amber-700 dark:text-amber-400">Not calculated until saved</span>}
              </p>
            </div>
          );
        })}

        {arrayMessage && <p className="text-xs font-semibold text-red-500">{arrayMessage}</p>}
        {!canAdd && <p className="text-xs font-semibold text-gray-500">A quotation can have at most {MAX_ITEMS} items.</p>}
      </div>
    </Section>
  );
}

function MissingBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-extrabold uppercase tracking-wider text-amber-800 bg-amber-100 border border-amber-300 dark:text-amber-300 dark:bg-amber-500/15 dark:border-amber-500/40">
      {label}
    </span>
  );
}
