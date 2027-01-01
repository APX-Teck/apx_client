import React from 'react';
import { QuotationAccessGate } from '@/components/auth/QuotationAccessGate';

// Every quotation page (list, create, detail, terms) needs ADMIN, or SUPER_ADMIN with QUOTATION_MANAGEMENT
export default function QuotationsLayout({ children }: { children: React.ReactNode }) {
  return <QuotationAccessGate>{children}</QuotationAccessGate>;
}
