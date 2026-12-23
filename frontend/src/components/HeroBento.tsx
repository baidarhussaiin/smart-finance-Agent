import {
  ArrowRight,
  Clock,
  FolderSearch,
  Rocket,
  TrendingUp,
} from 'lucide-react';
import { HERO_PROMPT_PRESETS } from '../lib/initialData';
import type { PromptPreset } from '../types/finagent';

interface HeroBentoProps {
  onSelectPreset: (preset: PromptPreset) => void;
}

const PRESET_ICON: Record<string, typeof Rocket> = {
  'preset-challenge': Rocket,
  'preset-compound': TrendingUp,
  'preset-timezone': Clock,
  'preset-notes': FolderSearch,
};

const PIPELINE_NODES = [
  { label: 'User Query', sub: 'Natural intent', accent: 'text-zinc-200 border-white/12 bg-white/[0.04]' },
  { label: 'LangGraph Router', sub: 'State planning', accent: 'text-indigo-200 border-[#6366F1]/40 bg-[#6366F1]/12' },
  { label: 'Parallel Tools', sub: '6 integrated nodes', accent: 'text-emerald-200 border-[#10B981]/40 bg-[#10B981]/12' },
  { label: 'Synthesized Brief', sub: 'Structured output', accent: 'text-white border-white/20 bg-white/[0.07]' },
];

export function HeroBento({ onSelectPreset }: HeroBentoProps) {
  return (
    <div className="space-y-4 animate-fade-slide-up">
      {/* Main Intro Bento Tile */}
      <div className="bento-card relative overflow-hidden rounded-2xl p-5 sm:p-6">
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#6366F1]/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-20 left-10 h-48 w-48 rounded-full bg-[#10B981]/12 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-zinc-400">
            <span className="text-[#10B981] font-medium">FinAgent Orchestration Workspace</span>
            <span aria-hidden="true">·</span>
            <span>Dec 2026 Live Session</span>
          </div>

          <h2 className="mt-2.5 max-w-2xl text-2xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-[30px] sm:leading-[1.15]">
            Autonomous Financial Research &amp; Multi-Tool Execution
          </h2>

          <p className="mt-2.5 max-w-2xl text-[13.5px] leading-relaxed text-zinc-400">
            Dispatch real-time market queries, verify macroeconomic concepts, execute zero-eval AST math,
            track UTC and Asia/Karachi (PKT) sessions, and persist executive summaries inside your Notes Vault.
          </p>

          {/* Visual Node Pipeline */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {PIPELINE_NODES.map((node, index) => (
              <div key={node.label} className="flex items-center gap-2">
                <div className={`rounded-xl border px-3 py-2 ${node.accent}`}>
                  <p className="whitespace-nowrap text-[11.5px] font-semibold leading-none">
                    {node.label}
                  </p>
                  <p className="mt-1 whitespace-nowrap font-mono text-[10px] opacity-75">
                    {node.sub}
                  </p>
                </div>
                {index < PIPELINE_NODES.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2x2 Interactive Bento Prompt Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {HERO_PROMPT_PRESETS.map((preset) => {
          const Icon = PRESET_ICON[preset.id] ?? Rocket;
          const isFeatured = Boolean(preset.featured);

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className={`group flex flex-col justify-between rounded-2xl p-4 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] ${
                isFeatured
                  ? 'gradient-border-featured hover:-translate-y-0.5'
                  : 'bento-card bento-card-indigo hover:-translate-y-0.5 hover:bg-[#151F32]/85'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                      isFeatured
                        ? 'border-[#10B981]/35 bg-gradient-to-br from-[#10B981]/20 to-[#6366F1]/20 text-emerald-300'
                        : 'border-white/[0.08] bg-white/[0.04] text-indigo-300 group-hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span
                    className={`font-mono text-[10.5px] font-medium whitespace-nowrap ${
                      isFeatured ? 'text-[#10B981]' : 'text-zinc-400'
                    }`}
                  >
                    {preset.tag}
                  </span>
                </div>

                <h3 className="mt-3 text-sm font-semibold tracking-tight text-white">
                  {preset.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  &ldquo;{preset.prompt}&rdquo;
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5">
                <span className="truncate font-mono text-[10px] text-zinc-500">
                  {preset.tools.join(' → ')}
                </span>
                <ArrowRight
                  className={`h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                    isFeatured ? 'text-[#10B981]' : 'text-zinc-400 group-hover:text-white'
                  }`}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
