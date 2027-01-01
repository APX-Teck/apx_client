import React from 'react';

export default function QuotationsLoading() {
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-pulse">
      <div className="flex justify-between items-end mb-6">
        <div>
          <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded w-64 mb-2" />
          <div className="h-4 bg-gray-100 dark:bg-gray-800/50 rounded w-96" />
        </div>
        <div className="h-11 w-44 bg-gray-200 dark:bg-[#161b22] rounded-2xl" />
      </div>
      <div className="h-11 w-80 rounded-2xl bg-gray-200 dark:bg-white/10" />
      <div className="h-40 rounded-[2rem] bg-white/80 dark:bg-[#111111]/80 border border-gray-100 dark:border-white/10" />
      <div className="h-96 rounded-[2rem] bg-white/80 dark:bg-[#111111]/80 border border-gray-100 dark:border-white/10" />
    </div>
  );
}
