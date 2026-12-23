import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  Workflow,
} from 'lucide-react';
import { useState } from 'react';
import type { TraceStep } from '../types/finagent';

interface ExecutionTraceAccordionProps {
  steps: TraceStep[];
  routerDecision?: string;
  totalLatencyMs?: number;
  isStreaming?: boolean;
  defaultOpen?: boolean;
}

export function ExecutionTraceAccordion({
  steps,
  routerDecision,
  totalLatencyMs,
  isStreaming,
  defaultOpen = true,
}: ExecutionTraceAccordionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [expandedStepId, setExpandedStepId] = useState<string | null>(null);

  const completedCount = steps.filter((s) => s.status === 'completed').length;
  const computedTotal =
    totalLatencyMs ?? steps.reduce((acc, s) => acc + (s.status === 'completed' ? s.latencyMs : 0), 0);

  return (
    <div className="overflow-hidden rounded-xl border border-[#6366F1]/25 bg-[#09090B]/75">
      {/* Accordion Header */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.03] cursor-pointer"
        aria-expanded={isOpen}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#6366F1]/18 text-indigo-300">
            <Workflow className="h-3.5 w-3.5" />
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="whitespace-nowrap text-xs font-semibold text-zinc-100">
              LangGraph Tool Execution Trace
            </span>
            <span className="font-mono text-[10.5px] text-zinc-400 tabular-nums whitespace-nowrap">
              {completedCount}/{steps.length} nodes
              {routerDecision ? ` · ${routerDecision}` : ''}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span
            className={`font-mono text-[11px] tabular-nums whitespace-nowrap ${
              isStreaming ? 'text-indigo-300' : 'text-[#10B981]'
            }`}
          >
            {isStreaming ? 'Running...' : `${computedTotal}ms via Groq`}
          </span>
          {isOpen ? (
            <ChevronUp className="h-4 w-4 text-zinc-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-zinc-400" />
          )}
        </div>
      </button>

      {/* Accordion Body */}
      {isOpen && (
        <div className="border-t border-white/[0.07] px-3.5 py-3 space-y-3">
          {/* Animated Step-by-Step Pipeline Badges */}
          <div className="flex flex-wrap items-center gap-1.5">
            {steps.map((step, idx) => {
              const isCompleted = step.status === 'completed';
              const isRunning = step.status === 'running';
              const isSelected = expandedStepId === step.id;

              return (
                <div key={step.id} className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setExpandedStepId(isSelected ? null : step.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-all cursor-pointer ${
                      isRunning
                        ? 'border-[#6366F1]/70 bg-[#6366F1]/20 text-indigo-100 shadow-[0_0_16px_rgba(99,102,241,0.3)]'
                        : isCompleted
                          ? isSelected
                            ? 'border-[#10B981]/60 bg-[#10B981]/20 text-emerald-100'
                            : 'border-[#10B981]/35 bg-[#10B981]/10 text-emerald-200 hover:border-[#10B981]/55'
                          : 'border-white/[0.07] bg-white/[0.02] text-zinc-500'
                    }`}
                  >
                    {isRunning ? (
                      <Loader2 className="h-3 w-3 animate-spin text-indigo-300" />
                    ) : isCompleted ? (
                      <CheckCircle2 className="h-3 w-3 text-[#10B981]" />
                    ) : (
                      <span className="h-2 w-2 rounded-full border border-zinc-600" />
                    )}
                    <span>{step.toolName}</span>
                    {isCompleted && (
                      <span className="text-[10px] text-emerald-300/80 tabular-nums">
                        {step.latencyMs}ms
                      </span>
                    )}
                  </button>
                  {idx < steps.length - 1 && (
                    <ArrowRight className="h-3 w-3 text-zinc-600 shrink-0" aria-hidden="true" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Step rows list */}
          <div className="divide-y divide-white/[0.05] rounded-xl border border-white/[0.06] bg-[#111827]/60">
            {steps.map((step) => {
              const isSelected = expandedStepId === step.id;
              const isRunning = step.status === 'running';
              const isCompleted = step.status === 'completed';

              return (
                <div key={`detail-${step.id}`}>
                  <button
                    type="button"
                    onClick={() => setExpandedStepId(isSelected ? null : step.id)}
                    className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left transition-colors hover:bg-white/[0.02] cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-mono text-[11px] font-medium text-zinc-200">
                          {step.label}
                        </span>
                        <span className="text-[10.5px] text-zinc-500">
                          {step.provider}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-zinc-400">
                        {isRunning
                          ? 'Invoking tool node...'
                          : isCompleted
                            ? step.outputSummary
                            : 'Queued in LangGraph state machine'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`font-mono text-[10.5px] tabular-nums ${
                          isCompleted
                            ? 'text-[#10B981]'
                            : isRunning
                              ? 'text-indigo-300'
                              : 'text-zinc-600'
                        }`}
                      >
                        {isCompleted ? `${step.latencyMs}ms` : isRunning ? 'active' : 'queued'}
                      </span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-zinc-500 transition-transform ${
                          isSelected ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </button>

                  {isSelected && (
                    <div className="grid grid-cols-1 gap-2 border-t border-white/[0.05] bg-[#09090B]/70 p-3 md:grid-cols-2">
                      <div>
                        <p className="mb-1 font-mono text-[10px] text-zinc-500">Tool Input</p>
                        <pre className="bento-scroll max-h-36 overflow-auto rounded-lg border border-white/[0.06] bg-[#0B0F19] p-2 font-mono text-[10.5px] leading-relaxed text-indigo-200">
                          {JSON.stringify(step.input, null, 2)}
                        </pre>
                      </div>
                      <div>
                        <p className="mb-1 font-mono text-[10px] text-zinc-500">Tool Output</p>
                        <pre className="bento-scroll max-h-36 overflow-auto rounded-lg border border-white/[0.06] bg-[#0B0F19] p-2 font-mono text-[10.5px] leading-relaxed text-emerald-200">
                          {JSON.stringify(step.outputData, null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
