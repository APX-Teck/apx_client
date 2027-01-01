import { z } from 'zod';
import {
  CONTACT_PATTERNS,
  DATE_ONLY_REGEX,
  EMAIL_REGEX,
  GSTIN_REGEX,
  GST_STATES,
  INSTRUCTION_MAX_LENGTH,
  MAX_ITEMS,
  MAX_MONEY,
  MAX_QUANTITY,
  PHONE_REGEX,
  PROMPT_MAX_LENGTH,
  SAC_HSN_REGEX,
  TERMS_MAX_LENGTH,
  TERMS_MIN_LENGTH,
} from '../_lib/quotation.constants';
import { hasAtMostTwoDecimals, todayIST } from '../_lib/quotation.utils';

// ________________________ Shared rules ________________________

export const containsContactDetails = (text: string) => CONTACT_PATTERNS.some((pattern) => pattern.test(text));

const futureOrTodayDate = (label: string) =>
  z
    .string()
    .regex(DATE_ONLY_REGEX, `${label} must be a date`)
    .refine((value) => value >= todayIST(), `${label} cannot be in the past`);

const optionalEmail = z
  .string()
  .trim()
  .max(254, 'Email must be at most 254 characters')
  .refine((value) => value === '' || EMAIL_REGEX.test(value), 'Enter a valid email address');

const gstinField = z
  .string()
  .trim()
  .toUpperCase()
  .refine((value) => value === '' || GSTIN_REGEX.test(value), 'GSTIN format is invalid')
  .refine((value) => value === '' || value.slice(0, 2) in GST_STATES, 'GSTIN has an unknown state code');

const stateField = z.string();

const promptField = z
  .string()
  .trim()
  .min(10, 'Prompt must be at least 10 characters')
  .max(PROMPT_MAX_LENGTH, `Prompt must be at most ${PROMPT_MAX_LENGTH} characters`)
  .refine((text) => !containsContactDetails(text), 'Remove email addresses, phone numbers and GSTINs from the prompt');

// GSTIN decides the place of supply. A state on its own is allowed. One of the two is required.
const checkPlaceOfSupply = (
  data: { clientGSTIN: string; clientStateCode: string },
  ctx: z.RefinementCtx
) => {
  if (!data.clientGSTIN && !data.clientStateCode) {
    ctx.addIssue({
      code: 'custom',
      path: ['clientStateCode'],
      message: 'Pick the client state or enter a GSTIN',
    });
  }
  if (data.clientGSTIN && data.clientStateCode && data.clientGSTIN.slice(0, 2) !== data.clientStateCode) {
    ctx.addIssue({
      code: 'custom',
      path: ['clientGSTIN'],
      message: 'GSTIN state code does not match the client state',
    });
  }
};

// ________________________ Create: step 1 (client) and step 2 (prompt) ________________________

export const CREATE_CLIENT_FIELDS = [
  'serviceId',
  'leadId',
  'clientName',
  'clientBusiness',
  'clientEmail',
  'clientPhone',
  'clientAddress',
  'clientStateCode',
  'clientGSTIN',
  'validUntil',
] as const;

const clientSchemaShape = {
  serviceId: z.number({ error: 'Select a service' }).int().positive('Select a service'),
  leadId: z.number().int().positive().nullable(),
  clientName: z.string().trim().min(2, 'Client name must be at least 2 characters').max(200, 'Max 200 characters'),
  clientBusiness: z.string().trim().max(200, 'Max 200 characters'),
  clientEmail: optionalEmail,
  clientPhone: z.string().trim().regex(PHONE_REGEX, 'Enter a valid phone number'),
  clientAddress: z.string().trim().min(5, 'Address must be at least 5 characters').max(500, 'Max 500 characters'),
  clientStateCode: stateField,
  clientGSTIN: gstinField,
  validUntil: futureOrTodayDate('Valid until'),
};

export const createQuotationFormSchema = z
  .object({
    ...clientSchemaShape,
    prompt: promptField,
  })
  .superRefine((data, ctx) => checkPlaceOfSupply(data, ctx));

export type CreateQuotationFormValues = z.infer<typeof createQuotationFormSchema>;

// ________________________ AI instruction (detail page) ________________________

export const instructionFormSchema = z.object({
  instruction: z
    .string()
    .trim()
    .min(10, 'Instruction must be at least 10 characters')
    .max(INSTRUCTION_MAX_LENGTH, `Instruction must be at most ${INSTRUCTION_MAX_LENGTH} characters`)
    .refine((text) => !containsContactDetails(text), 'Remove email addresses, phone numbers and GSTINs from the instruction'),
});

export type InstructionFormValues = z.infer<typeof instructionFormSchema>;

// ________________________ Manual edit (DRAFT) ________________________

export const quotationItemFormSchema = z.object({
  name: z.string().trim().min(1, 'Item name is required').max(200, 'Max 200 characters'),
  description: z.string().trim().max(2000, 'Max 2000 characters'),
  sacHsnCode: z.string().trim().refine((value) => value === '' || SAC_HSN_REGEX.test(value), 'SAC/HSN must be 4 to 8 digits'),
  unit: z.string().trim().max(20, 'Max 20 characters'),
  quantity: z
    .number({ error: 'Quantity is required' })
    .positive('Quantity must be greater than 0')
    .max(MAX_QUANTITY, 'Quantity is too large')
    .refine(hasAtMostTwoDecimals, 'Quantity can have at most 2 decimal places'),
  priceType: z.enum(['TAX_INCLUSIVE', 'TAX_EXCLUSIVE']),
  unitPrice: z
    .number({ error: 'Enter a number' })
    .min(0, 'Price cannot be negative')
    .max(MAX_MONEY, 'Price is too large')
    .refine(hasAtMostTwoDecimals, 'Price can have at most 2 decimal places')
    .nullable(),
  gstRate: z
    .number({ error: 'Enter a number' })
    .min(0, 'GST rate must be between 0 and 100')
    .max(100, 'GST rate must be between 0 and 100')
    .refine(hasAtMostTwoDecimals, 'GST rate can have at most 2 decimal places')
    .nullable(),
});

export const quotationEditSchema = z
  .object({
    clientName: clientSchemaShape.clientName,
    clientBusiness: clientSchemaShape.clientBusiness,
    clientEmail: optionalEmail,
    clientPhone: clientSchemaShape.clientPhone,
    clientAddress: clientSchemaShape.clientAddress,
    clientStateCode: stateField,
    clientGSTIN: gstinField,
    validUntil: futureOrTodayDate('Valid until'),
    items: z
      .array(quotationItemFormSchema)
      .min(1, 'Add at least one item')
      .max(MAX_ITEMS, `At most ${MAX_ITEMS} items are allowed`),
  })
  .superRefine((data, ctx) => checkPlaceOfSupply(data, ctx));

export type QuotationItemFormValues = z.infer<typeof quotationItemFormSchema>;
export type QuotationEditValues = z.infer<typeof quotationEditSchema>;

// ________________________ Revision ________________________

export const revisionFormSchema = z.object({
  validUntil: futureOrTodayDate('Valid until'),
});

export type RevisionFormValues = z.infer<typeof revisionFormSchema>;

// ________________________ Terms templates ________________________

const termsContentField = z
  .string()
  .trim()
  .min(TERMS_MIN_LENGTH, `Content must be at least ${TERMS_MIN_LENGTH} characters`)
  .max(TERMS_MAX_LENGTH, `Content must be at most ${TERMS_MAX_LENGTH} characters`);

export const termsContentFormSchema = z.object({
  content: termsContentField,
});

export const termsCreateFormSchema = z.object({
  serviceId: z.number({ error: 'Select a service' }).int().positive('Select a service'),
  content: termsContentField,
  isActive: z.boolean(),
});

export type TermsContentFormValues = z.infer<typeof termsContentFormSchema>;
export type TermsCreateFormValues = z.infer<typeof termsCreateFormSchema>;
