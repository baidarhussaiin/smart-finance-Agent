import { ArrowUp, Loader2, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { QUICK_FILTER_CHIPS } from '../lib/initialData';
import type { ToolId } from '../types/finagent';

interface FloatingPromptDockProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: (prompt: string, forcedTool: ToolId | 'all') => void;
  activeFilter: ToolId | 'all';
  onChangeFilter: (filter: ToolId | 'all') => void;
  isExecuting: boolean;
  hasMessages: boolean;
  onClearChat: () => void;
}

export function FloatingPromptDock({
  value,
  onChange,
  onSubmit,
  activeFilter,
  onChangeFilter,
  isExecuting,
  hasMessages,
  onClearChat,
}: FloatingPromptDockProps) {
  const [focused, setFocused] = useState(false);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || isExecuting) return;
    onSubmit(trimmed, activeFilter);
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 px-3 pb-3 pt-6 sm:px-5 sm:pb-4 bg-gradient-to-t from-[#09090B] via-[#09090B]/88 to-transparent">
      <div className="pointer-events-auto mx-auto max-w-3xl">
        <div
          className={`rounded-2xl border bg-[#0B0F19]/92 p-2.5 backdrop-blur-xl transition-all shadow-[0_14px_40px_rgba(0,0,0,0.65)] ${
            focused
              ? 'border-[#6366F1]/65 shadow-[0_0_0_3px_rgba(99,102,241,0.16),0_14px_40px_rgba(0,0,0,0.65)]'
              : 'border-white/[0.11]'
          }`}
        >
          {/* Quick-tool filter chips */}
          <div className="bento-scroll mb-2 flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {QUICK_FILTER_CHIPS.map((chip) => {
              const isSelected = activeFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => {
                    onChangeFilter(chip.id);
                    if (chip.templatePrompt && !value.trim()) {
                      onChange(chip.templatePrompt);
                    }
                  }}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#6366F1]/55 bg-[#6366F1]/18 text-indigo-100'
                      : 'border-white/[0.07] bg-white/[0.03] text-zinc-400 hover:border-white/15 hover:text-zinc-200'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}

            {hasMessages && (
              <button
                type="button"
                onClick={onClearChat}
                className="ml-auto inline-flex items-center gap-1 rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 text-[11px] text-zinc-400 hover:border-red-500/35 hover:text-red-300 whitespace-nowrap shrink-0 cursor-pointer"
                title="Clear conversation and return to Hero Bento grid"
              >
                <Trash2 className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>

          {/* Input Row */}
          <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="Ask FinAgent to search finance news, run AST math, check UTC/PKT, or save a note..."
              aria-label="Prompt input for FinAgent AI"
              disabled={isExecuting}
              className="min-w-0 flex-1 bg-transparent px-2.5 py-2 text-[13.5px] text-white placeholder-zinc-500 outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!value.trim() || isExecuting}
              aria-label="Send prompt"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#10B981] to-[#6366F1] text-white shadow-[0_0_20px_rgba(16,185,129,0.28)] transition-all hover:opacity-95 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            >
              {isExecuting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowUp className="h-4 w-4" />
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
