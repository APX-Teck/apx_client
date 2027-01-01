import React from 'react';
import { Metadata } from 'next';
import { QuotationCreateWizard } from '../_components/create/QuotationCreateWizard';

export const metadata: Metadata = {
  title: 'New Quotation | APXTeck Admin',
  description: 'Draft a client quotation with AI-generated line items.',
};

export default function NewQuotationPage() {
  return (
    <div className="max-w-4xl mx-auto pb-10">
      <QuotationCreateWizard />
    </div>
  );
}
