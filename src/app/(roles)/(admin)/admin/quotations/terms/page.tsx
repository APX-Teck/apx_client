import React from 'react';
import { Metadata } from 'next';
import { TermsTemplatesManager } from '../_components/terms/TermsTemplatesManager';

export const metadata: Metadata = {
  title: 'Terms Templates | APXTeck Admin',
  description: 'Manage the terms and conditions copied into quotations.',
};

export default function TermsTemplatesPage() {
  return (
    <div className="max-w-7xl mx-auto pb-10">
      <TermsTemplatesManager />
    </div>
  );
}
