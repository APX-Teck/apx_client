'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { quotationsService } from '@/services/admin/quotations.service';
import { servicesAdminService, type Service } from '@/services/admin/services.service';
import type { Pagination, QuotationListParams, QuotationStatus, QuotationSummary } from '@/app/types/quotation.types';
import { getApiError, type ApiErrorInfo } from '@/lib/api/apiError';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { SEARCH_DEBOUNCE_MS } from '../_lib/quotation.constants';

export type QuotationStatusFilter = 'ALL' | QuotationStatus;

export interface QuotationFilters {
  search: string;
  status: QuotationStatusFilter;
  serviceId: string; // 'ALL' or a numeric id as text, so it works with a native select
  financialYear: string; // 'ALL' or e.g. '2026-27'
  fromDate: string;
  toDate: string;
  page: number;
  limit: number;
}

export const DEFAULT_QUOTATION_FILTERS: QuotationFilters = {
  search: '',
  status: 'ALL',
  serviceId: 'ALL',
  financialYear: 'ALL',
  fromDate: '',
  toDate: '',
  page: 1,
  limit: 10,
};

export function useQuotationsLogic() {
  const [filters, setFilters] = useState<QuotationFilters>(DEFAULT_QUOTATION_FILTERS);
  const debouncedSearch = useDebouncedValue(filters.search, SEARCH_DEBOUNCE_MS);
  const [reloadKey, setReloadKey] = useState(0);
  const [services, setServices] = useState<Service[]>([]);

  const dateRangeError =
    filters.fromDate && filters.toDate && filters.fromDate > filters.toDate
      ? 'From date cannot be after to date'
      : null;

  const query = useMemo<QuotationListParams>(
    () => ({
      page: filters.page,
      limit: filters.limit,
      search: debouncedSearch.trim() || undefined,
      status: filters.status === 'ALL' ? undefined : filters.status,
      serviceId: filters.serviceId === 'ALL' ? undefined : Number(filters.serviceId),
      financialYear: filters.financialYear === 'ALL' ? undefined : filters.financialYear,
      fromDate: filters.fromDate || undefined,
      toDate: filters.toDate || undefined,
    }),
    // reloadKey is part of the query so "Try again" issues a new request
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [debouncedSearch, filters, reloadKey]
  );
  const queryKey = JSON.stringify(query);

  // Results and failures are tagged with the query that produced them. Loading is derived from that tag,
  // so no state is set synchronously inside the effect.
  const [result, setResult] = useState<{ key: string; items: QuotationSummary[]; pagination: Pagination } | null>(null);
  const [failure, setFailure] = useState<{ key: string; error: ApiErrorInfo } | null>(null);

  useEffect(() => {
    // An invalid date range is not sent; the last results stay on screen
    if (dateRangeError) return;
    let cancelled = false;
    quotationsService
      .list(query)
      .then((data) => {
        if (!cancelled) setResult({ key: queryKey, items: data.data, pagination: data.pagination });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const info = getApiError(err, 'Failed to load quotations');
        setFailure({ key: queryKey, error: info });
        toast.error(info.message);
      });
    return () => {
      cancelled = true;
    };
    // queryKey is derived from query; listing both keeps the effect tied to the exact request
  }, [query, queryKey, dateRangeError]);

  useEffect(() => {
    let cancelled = false;
    servicesAdminService
      .getServices({ limit: 100 })
      .then((list) => {
        if (!cancelled) setServices(list.filter((service) => service.isActive));
      })
      .catch(() => {
        if (!cancelled) toast.error('Could not load the service filter');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const isCurrent = result?.key === queryKey;
  const failed = failure?.key === queryKey;
  const isLoading = !dateRangeError && !isCurrent && !failed;
  const error = !dateRangeError && failed ? failure?.error ?? null : null;

  // Changing a filter goes back to page 1. Pass page explicitly to move between pages.
  const updateFilters = useCallback((patch: Partial<QuotationFilters>) => {
    setFilters((current) => ({ ...current, page: patch.page ?? 1, ...patch }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters((current) => ({ ...DEFAULT_QUOTATION_FILTERS, limit: current.limit }));
  }, []);

  const retry = useCallback(() => setReloadKey((key) => key + 1), []);

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.status !== 'ALL' ||
    filters.serviceId !== 'ALL' ||
    filters.financialYear !== 'ALL' ||
    filters.fromDate !== '' ||
    filters.toDate !== '';

  return {
    filters,
    updateFilters,
    clearFilters,
    hasActiveFilters,
    dateRangeError,
    services,
    items: result?.items ?? [],
    pagination: result?.pagination ?? null,
    isLoading,
    error,
    retry,
  };
}
