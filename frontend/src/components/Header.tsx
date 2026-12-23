import { LayoutGrid, Network, Zap, Loader2 } from 'lucide-react';
import type { AppView, ToolId } from '../types/finagent';

interface HeaderProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  onRunChallenge: () => void;
  isExecuting: boolean;
  activeToolId: ToolId | null;
}

export function FinAgentLogo() {
  return (
    <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6366F1]/25 via-[#111827] to-[#10B981]/25 border border-white/12 shadow-[0_0_24px_rgba(99,102,241,0.25)]">
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="finLogoGrad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>
        <path
          d="M12 2.5L20.5 7.25V16.75L12 21.5L3.5 16.75V7.25L12 2.5Z"
          stroke="url(#finLogoGrad)"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M7.5 14.5L10.5 11.2L13 13.2L16.8 8.5"
          stroke="#10B981"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="16.8" cy="8.5" r="1.6" fill="#10B981" />
      </svg>
    </div>
  );
}

export function Header({
  activeView,
  onChangeView,
  onRunChallenge,
  isExecuting,
  activeToolId,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 w-full px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#0B0F19]/85 px-4 py-2.5 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.4)] lg:flex-nowrap lg:gap-6">
        {/* Left: Brand + Tech Pill */}
        <div className="flex min-w-0 items-center gap-3">
          <FinAgentLogo />
          <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-0.5 sm:flex-nowrap">
            <h1 className="whitespace-nowrap text-[15px] font-bold tracking-tight text-white sm:text-base">
              FinAgent AI
            </h1>
            <span className="hidden h-3.5 w-px bg-white/12 sm:inline-block" aria-hidden="true" />
            <span className="hidden whitespace-nowrap rounded-full border border-white/[0.09] bg-white/[0.03] px-2.5 py-0.5 font-mono text-[11px] font-medium text-zinc-400 xl:inline-flex items-center gap-1.5">
              Powered by LangGraph <span className="text-zinc-600">•</span> Groq <span className="text-zinc-600">•</span> Tavily
            </span>
          </div>
        </div>

        {/* Center/Right: Status Pill + View Switcher + Challenge CTA */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 ml-auto">
          {/* Live System Status Pill */}
          <div
            className="hidden md:flex items-center gap-2 rounded-full border border-white/[0.09] bg-[#111827]/90 px-3 py-1.5 text-xs font-medium text-zinc-300 whitespace-nowrap shrink-0"
            role="status"
            aria-live="polite"
          >
            <span className="relative flex h-2 w-2 shrink-0">
              {isExecuting ? (
                <>
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#6366F1] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#6366F1]" />
                </>
              ) : (
                <>
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10B981]" />
                </>
              )}
            </span>
            <span className="font-mono text-[11px] tabular-nums">
              {isExecuting
                ? activeToolId
                  ? `Running ${activeToolId}`
                  : 'Orchestrating...'
                : 'Agent Ready • 6 Tools Active'}
            </span>
          </div>

          {/* View Switcher */}
          <div
            className="flex items-center rounded-xl border border-white/[0.08] bg-[#09090B]/80 p-1 shrink-0"
            role="tablist"
            aria-label="Workspace view"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'dashboard'}
              onClick={() => onChangeView('dashboard')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeView === 'dashboard'
                  ? 'bg-[#1F2937] text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'overview'}
              onClick={() => onChangeView('overview')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeView === 'overview'
                  ? 'bg-[#1F2937] text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Agent Overview</span>
            </button>
          </div>

          {/* Primary Glowing CTA */}
          <button
            type="button"
            onClick={onRunChallenge}
            disabled={isExecuting}
            className="group relative inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#10B981] to-[#6366F1] p-[1px] text-xs font-semibold text-white shadow-[0_0_24px_rgba(16,185,129,0.22)] transition-all hover:shadow-[0_0_30px_rgba(99,102,241,0.38)] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer shrink-0 whitespace-nowrap"
          >
            <span className="inline-flex items-center gap-1.5 rounded-[11px] bg-[#0B0F19]/85 px-3.5 py-2 transition-colors group-hover:bg-[#0B0F19]/55">
              {isExecuting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#10B981]" />
              ) : (
                <Zap className="h-3.5 w-3.5 text-[#10B981]" />
              )}
              <span>{isExecuting ? 'Executing...' : 'Run Challenge Scenario'}</span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
