import React from 'react';
import { Metadata } from 'next';
import { QuotationsManager } from './_components/QuotationsManager';

export const metadata: Metadata = {
  title: 'Quotations | APXTeck Admin',
  description: 'Draft, send and revise client quotations.',
};

export default function QuotationsPage() {
  return (
    <div className="max-w-7xl mx-auto pb-10">
      <QuotationsManager />
    </div>
  );
}
