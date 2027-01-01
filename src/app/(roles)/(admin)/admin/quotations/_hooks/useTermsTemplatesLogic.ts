'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { termsTemplatesService } from '@/services/admin/termsTemplates.service';
import { servicesAdminService, type Service } from '@/services/admin/services.service';
import type { CreateTermsTemplatePayload, Pagination, TermsTemplate, TermsTemplateListParams, TermsTemplateSummary } from '@/app/types/quotation.types';
import { getApiError, type ApiErrorInfo } from '@/lib/api/apiError';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { SEARCH_DEBOUNCE_MS } from '../_lib/quotation.constants';

export type TermsActiveFilter = 'ALL' | 'active' | 'inactive';

export type TermsDialogState = { mode: 'create' } | { mode: 'view' | 'edit'; templateId: number } | null;

export type LookupState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'found'; template: TermsTemplate }
  | { status: 'none' }
  | { status: 'error'; error: ApiErrorInfo };

export function useTermsTemplatesLogic() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);
  const [activeFilter, setActiveFilter] = useState<TermsActiveFilter>('ALL');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [reloadKey, setReloadKey] = useState(0);

  // Results are tagged with the request key that produced them. Loading is derived from that tag,
  // so no state is set synchronously inside the effect.
  const listParams = useMemo<TermsTemplateListParams>(
    () => ({
      page,
      limit,
      search: debouncedSearch.trim() || undefined,
      isActive: activeFilter === 'ALL' ? undefined : activeFilter === 'active',
    }),
    [page, limit, debouncedSearch, activeFilter]
  );
  const listKey = `${reloadKey}:${JSON.stringify(listParams)}`;
  const [listResult, setListResult] = useState<{ key: string; items: TermsTemplateSummary[]; pagination: Pagination } | null>(null);
  const [listFailure, setListFailure] = useState<{ key: string; error: ApiErrorInfo } | null>(null);

  const [services, setServices] = useState<Service[]>([]);
  const [templatedServiceIds, setTemplatedServiceIds] = useState<Set<number>>(new Set());

  const [lookupServiceId, setLookupServiceId] = useState(0);
  const [lookupResult, setLookupResult] = useState<{ serviceId: number; state: LookupState } | null>(null);

  const [dialog, setDialog] = useState<TermsDialogState>(null);
  const [dialogTemplate, setDialogTemplate] = useState<TermsTemplate | null>(null);
  const [dialogLoading, setDialogLoading] = useState(false);
  const [dialogError, setDialogError] = useState<ApiErrorInfo | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const actionLock = useRef(false);

  // Services and the full set of templated services (used to hide services that already have one)
  useEffect(() => {
    let cancelled = false;
    Promise.all([servicesAdminService.getServices({ limit: 100 }), termsTemplatesService.list({ page: 1, limit: 100 })])
      .then(([serviceList, templates]) => {
        if (cancelled) return;
        setServices(serviceList.filter((service) => service.isActive));
        setTemplatedServiceIds(new Set(templates.data.map((template) => template.serviceId)));
      })
      .catch((err: unknown) => {
        if (!cancelled) toast.error(getApiError(err, 'Failed to load services').message);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    let cancelled = false;
    termsTemplatesService
      .list(listParams)
      .then((result) => {
        if (!cancelled) setListResult({ key: listKey, items: result.data, pagination: result.pagination });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const info = getApiError(err, 'Failed to load terms templates');
        setListFailure({ key: listKey, error: info });
        toast.error(info.message);
      });
    return () => {
      cancelled = true;
    };
  }, [listParams, listKey]);

  // Lookup by service: the active template the quotation flow would use
  useEffect(() => {
    if (!lookupServiceId) return;
    let cancelled = false;
    termsTemplatesService
      .getActiveByService(lookupServiceId)
      .then((template) => {
        if (!cancelled) setLookupResult({ serviceId: lookupServiceId, state: { status: 'found', template } });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const info = getApiError(err, 'Failed to look up the template');
        // 404 means no active template for the service, which is an answer and not a failure
        setLookupResult({
          serviceId: lookupServiceId,
          state: info.status === 404 ? { status: 'none' } : { status: 'error', error: info },
        });
      });
    return () => {
      cancelled = true;
    };
  }, [lookupServiceId]);

  const lookup: LookupState = !lookupServiceId
    ? { status: 'idle' }
    : lookupResult?.serviceId === lookupServiceId
      ? lookupResult.state
      : { status: 'loading' };

  const isListCurrent = listResult?.key === listKey;
  const listFailed = listFailure?.key === listKey;
  const isLoading = !isListCurrent && !listFailed;
  const listError = listFailed ? listFailure?.error ?? null : null;

  const refresh = useCallback(() => setReloadKey((key) => key + 1), []);

  const runAction = async (id: number, request: () => Promise<unknown>, message: string) => {
    if (actionLock.current) return false;
    actionLock.current = true;
    setBusyId(id);
    try {
      await request();
      toast.success(message);
      refresh();
      return true;
    } catch (error) {
      const info = getApiError(error, 'Something went wrong. Please try again.');
      toast.error(info.message);
      return false;
    } finally {
      actionLock.current = false;
      setBusyId(null);
    }
  };

  const openCreate = () => {
    setDialogError(null);
    setDialogTemplate(null);
    setDialog({ mode: 'create' });
  };

  const openTemplate = async (mode: 'view' | 'edit', templateId: number) => {
    setDialog({ mode, templateId });
    setDialogError(null);
    setDialogTemplate(null);
    setDialogLoading(true);
    try {
      setDialogTemplate(await termsTemplatesService.getById(templateId));
    } catch (error) {
      setDialogError(getApiError(error, 'Failed to load the template'));
    } finally {
      setDialogLoading(false);
    }
  };

  const closeDialog = () => {
    if (dialogLoading) return;
    setDialog(null);
  };

  // Save from the create dialog. Returns true on success so the dialog can close.
  const saveCreate = async (payload: CreateTermsTemplatePayload) => {
    setDialogError(null);
    try {
      await termsTemplatesService.create(payload);
      toast.success('Terms template created');
      setDialog(null);
      setLookupServiceId(0);
      refresh();
      return true;
    } catch (error) {
      // 409 means the service already has a template. The message says so.
      const info = getApiError(error, 'Failed to create the template');
      setDialogError(info);
      return false;
    }
  };

  const saveEdit = async (id: number, content: string) => {
    setDialogError(null);
    try {
      const updated = await termsTemplatesService.updateContent(id, content);
      setDialogTemplate(updated);
      toast.success('Terms template saved');
      refresh();
      return true;
    } catch (error) {
      const info = getApiError(error, 'Failed to save the template');
      setDialogError(info);
      return false;
    }
  };

  const setActive = (item: TermsTemplateSummary, isActive: boolean) =>
    runAction(
      item.id,
      () => termsTemplatesService.updateStatus(item.id, isActive),
      isActive ? 'Template activated' : 'Template deactivated'
    );

  const remove = (item: TermsTemplateSummary) =>
    runAction(item.id, () => termsTemplatesService.remove(item.id), 'Template deleted');

  const resetPage = (patch: () => void) => {
    setPage(1);
    patch();
  };

  return {
    search,
    setSearch: (value: string) => resetPage(() => setSearch(value)),
    activeFilter,
    setActiveFilter: (value: TermsActiveFilter) => resetPage(() => setActiveFilter(value)),
    page,
    setPage,
    limit,
    setLimit: (value: number) => resetPage(() => setLimit(value)),
    items: listResult?.items ?? [],
    pagination: listResult?.pagination ?? null,
    isLoading,
    listError,
    retry: refresh,
    services,
    templatedServiceIds,
    lookupServiceId,
    setLookupServiceId,
    lookup,
    dialog,
    dialogTemplate,
    dialogLoading,
    dialogError,
    openCreate,
    openView: (id: number) => void openTemplate('view', id),
    openEdit: (id: number) => void openTemplate('edit', id),
    closeDialog,
    saveCreate,
    saveEdit,
    busyId,
    setActive,
    remove,
  };
}

export type TermsTemplatesLogic = ReturnType<typeof useTermsTemplatesLogic>;
