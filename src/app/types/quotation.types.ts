// Mirrors BACKEND/src/modules/quotation and BACKEND/src/modules/termsTemplate.
// Decimal columns are serialized as strings by the API; dates are ISO strings.

export type QuotationStatus = 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';
export type QuotationPriceType = 'TAX_INCLUSIVE' | 'TAX_EXCLUSIVE';
export type QuotationSupplyType = 'INTRA_STATE' | 'INTER_STATE';

export interface QuotationServiceRef {
  id: number;
  name: string;
  slug: string;
}

export interface QuotationItem {
  id: number;
  quotationId: number;
  sortOrder: number;
  name: string;
  description: string | null;
  sacHsnCode: string | null;
  unit: string | null;
  quantity: string;
  priceType: QuotationPriceType;
  unitPrice: string | null;
  gstRate: string | null;
  lineSubtotal: string;
  cgstAmount: string;
  sgstAmount: string;
  igstAmount: string;
  lineTotal: string;
}

// Row shape returned by GET /admin/quotations
export interface QuotationSummary {
  id: number;
  quoteNumber: string;
  financialYear: string;
  sequenceNo: number;
  revisionNumber: number;
  revisionOfId: number | null;
  status: QuotationStatus;
  clientName: string;
  clientBusiness: string | null;
  totalAmount: string;
  validUntil: string;
  sentAt: string | null;
  acceptedAt: string | null;
  rejectedAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  service: { id: number; name: string };
}

// Full record returned by GET /admin/quotations/:id and by every write
export interface Quotation extends Omit<QuotationSummary, 'service'> {
  serviceId: number;
  service: QuotationServiceRef;
  leadId: number | null;
  lead: { id: number; fullName: string; phone: string } | null;
  termsTemplateId: number | null;
  termsSnapshot: string;
  clientEmail: string | null;
  clientPhone: string;
  clientAddress: string;
  clientStateCode: string | null;
  clientGSTIN: string | null;
  sellerStateCode: string;
  placeOfSupplyCode: string;
  supplyType: QuotationSupplyType;
  prompt: string;
  aiModel: string | null;
  subtotal: string;
  cgst: string;
  sgst: string;
  igst: string;
  totalAmount: string;
  createdBy: { id: number; fullName: string };
  revisionOf: { id: number; quoteNumber: string; revisionNumber: number } | null;
  items: QuotationItem[];
  updatedAt: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: Pagination;
}

export interface QuotationListParams {
  page: number;
  limit: number;
  search?: string;
  status?: QuotationStatus;
  serviceId?: number;
  financialYear?: string;
  fromDate?: string;
  toDate?: string;
}

export interface QuotationClientFields {
  clientName: string;
  clientBusiness?: string | null;
  clientEmail?: string | null;
  clientPhone: string;
  clientAddress: string;
  clientStateCode?: string | null;
  clientGSTIN?: string | null;
  validUntil: string; // YYYY-MM-DD
}

export interface CreateQuotationPayload extends QuotationClientFields {
  serviceId: number;
  leadId?: number | null;
  prompt: string;
}

export interface QuotationItemPayload {
  name: string;
  description: string | null;
  sacHsnCode: string | null;
  unit: string | null;
  quantity: number;
  priceType: QuotationPriceType;
  unitPrice: number | null;
  gstRate: number | null;
}

// Manual edit. Never combined with an instruction.
export type UpdateQuotationPayload = Partial<QuotationClientFields> & {
  expectedUpdatedAt: string;
  items?: QuotationItemPayload[];
};

// AI edit. Never combined with manual changes.
export interface QuotationInstructionPayload {
  expectedUpdatedAt: string;
  instruction: string;
}

export interface QuotationRevisionPayload {
  validUntil?: string;
}

// Terms templates

export interface TermsTemplateSummary {
  id: number;
  serviceId: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  service: QuotationServiceRef;
}

// GET /admin/terms-templates/:id and GET /service/:serviceId include the content
export interface TermsTemplate extends TermsTemplateSummary {
  content: string;
}

export interface TermsTemplateListParams {
  page: number;
  limit: number;
  search?: string;
  isActive?: boolean;
}

export interface CreateTermsTemplatePayload {
  serviceId: number;
  content: string;
  isActive?: boolean;
}
