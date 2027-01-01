'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useWatch, type FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { quotationsService } from '@/services/admin/quotations.service';
import { termsTemplatesService } from '@/services/admin/termsTemplates.service';
import { servicesAdminService, type Service } from '@/services/admin/services.service';
import { leadsService } from '@/services/admin/leads.service';
import type { Lead } from '@/app/types/lead.types';
import type { CreateQuotationPayload } from '@/app/types/quotation.types';
import { getApiError, type ApiErrorInfo } from '@/lib/api/apiError';
import { useCountdown } from '@/hooks/useCountdown';
import { DEFAULT_VALID_DAYS, GST_STATES, addDays } from '../_lib/quotation.constants';
import { todayIST } from '../_lib/quotation.utils';
import {
  CREATE_CLIENT_FIELDS,
  createQuotationFormSchema,
  type CreateQuotationFormValues,
} from '../_schemas/quotation.schema';

export const getDefaultCreateValues = (): CreateQuotationFormValues => ({
  serviceId: 0, // 0 = nothing selected; the schema rejects it
  leadId: null,
  clientName: '',
  clientBusiness: '',
  clientEmail: '',
  clientPhone: '',
  clientAddress: '',
  clientStateCode: '',
  clientGSTIN: '',
  validUntil: addDays(todayIST(), DEFAULT_VALID_DAYS),
  prompt: '',
});

export const toCreatePayload = (values: CreateQuotationFormValues): CreateQuotationPayload => ({
  serviceId: values.serviceId,
  leadId: values.leadId,
  clientName: values.clientName.trim(),
  clientBusiness: values.clientBusiness.trim() || null,
  clientEmail: values.clientEmail.trim() || null,
  clientPhone: values.clientPhone.trim(),
  clientAddress: values.clientAddress.trim(),
  clientStateCode: values.clientStateCode || null,
  clientGSTIN: values.clientGSTIN || null,
  validUntil: values.validUntil,
  prompt: values.prompt.trim(),
});

const CLIENT_FIELD_SET = new Set<string>(CREATE_CLIENT_FIELDS);

export function useQuotationCreateLogic() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [services, setServices] = useState<Service[]>([]);
  const [servicesWithTerms, setServicesWithTerms] = useState<Set<number>>(new Set());
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isReferenceLoading, setIsReferenceLoading] = useState(true);
  const [referenceError, setReferenceError] = useState<ApiErrorInfo | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<ApiErrorInfo | null>(null);
  const cooldown = useCountdown();

  const form = useForm<CreateQuotationFormValues>({
    resolver: zodResolver(createQuotationFormSchema),
    mode: 'onTouched',
    defaultValues: getDefaultCreateValues(),
  });
  const { register, control, setValue, getValues, trigger, setError, handleSubmit, formState } = form;

  const gstin = useWatch({ control, name: 'clientGSTIN' });
  const prompt = useWatch({ control, name: 'prompt' });
  const clientName = useWatch({ control, name: 'clientName' });

  // Services, leads and which services already have an active terms template
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      servicesAdminService.getServices({ limit: 100 }),
      termsTemplatesService.list({ page: 1, limit: 100, isActive: true }),
      leadsService.getLeads(),
    ])
      .then(([serviceList, termsPage, leadList]) => {
        if (cancelled) return;
        setServices(serviceList.filter((service) => service.isActive));
        setServicesWithTerms(new Set(termsPage.data.map((template) => template.serviceId)));
        setLeads(leadList);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const info = getApiError(err, 'Failed to load the form options');
        setReferenceError(info);
        toast.error(info.message);
      })
      .finally(() => {
        if (!cancelled) setIsReferenceLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // A GSTIN starts with the holder's state code, so it fills the client state (same rule as invoices)
  useEffect(() => {
    const code = gstin?.trim().slice(0, 2);
    if (code?.length === 2 && GST_STATES[code] && code !== getValues('clientStateCode')) {
      setValue('clientStateCode', code, { shouldValidate: true });
    }
  }, [gstin, getValues, setValue]);

  // Picking a lead fills the empty client fields. Anything the admin already typed is kept.
  const applyLead = (value: string) => {
    const leadId = Number(value);
    const lead = leads.find((item) => item.id === leadId);
    if (!lead) return;
    if (!getValues('clientName').trim()) setValue('clientName', lead.fullName);
    if (!getValues('clientPhone').trim()) setValue('clientPhone', lead.phone);
    if (!getValues('clientEmail').trim() && lead.email) setValue('clientEmail', lead.email);
    if (!getValues('clientBusiness').trim() && lead.businessName) setValue('clientBusiness', lead.businessName);
  };

  const goToPrompt = async () => {
    const valid = await trigger([...CREATE_CLIENT_FIELDS]);
    if (valid) setStep(2);
  };

  const goToClient = () => setStep(1);

  const submit = handleSubmit(
    async (values) => {
      // isSubmitting blocks a second submit; the button is also disabled while it is set
      if (isSubmitting || cooldown.remaining > 0) return;
      setIsSubmitting(true);
      setSubmitError(null);
      try {
        const quotation = await quotationsService.create(toCreatePayload(values));
        toast.success(`Quotation ${quotation.quoteNumber} drafted`);
        router.push(`/admin/quotations/${quotation.id}`);
      } catch (error) {
        // The prompt and client fields stay as typed, so nothing needs retyping
        const info = getApiError(error, 'Failed to create the quotation');
        setSubmitError(info);
        toast.error(info.message);
        if (info.status === 429 && info.retryAfterSeconds) cooldown.start(info.retryAfterSeconds);
        const fieldNames = Object.keys(info.fieldErrors);
        fieldNames.forEach((name) => {
          setError(name as keyof CreateQuotationFormValues, { type: 'server', message: info.fieldErrors[name][0] });
        });
        if (fieldNames.some((name) => CLIENT_FIELD_SET.has(name))) setStep(1);
      } finally {
        setIsSubmitting(false);
      }
    },
    (invalid: FieldErrors<CreateQuotationFormValues>) => {
      if (Object.keys(invalid).some((name) => CLIENT_FIELD_SET.has(name))) setStep(1);
      toast.error('Please fix the highlighted fields');
    }
  );

  return {
    step,
    goToPrompt,
    goToClient,
    form: { register, errors: formState.errors },
    services,
    servicesWithTerms,
    leads,
    applyLead,
    isReferenceLoading,
    referenceError,
    prompt: prompt ?? '',
    clientName: clientName ?? '',
    submit,
    isSubmitting,
    submitError,
    cooldownRemaining: cooldown.remaining,
  };
}
