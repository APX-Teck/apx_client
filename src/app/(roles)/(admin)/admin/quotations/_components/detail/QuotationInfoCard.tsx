'use client';

import React from 'react';
import Link from 'next/link';
import type { Quotation } from '@/app/types/quotation.types';
import { Section } from '@/app/(roles)/(admin)/admin/invoices/_components/FormPrimitives';
import { formatDate, formatDateTime } from '../../_lib/quotation.utils';
import { DefinitionRow } from './DefinitionRow';

interface Props {
  quotation: Quotation;
}

// Read-only facts about the record: links, timestamps, the AI trace and the terms that were copied
export function QuotationInfoCard({ quotation }: Props) {
  const milestones = [
    { label: 'Sent', at: quotation.sentAt },
    { label: 'Accepted', at: quotation.acceptedAt },
    { label: 'Rejected', at: quotation.rejectedAt },
    { label: 'Cancelled', at: quotation.cancelledAt },
  ].filter((item): item is { label: string; at: string } => item.at !== null);

  return (
    <Section title="Details">
      <dl className="grid grid-cols-1 gap-5">
        <DefinitionRow label="Service" value={quotation.service.name} />
        <DefinitionRow
          label="Lead"
          value={
            quotation.lead ? (
              <Link href={`/admin/leads/${quotation.lead.id}`} className="text-indigo-600 dark:text-indigo-400 hover:underline">
                {quotation.lead.fullName}
              </Link>
            ) : null
          }
        />
        <DefinitionRow label="Valid until" value={formatDate(quotation.validUntil)} />
        <DefinitionRow label="Created by" value={quotation.createdBy.fullName} />
        <DefinitionRow label="Created" value={formatDateTime(quotation.createdAt)} />
        <DefinitionRow label="Last updated" value={formatDateTime(quotation.updatedAt)} />
        {milestones.map((item) => (
          <DefinitionRow key={item.label} label={item.label} value={formatDateTime(item.at)} />
        ))}
        {quotation.revisionOf && (
          <DefinitionRow
            label="Revision of"
            value={
              <Link href={`/admin/quotations/${quotation.revisionOf.id}`} className="text-indigo-600 dark:text-indigo-400 hover:underline">
                {quotation.revisionOf.quoteNumber}
              </Link>
            }
          />
        )}
        <DefinitionRow label="AI model" value={quotation.aiModel} />
      </dl>

      <details className="mt-6 group">
        <summary className="cursor-pointer text-sm font-bold text-indigo-600 dark:text-indigo-400">Terms and conditions</summary>
        <p className="mt-3 text-xs font-semibold text-gray-500 dark:text-gray-400">
          Copied from the service&apos;s terms template when the quotation was created. Edit templates in Terms Templates.
        </p>
        <pre className="mt-2 whitespace-pre-wrap break-words rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 p-4 text-sm text-gray-700 dark:text-gray-300 font-sans">
          {quotation.termsSnapshot}
        </pre>
      </details>

      <details className="mt-4 group">
        <summary className="cursor-pointer text-sm font-bold text-indigo-600 dark:text-indigo-400">Prompt history</summary>
        <pre className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 p-4 text-sm text-gray-700 dark:text-gray-300 font-sans">
          {quotation.prompt}
        </pre>
      </details>
    </Section>
  );
}
