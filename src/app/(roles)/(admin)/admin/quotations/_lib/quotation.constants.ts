import type { QuotationPriceType, QuotationStatus } from '@/app/types/quotation.types';

// Shared with the invoices module (same GST state list, FY rules and GSTIN format)
export {
  GST_STATE_OPTIONS,
  GST_STATES,
  GSTIN_REGEX,
  addDays,
  financialYearOf,
} from '@/app/(roles)/(admin)/admin/invoices/_lib/invoice.constants';

// Mirrors BACKEND/src/modules/quotation/quotation.validation.ts
export const PHONE_REGEX = /^\+?\d[\d\s-]{6,18}\d$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
export const SAC_HSN_REGEX = /^\d{4,8}$/;

export const MAX_ITEMS = 50;
export const MAX_QUANTITY = 99_999_999.99;
export const MAX_MONEY = 9_999_999_999.99;
export const PROMPT_MAX_LENGTH = 2000;
export const INSTRUCTION_MAX_LENGTH = 2000;
export const TERMS_MIN_LENGTH = 10;
export const TERMS_MAX_LENGTH = 5000;

export const DEFAULT_VALID_DAYS = 15;
export const DEFAULT_GST_RATE = 18;
export const PAGE_SIZE_OPTIONS = [10, 20, 50];
export const SEARCH_DEBOUNCE_MS = 350;

// Same patterns as the backend: an admin prompt must not contain contact details
export const CONTACT_PATTERNS: RegExp[] = [
  /[^\s@]+@[^\s@]+\.[^\s@]+/, // email address
  /(?:\+91[\s-]?)?\b[6-9]\d{9}\b|\b[6-9]\d{4}[\s-]\d{5}\b/, // Indian mobile number
  /\b\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b/i, // GSTIN
];

export const CONTACT_WARNING =
  'Do not type email addresses, phone numbers or GSTINs in the prompt. Enter client details in the client fields instead.';

export const STATUS_LABELS: Record<QuotationStatus, string> = {
  DRAFT: 'Draft',
  SENT: 'Sent',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
};

export const STATUS_FILTER_OPTIONS = [
  { label: 'All statuses', value: 'ALL' },
  { label: 'Draft', value: 'DRAFT' },
  { label: 'Sent', value: 'SENT' },
  { label: 'Accepted', value: 'ACCEPTED' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

export const PRICE_TYPE_OPTIONS: { label: string; value: QuotationPriceType }[] = [
  { label: 'Excl. GST', value: 'TAX_EXCLUSIVE' },
  { label: 'Incl. GST', value: 'TAX_INCLUSIVE' },
];
