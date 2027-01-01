'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';
import type { Quotation } from '@/app/types/quotation.types';
import { Section } from '@/app/(roles)/(admin)/admin/invoices/_components/FormPrimitives';
import { formatAmount } from '../../_lib/quotation.utils';
import { DefinitionRow } from './DefinitionRow';

interface Props {
  quotation: Quotation;
  unsaved: boolean;
}

// Totals are read from the server only. While edits are unsaved they are labelled, not estimated.
export function QuotationTotalsCard({ quotation, unsaved }: Props) {
  const intraState = quotation.supplyType === 'INTRA_STATE';

  return (
    <Section title="Totals" description={intraState ? 'Intra-state supply: CGST and SGST' : 'Inter-state supply: IGST'}>
      {unsaved ? (
        <div className="space-y-3">
          <p className="text-2xl font-extrabold text-amber-700 dark:text-amber-400">Not calculated</p>
          <p className="flex items-start gap-2 text-sm font-semibold text-gray-600 dark:text-gray-400">
            <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            Save your changes to recalculate the totals. The figures below are from the last save.
          </p>
        </div>
      ) : null}

      <dl className={`space-y-3 ${unsaved ? 'mt-5 opacity-60' : ''}`}>
        <TotalRow label="Taxable value" value={quotation.subtotal} />
        {intraState ? (
          <>
            <TotalRow label="CGST" value={quotation.cgst} />
            <TotalRow label="SGST" value={quotation.sgst} />
          </>
        ) : (
          <TotalRow label="IGST" value={quotation.igst} />
        )}
        <div className="pt-3 border-t border-gray-100 dark:border-white/10">
          <TotalRow label="Total" value={quotation.totalAmount} strong />
        </div>
      </dl>

      <dl className="grid grid-cols-2 gap-4 mt-6">
        <DefinitionRow label="Place of supply" value={quotation.placeOfSupplyCode} />
        <DefinitionRow label="Seller state" value={quotation.sellerStateCode} />
      </dl>
    </Section>
  );
}

function TotalRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className={strong ? 'text-sm font-extrabold text-gray-900 dark:text-white' : 'text-sm font-semibold text-gray-500 dark:text-gray-400'}>{label}</dt>
      <dd className={strong ? 'text-xl font-extrabold text-gray-900 dark:text-white' : 'text-sm font-bold text-gray-900 dark:text-white'}>
        {formatAmount(value)}
      </dd>
    </div>
  );
}
