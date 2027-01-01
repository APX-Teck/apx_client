'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/providers/AuthProvider';
import { hasQuotationAccess } from '@/lib/quotationAccess';

// AdminGuard lets SUPER_ADMIN through without checking modules, so quotation routes check here too.
export const QuotationAccessGate = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const allowed = hasQuotationAccess(user, 'canRead');

  useEffect(() => {
    if (!isLoading && !allowed) router.replace('/admin');
  }, [isLoading, allowed, router]);

  if (isLoading || !allowed) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500" />
      </div>
    );
  }

  return <>{children}</>;
};
