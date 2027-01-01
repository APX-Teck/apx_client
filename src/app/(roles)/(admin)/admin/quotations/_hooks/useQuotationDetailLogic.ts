'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { quotationsService } from '@/services/admin/quotations.service';
import type { Quotation } from '@/app/types/quotation.types';
import { getApiError, type ApiErrorInfo } from '@/lib/api/apiError';
import { useCountdown } from '@/hooks/useCountdown';
import { useQuotationPermissions } from '@/hooks/useQuotationPermissions';
import {
  instructionFormSchema,
  quotationEditSchema,
  type InstructionFormValues,
  type QuotationEditValues,
  type QuotationItemFormValues,
} from '../_schemas/quotation.schema';
import { buildManualUpdatePayload, toEditValues } from '../_lib/quotation.utils';

export type DetailAction = 'save' | 'instruction' | 'markSent' | 'accept' | 'reject' | 'cancel' | 'revision' | 'delete';

const EMPTY_EDIT_VALUES: QuotationEditValues = {
  clientName: '',
  clientBusiness: '',
  clientEmail: '',
  clientPhone: '',
  clientAddress: '',
  clientStateCode: '',
  clientGSTIN: '',
  validUntil: '',
  items: [],
};

// Blank row: price and GST stay empty until the admin enters them (required before "Mark sent")
const newItemValues = (): QuotationItemFormValues => ({
  name: '',
  description: '',
  sacHsnCode: '',
  unit: '',
  quantity: 1,
  priceType: 'TAX_EXCLUSIVE',
  unitPrice: null,
  gstRate: null,
});

export function useQuotationDetailLogic(id: number) {
  const router = useRouter();
  const permissions = useQuotationPermissions();

  const [quotation, setQuotation] = useState<Quotation | null>(null);
  // Load results are tagged with the request key that produced them, so loading is derived, not set in the effect
  const [loadKey, setLoadKey] = useState(0);
  const requestKey = `${id}:${loadKey}`;
  const [loaded, setLoaded] = useState<string | null>(null);
  const [failure, setFailure] = useState<{ key: string; error: ApiErrorInfo } | null>(null);
  const [actionError, setActionError] = useState<ApiErrorInfo | null>(null);
  const [pending, setPending] = useState<DetailAction | null>(null);
  const aiCooldown = useCountdown();

  const form = useForm<QuotationEditValues>({
    resolver: zodResolver(quotationEditSchema),
    mode: 'onTouched',
    defaultValues: EMPTY_EDIT_VALUES,
  });
  const { control, reset, setError } = form;
  const itemsArray = useFieldArray({ control, name: 'items' });

  const instructionForm = useForm<InstructionFormValues>({
    resolver: zodResolver(instructionFormSchema),
    mode: 'onTouched',
    defaultValues: { instruction: '' },
  });

  const liveValues = useWatch({ control }) as QuotationEditValues;
  // Manual changes are what differs from the saved record. Null means nothing is unsaved.
  const manualPayload = quotation && liveValues ? buildManualUpdatePayload(liveValues, quotation) : null;

  const applyQuotation = useCallback(
    (next: Quotation) => {
      setQuotation(next);
      reset(toEditValues(next));
    },
    [reset]
  );

  useEffect(() => {
    let cancelled = false;
    quotationsService
      .getById(id)
      .then((next) => {
        if (cancelled) return;
        applyQuotation(next);
        setLoaded(requestKey);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setFailure({ key: requestKey, error: getApiError(error, 'Failed to load the quotation') });
      });
    return () => {
      cancelled = true;
    };
    // requestKey already encodes id and loadKey
  }, [id, loadKey, requestKey, applyQuotation]);

  const isLoading = loaded !== requestKey && failure?.key !== requestKey;
  const loadError = failure?.key === requestKey ? failure.error : null;

  const reload = useCallback(() => {
    setActionError(null);
    setLoadKey((key) => key + 1);
  }, []);

  // A 409 means someone else changed the record. Reloading replaces the draft, so unsaved edits need a confirm.
  const reloadLatest = () => {
    if (manualPayload && !window.confirm('Discard your unsaved changes and load the latest version?')) return;
    reload();
  };

  const runWrite = useCallback(
    async <T>(
      kind: DetailAction,
      request: () => Promise<T>,
      onSuccess: (result: T) => void,
      successMessage: string | ((result: T) => string)
    ) => {
      // The buttons are disabled while pending; this guard covers any second submit before the re-render
      if (pending !== null) return;
      setPending(kind);
      setActionError(null);
      try {
        const result = await request();
        onSuccess(result);
        toast.success(typeof successMessage === 'function' ? successMessage(result) : successMessage);
      } catch (error) {
        const info = getApiError(error, 'Something went wrong. Please try again.');
        setActionError(info);
        toast.error(info.message);
        if (info.status === 429 && info.retryAfterSeconds) aiCooldown.start(info.retryAfterSeconds);
        Object.entries(info.fieldErrors).forEach(([name, messages]) => {
          setError(name as keyof QuotationEditValues, { type: 'server', message: messages[0] });
        });
      } finally {
        setPending(null);
      }
    },
    [aiCooldown, setError, pending]
  );

  const saveChanges = form.handleSubmit(
    async (values) => {
      if (!quotation) return;
      const payload = buildManualUpdatePayload(values, quotation);
      if (!payload) return;
      await runWrite('save', () => quotationsService.updateDraft(quotation.id, payload), applyQuotation, 'Quotation saved');
    },
    () => toast.error('Please fix the highlighted fields')
  );

  const discardChanges = () => {
    if (quotation) reset(toEditValues(quotation));
  };

  // AI instruction: never sent together with manual changes
  const submitInstruction = instructionForm.handleSubmit(
    async ({ instruction }) => {
      if (!quotation || manualPayload) return;
      await runWrite(
        'instruction',
        () =>
          quotationsService.applyInstruction(quotation.id, {
            expectedUpdatedAt: quotation.updatedAt,
            instruction: instruction.trim(),
          }),
        (updated) => {
          applyQuotation(updated);
          instructionForm.reset({ instruction: '' });
        },
        'Draft updated with AI'
      );
    },
    () => toast.error('Fix the instruction first')
  );

  const transition = (kind: DetailAction, request: (quotationId: number) => Promise<Quotation>, message: string) => {
    if (!quotation) return Promise.resolve();
    const quotationId = quotation.id;
    return runWrite(kind, () => request(quotationId), applyQuotation, message);
  };

  const createRevision = (validUntil: string) => {
    if (!quotation) return Promise.resolve();
    return runWrite(
      'revision',
      () => quotationsService.createRevision(quotation.id, { validUntil }),
      (revision) => router.push(`/admin/quotations/${revision.id}`),
      (revision) => `Revision ${revision.quoteNumber} created`
    );
  };

  const removeQuotation = () => {
    if (!quotation) return Promise.resolve();
    return runWrite(
      'delete',
      () => quotationsService.remove(quotation.id),
      () => router.push('/admin/quotations'),
      'Quotation deleted'
    );
  };

  return {
    permissions,
    quotation,
    isLoading,
    loadError,
    reload,
    reloadLatest,
    actionError,
    clearActionError: () => setActionError(null),
    pending,
    isBusy: pending !== null,
    aiRetryIn: aiCooldown.remaining,
    form,
    itemsArray,
    addItem: () => itemsArray.append(newItemValues()),
    manualPayload,
    hasManualChanges: manualPayload !== null,
    saveChanges,
    discardChanges,
    instructionForm,
    submitInstruction,
    actions: {
      markSent: () => transition('markSent', quotationsService.markSent, 'Quotation marked as sent'),
      accept: () => transition('accept', quotationsService.accept, 'Quotation accepted'),
      reject: () => transition('reject', quotationsService.reject, 'Quotation rejected'),
      cancel: () => transition('cancel', quotationsService.cancel, 'Quotation cancelled'),
      createRevision,
      remove: removeQuotation,
    },
  };
}

export type QuotationDetailLogic = ReturnType<typeof useQuotationDetailLogic>;
