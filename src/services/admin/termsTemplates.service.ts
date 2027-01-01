import apiClient from '@/lib/api/axios';
import {
  CreateTermsTemplatePayload,
  PaginatedResult,
  TermsTemplate,
  TermsTemplateListParams,
  TermsTemplateSummary,
} from '@/app/types/quotation.types';

const BASE = '/admin/terms-templates';

// Errors are not swallowed here: the caller maps the status to a message (see lib/api/apiError.ts).
export const termsTemplatesService = {
  list: async (params: TermsTemplateListParams): Promise<PaginatedResult<TermsTemplateSummary>> => {
    // The API expects the string form of the boolean filter
    const query = {
      page: params.page,
      limit: params.limit,
      search: params.search || undefined,
      isActive: params.isActive === undefined ? undefined : String(params.isActive),
    };
    const response = await apiClient.get(BASE, { params: query });
    return response.data.data;
  },

  getById: async (id: number): Promise<TermsTemplate> => {
    const response = await apiClient.get(`${BASE}/${id}`);
    return response.data.data;
  },

  // Returns 404 when the service has no active template
  getActiveByService: async (serviceId: number): Promise<TermsTemplate> => {
    const response = await apiClient.get(`${BASE}/service/${serviceId}`);
    return response.data.data;
  },

  create: async (payload: CreateTermsTemplatePayload): Promise<TermsTemplate> => {
    const response = await apiClient.post(BASE, payload);
    return response.data.data;
  },

  updateContent: async (id: number, content: string): Promise<TermsTemplate> => {
    const response = await apiClient.patch(`${BASE}/${id}`, { content });
    return response.data.data;
  },

  updateStatus: async (id: number, isActive: boolean): Promise<TermsTemplate> => {
    const response = await apiClient.patch(`${BASE}/${id}/status`, { isActive });
    return response.data.data;
  },

  remove: async (id: number): Promise<void> => {
    await apiClient.delete(`${BASE}/${id}`);
  },
};
