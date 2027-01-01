import { format } from 'date-fns';
import type { Quotation, QuotationItem, QuotationItemPayload, QuotationStatus, UpdateQuotationPayload } from '@/app/types/quotation.types';
import { addDays, financialYearOf } from './quotation.constants';
import type { QuotationEditValues, QuotationItemFormValues } from '../_schemas/quotation.schema';

// Calendar date in Asia/Kolkata as YYYY-MM-DD, matching the backend's todayIST()
export const todayIST = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

export const dateOnly = (value: string) => value.slice(0, 10);

export const formatDate = (value: string) => format(new Date(`${dateOnly(value)}T00:00:00`), 'dd MMM yyyy');

export const formatDateTime = (value: string) => format(new Date(value), 'dd MMM yyyy, HH:mm');

export const formatAmount = (value: string | number | null | undefined) => {
  if (value === null || value === undefined || value === '') return '—';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(Number(value));
};

export const isValidityPast = (validUntil: string) => dateOnly(validUntil) < todayIST();

// A SENT quotation whose validity has passed can no longer be accepted (backend rule)
export const isExpiredSent = (status: QuotationStatus, validUntil: string) =>
  status === 'SENT' && isValidityPast(validUntil);

export const getItemIssues = (item: Pick<QuotationItem, 'unitPrice' | 'gstRate'> | QuotationItemFormValues) => ({
  missingPrice: item.unitPrice === null || item.unitPrice === undefined || item.unitPrice === '',
  missingGst: item.gstRate === null || item.gstRate === undefined || item.gstRate === '',
});

export const hasAtMostTwoDecimals = (value: number) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-8;

// Last few financial years, newest first, e.g. ["2026-27", "2025-26", ...]
export const financialYearOptions = (count = 4) => {
  const current = financialYearOf(todayIST());
  const startYear = Number(current.slice(0, 4));
  return Array.from({ length: count }, (_, index) => {
    const start = startYear - index;
    return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
  });
};

// A revision needs a validity date in the future. Keep the current one when it still works.
export const defaultRevisionValidUntil = (validUntil: string) =>
  isValidityPast(validUntil) ? addDays(todayIST(), 15) : dateOnly(validUntil);

export const itemToFormValues = (item: QuotationItem): QuotationItemFormValues => ({
  name: item.name,
  description: item.description ?? '',
  sacHsnCode: item.sacHsnCode ?? '',
  unit: item.unit ?? '',
  quantity: Number(item.quantity),
  priceType: item.priceType,
  unitPrice: item.unitPrice === null ? null : Number(item.unitPrice),
  gstRate: item.gstRate === null ? null : Number(item.gstRate),
});

export const toEditValues = (quotation: Quotation): QuotationEditValues => ({
  clientName: quotation.clientName,
  clientBusiness: quotation.clientBusiness ?? '',
  clientEmail: quotation.clientEmail ?? '',
  clientPhone: quotation.clientPhone,
  clientAddress: quotation.clientAddress,
  clientStateCode: quotation.clientStateCode ?? '',
  clientGSTIN: quotation.clientGSTIN ?? '',
  validUntil: dateOnly(quotation.validUntil),
  items: quotation.items.map(itemToFormValues),
});

export const toItemPayload = (values: QuotationItemFormValues): QuotationItemPayload => ({
  name: values.name.trim(),
  description: values.description.trim() || null,
  sacHsnCode: values.sacHsnCode.trim() || null,
  unit: values.unit.trim() || null,
  quantity: values.quantity,
  priceType: values.priceType,
  unitPrice: values.unitPrice,
  gstRate: values.gstRate,
});

const HEADER_KEYS = [
  'clientName',
  'clientBusiness',
  'clientEmail',
  'clientPhone',
  'clientAddress',
  'clientStateCode',
  'clientGSTIN',
  'validUntil',
] as const;

const orNull = (value: string) => (value.trim() === '' ? null : value.trim());

/**
 * Builds the manual PATCH body: only the header fields and the item list that differ from the
 * saved quotation, plus expectedUpdatedAt. Returns null when nothing changed.
 * Header fields that are sent are always the manual kind, never with an instruction.
 */
export const buildManualUpdatePayload = (
  values: QuotationEditValues,
  saved: Quotation
): UpdateQuotationPayload | null => {
  const savedValues = toEditValues(saved);

  const headerValues: Record<(typeof HEADER_KEYS)[number], string | null> = {
    clientName: values.clientName.trim(),
    clientBusiness: orNull(values.clientBusiness),
    clientEmail: orNull(values.clientEmail),
    clientPhone: values.clientPhone.trim(),
    clientAddress: values.clientAddress.trim(),
    clientStateCode: orNull(values.clientStateCode),
    clientGSTIN: orNull(values.clientGSTIN.toUpperCase()),
    validUntil: values.validUntil,
  };

  const changed = new Set<(typeof HEADER_KEYS)[number]>(
    HEADER_KEYS.filter((key) => values[key] !== savedValues[key])
  );
  // The server reads the GSTIN and state code together, so send both whenever either changes
  if (changed.has('clientGSTIN') || changed.has('clientStateCode')) {
    changed.add('clientGSTIN');
    changed.add('clientStateCode');
  }

  const payload: UpdateQuotationPayload = { expectedUpdatedAt: saved.updatedAt };
  for (const key of HEADER_KEYS) {
    if (changed.has(key)) {
      Object.assign(payload, { [key]: headerValues[key] });
    }
  }

  const itemsPayload = values.items.map(toItemPayload);
  const savedItemsPayload = savedValues.items.map(toItemPayload);
  if (JSON.stringify(itemsPayload) !== JSON.stringify(savedItemsPayload)) {
    payload.items = itemsPayload;
  }

  const hasChanges = Object.keys(payload).length > 1;
  return hasChanges ? payload : null;
};
