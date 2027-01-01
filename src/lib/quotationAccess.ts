import type { User } from '@/providers/AuthProvider';

export const QUOTATION_MODULE = 'QUOTATION_MANAGEMENT';

export type QuotationPermission = 'canCreate' | 'canRead' | 'canUpdate' | 'canDelete';

// Mirrors the backend. ADMIN passes every check (moduleGuard bypass); SUPER_ADMIN needs the module
// permission; every other role is refused by the quotation routes' roleGuard.
export const hasQuotationAccess = (
  user: Pick<User, 'role' | 'permissions'> | null | undefined,
  permission: QuotationPermission
): boolean => {
  if (!user) return false;
  if (user.role === 'ADMIN') return true;
  if (user.role !== 'SUPER_ADMIN') return false;
  return Boolean(user.permissions?.[QUOTATION_MODULE]?.[permission]);
};
