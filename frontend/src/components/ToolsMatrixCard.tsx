import {
  BookOpen,
  Calculator,
  Clock,
  FileText,
  Globe,
  TrendingUp,
} from 'lucide-react';
import { TOOLS_CATALOG } from '../lib/initialData';
import type { ToolDefinition, ToolId } from '../types/finagent';

interface ToolsMatrixCardProps {
  activeToolId: ToolId | null;
  lastUsedTools: ToolId[];
  onSelectTool: (tool: ToolDefinition) => void;
}

const TOOL_ICON_MAP: Record<ToolId, typeof Globe> = {
  tavily_search: Globe,
  wikipedia_search: BookOpen,
  safe_calculator: Calculator,
  get_current_datetime: Clock,
  manage_notes: FileText,
  compound_interest: TrendingUp,
};

export function ToolsMatrixCard({
  activeToolId,
  lastUsedTools,
  onSelectTool,
}: ToolsMatrixCardProps) {
  return (
    <section
      className="bento-card rounded-2xl p-4"
      aria-labelledby="tools-matrix-heading"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h2 id="tools-matrix-heading" className="text-[13px] font-semibold tracking-tight text-white">
            6-Tool Orchestration Matrix
          </h2>
          <p className="mt-0.5 text-[11px] text-zinc-400">
            Click any node to trigger its prompt
          </p>
        </div>
        <span className="font-mono text-[11px] text-[#10B981] tabular-nums whitespace-nowrap">
          6/6 Ready
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {TOOLS_CATALOG.map((tool) => {
          const Icon = TOOL_ICON_MAP[tool.id];
          const isRunning = activeToolId === tool.id;
          const wasUsed = !isRunning && lastUsedTools.includes(tool.id);

          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => onSelectTool(tool)}
              title={`${tool.name} — ${tool.tooltip} (avg ${tool.avgLatencyMs}ms)`}
              className={`group relative flex flex-col items-start rounded-xl border p-2.5 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] ${
                isRunning
                  ? 'border-[#6366F1]/70 bg-[#6366F1]/14 shadow-[0_0_20px_rgba(99,102,241,0.25)]'
                  : wasUsed
                    ? 'border-[#10B981]/35 bg-[#10B981]/[0.06] hover:border-[#10B981]/60'
                    : 'border-white/[0.07] bg-[#0B0F19]/65 hover:border-white/20 hover:bg-[#151F32]/75'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-1.5">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors ${
                    isRunning
                      ? 'border-[#6366F1]/50 bg-[#6366F1]/20 text-indigo-300'
                      : wasUsed
                        ? 'border-[#10B981]/40 bg-[#10B981]/15 text-emerald-300'
                        : 'border-white/[0.08] bg-white/[0.04] text-zinc-300 group-hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </div>

                <span
                  className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                    isRunning
                      ? 'bg-[#6366F1] animate-ping'
                      : wasUsed
                        ? 'bg-[#10B981]'
                        : 'bg-[#10B981]/70'
                  }`}
                  aria-label={isRunning ? 'Running' : 'Ready'}
                />
              </div>

              <span className="mt-2 w-full truncate text-xs font-semibold text-zinc-100">
                {tool.name}
              </span>
              <span className="w-full truncate text-[10.5px] text-zinc-400">
                {tool.shortLabel}
              </span>

              {/* Tooltip popover on hover (desktop) */}
              <div
                className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 hidden w-48 -translate-x-1/2 rounded-xl border border-white/15 bg-[#0B0F19] p-2.5 text-[11px] leading-snug text-zinc-200 shadow-xl group-hover:lg:block"
                role="tooltip"
              >
                <p className="font-semibold text-white">{tool.name}</p>
                <p className="mt-0.5 text-zinc-400">{tool.tooltip}</p>
                <p className="mt-1.5 font-mono text-[10px] text-[#10B981] tabular-nums">
                  {tool.engine} · ~{tool.avgLatencyMs}ms
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
