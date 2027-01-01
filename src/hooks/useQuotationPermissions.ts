'use client';

import { useMemo } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { hasQuotationAccess } from '@/lib/quotationAccess';

export function useQuotationPermissions() {
  const { user } = useAuth();
  return useMemo(
    () => ({
      canRead: hasQuotationAccess(user, 'canRead'),
      canCreate: hasQuotationAccess(user, 'canCreate'),
      canUpdate: hasQuotationAccess(user, 'canUpdate'),
      canDelete: hasQuotationAccess(user, 'canDelete'),
    }),
    [user]
  );
}
