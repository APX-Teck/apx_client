import apiClient from '@/lib/api/axios';
import {
  CreateQuotationPayload,
  PaginatedResult,
  Quotation,
  QuotationInstructionPayload,
  QuotationListParams,
  QuotationRevisionPayload,
  QuotationSummary,
  UpdateQuotationPayload,
} from '@/app/types/quotation.types';

const BASE = '/admin/quotations';

// The server gives Claude 30 seconds. The client waits longer so it never gives up before the server answers.
export const AI_REQUEST_TIMEOUT_MS = 60_000;

// Errors are not swallowed here: the caller maps the status to a message (see lib/api/apiError.ts).
export const quotationsService = {
  list: async (params: QuotationListParams): Promise<PaginatedResult<QuotationSummary>> => {
    const response = await apiClient.get(BASE, { params });
    return response.data.data;
  },

  getById: async (id: number): Promise<Quotation> => {
    const response = await apiClient.get(`${BASE}/${id}`);
    return response.data.data;
  },

  // AI call: no retry from the client, so a double click cannot create two drafts.
  create: async (payload: CreateQuotationPayload): Promise<Quotation> => {
    const response = await apiClient.post(BASE, payload, { timeout: AI_REQUEST_TIMEOUT_MS });
    return response.data.data;
  },

  updateDraft: async (id: number, payload: UpdateQuotationPayload): Promise<Quotation> => {
    const response = await apiClient.patch(`${BASE}/${id}`, payload);
    return response.data.data;
  },

  // AI call: updates the draft from a free-text instruction.
  applyInstruction: async (id: number, payload: QuotationInstructionPayload): Promise<Quotation> => {
    const response = await apiClient.patch(`${BASE}/${id}`, payload, { timeout: AI_REQUEST_TIMEOUT_MS });
    return response.data.data;
  },

  markSent: async (id: number): Promise<Quotation> => {
    const response = await apiClient.patch(`${BASE}/${id}/mark-sent`);
    return response.data.data;
  },

  accept: async (id: number): Promise<Quotation> => {
    const response = await apiClient.patch(`${BASE}/${id}/accept`);
    return response.data.data;
  },

  reject: async (id: number): Promise<Quotation> => {
    const response = await apiClient.patch(`${BASE}/${id}/reject`);
    return response.data.data;
  },

  cancel: async (id: number): Promise<Quotation> => {
    const response = await apiClient.patch(`${BASE}/${id}/cancel`);
    return response.data.data;
  },

  // Creates a new DRAFT revision. The source quotation is not changed.
  createRevision: async (id: number, payload: QuotationRevisionPayload = {}): Promise<Quotation> => {
    const response = await apiClient.post(`${BASE}/${id}/revisions`, payload);
    return response.data.data;
  },

  remove: async (id: number): Promise<void> => {
    await apiClient.delete(`${BASE}/${id}`);
  },
};
