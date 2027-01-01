import React from 'react';
import { Metadata } from 'next';
import { QuotationDetailManager } from '../_components/detail/QuotationDetailManager';

export const metadata: Metadata = {
  title: 'Quotation | APXTeck Admin',
  description: 'Review, edit and send a client quotation.',
};

export default async function QuotationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const quotationId = Number(id);

  return (
    <div className="max-w-7xl mx-auto pb-10">
      {Number.isInteger(quotationId) && quotationId > 0 ? (
        <QuotationDetailManager id={quotationId} />
      ) : (
        <div className="mt-10 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-red-700 font-semibold">
          This quotation link is not valid.
        </div>
      )}
    </div>
  );
}
