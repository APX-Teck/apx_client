'use client';

import React from 'react';
import { Loader2, Save, Undo2 } from 'lucide-react';

interface Props {
  busy: boolean;
  saving: boolean;
  onSave: () => void;
  onDiscard: () => void;
}

// Shown while manual edits are unsaved. Totals stay "not calculated" until the save succeeds.
export function SaveChangesBar({ busy, saving, onSave, onDiscard }: Props) {
  return (
    <div className="sticky bottom-4 z-30">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-white/95 dark:bg-[#151515]/95 backdrop-blur-xl px-5 py-4 shadow-[0_10px_40px_rgba(0,0,0,0.12)]">
        <div>
          <p className="text-sm font-extrabold text-amber-800 dark:text-amber-300">Unsaved changes</p>
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">Totals are not calculated until you save.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onDiscard}
            disabled={busy}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-300 bg-white dark:bg-white/5 border border-gray-200/80 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/10 transition-colors disabled:opacity-50"
          >
            <Undo2 size={16} /> Discard
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={busy}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 shadow-lg shadow-indigo-500/30 transition-all disabled:opacity-50"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
