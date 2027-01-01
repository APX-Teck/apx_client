'use client';

import React from 'react';
import { Search, X } from 'lucide-react';
import type { Service } from '@/services/admin/services.service';
import { inputClass, Field } from '@/app/(roles)/(admin)/admin/invoices/_components/FormPrimitives';
import type { QuotationFilters as FilterState } from '../_hooks/useQuotationsLogic';
import { STATUS_FILTER_OPTIONS } from '../_lib/quotation.constants';
import { financialYearOptions } from '../_lib/quotation.utils';

interface Props {
  filters: FilterState;
  onChange: (patch: Partial<FilterState>) => void;
  onClear: () => void;
  hasActiveFilters: boolean;
  dateRangeError: string | null;
  services: Service[];
}

const FY_OPTIONS = financialYearOptions(4);

export function QuotationFilters({ filters, onChange, onClear, hasActiveFilters, dateRangeError, services }: Props) {
  return (
    <section className="bg-white/80 dark:bg-[#111111]/80 backdrop-blur-xl rounded-[2rem] border border-gray-100/80 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-5 sm:p-6 space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-4">
        <div className="md:col-span-2 xl:col-span-2 relative group">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
          <input
            type="search"
            value={filters.search}
            maxLength={100}
            onChange={(event) => onChange({ search: event.target.value })}
            placeholder="Search quote no., client or business"
            aria-label="Search quotations"
            className={`${inputClass()} pl-11`}
          />
        </div>

        <Field label="Status">
          <select value={filters.status} onChange={(event) => onChange({ status: event.target.value as FilterState['status'] })} className={inputClass()}>
            {STATUS_FILTER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Service">
          <select value={filters.serviceId} onChange={(event) => onChange({ serviceId: event.target.value })} className={inputClass()}>
            <option value="ALL">All services</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Financial year">
          <select value={filters.financialYear} onChange={(event) => onChange({ financialYear: event.target.value })} className={inputClass()}>
            <option value="ALL">All years</option>
            {FY_OPTIONS.map((fy) => (
              <option key={fy} value={fy}>
                {fy}
              </option>
            ))}
          </select>
        </Field>

        <div className="flex items-end">
          <button
            type="button"
            onClick={onClear}
            disabled={!hasActiveFilters}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-300 bg-white dark:bg-white/5 border border-gray-200/80 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <X size={16} /> Clear filters
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
        <Field label="Created from" error={dateRangeError ?? undefined}>
          <input
            type="date"
            value={filters.fromDate}
            max={filters.toDate || undefined}
            onChange={(event) => onChange({ fromDate: event.target.value })}
            className={inputClass(!!dateRangeError)}
          />
        </Field>
        <Field label="Created to">
          <input
            type="date"
            value={filters.toDate}
            min={filters.fromDate || undefined}
            onChange={(event) => onChange({ toDate: event.target.value })}
            className={inputClass(!!dateRangeError)}
          />
        </Field>
      </div>
    </section>
  );
}
