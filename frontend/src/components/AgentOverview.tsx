import {
  ArrowRight,
  Cpu,
  Play,
  ShieldCheck,
  Workflow,
  Zap,
} from 'lucide-react';
import { TOOLS_CATALOG } from '../lib/initialData';
import type { ToolDefinition } from '../types/finagent';

interface AgentOverviewProps {
  onRunChallenge: () => void;
  onSelectTool: (tool: ToolDefinition) => void;
  totalRuns: number;
  notesCount: number;
}

export function AgentOverview({
  onRunChallenge,
  onSelectTool,
  totalRuns,
  notesCount,
}: AgentOverviewProps) {
  return (
    <div className="space-y-4 animate-fade-slide-up">
      {/* Architecture Hero Bento Card */}
      <section className="bento-card relative overflow-hidden rounded-2xl p-5 sm:p-6">
        <div
          className="pointer-events-none absolute right-0 top-0 h-52 w-52 rounded-full bg-[#6366F1]/14 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium text-indigo-300">
              LangGraph Orchestration Topology
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white [text-wrap:balance]">
              Multi-Tool State Graph Architecture
            </h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-zinc-400">
              Every query enters a deterministic state machine powered by Groq low-latency inference.
              The router selects one or more specialized tool nodes, captures structured JSON outputs,
              and synthesizes a grounded brief without unsafe code evaluation.
            </p>
          </div>

          <button
            type="button"
            onClick={onRunChallenge}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#10B981] to-[#6366F1] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_0_24px_rgba(99,102,241,0.28)] transition-opacity hover:opacity-95 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Zap className="h-3.5 w-3.5" />
            Test 5-Tool Graph
          </button>
        </div>

        {/* Visual Topology Diagram */}
        <div className="mt-6 rounded-2xl border border-white/[0.07] bg-[#09090B]/75 p-4 sm:p-5 overflow-x-auto">
          <div className="flex min-w-[680px] items-center justify-between gap-3">
            {/* START */}
            <div className="flex flex-col items-center">
              <div className="flex h-12 w-24 items-center justify-center rounded-xl border border-white/15 bg-[#111827] font-mono text-xs font-semibold text-white">
                START
              </div>
              <span className="mt-1.5 font-mono text-[10px] text-zinc-500">User Input</span>
            </div>

            <ArrowRight className="h-4 w-4 shrink-0 text-zinc-600" />

            {/* ROUTER */}
            <div className="flex flex-col items-center">
              <div className="flex h-20 w-40 flex-col items-center justify-center rounded-xl border border-[#6366F1]/50 bg-[#6366F1]/14 px-3 text-center shadow-[0_0_28px_rgba(99,102,241,0.18)]">
                <Cpu className="h-4 w-4 text-indigo-300" />
                <span className="mt-1 text-xs font-semibold text-white">Groq Router</span>
                <span className="font-mono text-[10px] text-indigo-200/80">Llama 3.3 70B</span>
              </div>
              <span className="mt-1.5 font-mono text-[10px] text-zinc-500">Conditional edges</span>
            </div>

            <ArrowRight className="h-4 w-4 shrink-0 text-zinc-600" />

            {/* TOOL CLUSTER */}
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/[0.08] bg-[#111827]/70 p-2.5">
              {TOOLS_CATALOG.map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => onSelectTool(tool)}
                  className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#09090B]/70 px-2.5 py-1.5 text-left font-mono text-[10.5px] text-zinc-200 transition-colors hover:border-[#10B981]/45 hover:text-white cursor-pointer"
                >
                  <span className="truncate">{tool.id}</span>
                  <span className="text-[#10B981] tabular-nums shrink-0">{tool.avgLatencyMs}ms</span>
                </button>
              ))}
            </div>

            <ArrowRight className="h-4 w-4 shrink-0 text-zinc-600" />

            {/* SYNTHESIS */}
            <div className="flex flex-col items-center">
              <div className="flex h-20 w-36 flex-col items-center justify-center rounded-xl border border-[#10B981]/45 bg-[#10B981]/12 px-3 text-center">
                <Workflow className="h-4 w-4 text-emerald-300" />
                <span className="mt-1 text-xs font-semibold text-white">Synthesizer</span>
                <span className="font-mono text-[10px] text-emerald-200/80">Tables &amp; Trace</span>
              </div>
              <span className="mt-1.5 font-mono text-[10px] text-zinc-500">END State</span>
            </div>
          </div>
        </div>

        {/* Summary Metrics Row */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-white/[0.07] bg-[#09090B]/60 p-3">
            <p className="text-[11px] text-zinc-400">Integrated Tools</p>
            <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">6</p>
            <p className="mt-0.5 text-[10.5px] text-[#10B981]">Active nodes</p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[#09090B]/60 p-3">
            <p className="text-[11px] text-zinc-400">Math Security</p>
            <p className="mt-1 flex items-center gap-1.5 font-mono text-lg font-bold text-indigo-300">
              <ShieldCheck className="h-4 w-4" />
              AST Safe
            </p>
            <p className="mt-0.5 text-[10.5px] text-zinc-500">Zero eval() calls</p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[#09090B]/60 p-3">
            <p className="text-[11px] text-zinc-400">Session Executions</p>
            <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">{totalRuns}</p>
            <p className="mt-0.5 text-[10.5px] text-zinc-500">Recorded traces</p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[#09090B]/60 p-3">
            <p className="text-[11px] text-zinc-400">Vault Documents</p>
            <p className="mt-1 font-mono text-xl font-bold text-[#10B981] tabular-nums">{notesCount}</p>
            <p className="mt-0.5 text-[10.5px] text-zinc-500">Persisted locally</p>
          </div>
        </div>
      </section>

      {/* Tool Specification Grid */}
      <section className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {TOOLS_CATALOG.map((tool) => (
          <div
            key={tool.id}
            className="bento-card bento-card-indigo flex flex-col justify-between rounded-2xl p-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-white">{tool.name}</h3>
                <span className="font-mono text-[10.5px] text-zinc-400 tabular-nums">
                  {tool.category} · ~{tool.avgLatencyMs}ms
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                {tool.description}
              </p>
              <div className="mt-3 overflow-x-auto rounded-lg border border-white/[0.06] bg-[#09090B]/75 px-3 py-2">
                <code className="whitespace-nowrap font-mono text-[11px] text-indigo-200">
                  {tool.signature}
                </code>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
              <span className="text-[11px] text-zinc-500">{tool.engine}</span>
              <button
                type="button"
                onClick={() => onSelectTool(tool)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-medium text-zinc-100 transition-colors hover:border-[#10B981]/50 hover:text-[#10B981] cursor-pointer"
              >
                <Play className="h-3 w-3" />
                Run Sample
              </button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
