import React from 'react';

// Label and value pair for read-only details
export function DefinitionRow({ label, value, className }: { label: string; value: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <dt className="text-[11px] font-extrabold uppercase tracking-wider text-gray-400">{label}</dt>
      <dd className="mt-1 text-sm font-semibold text-gray-900 dark:text-white break-words">{value || '—'}</dd>
    </div>
  );
}
