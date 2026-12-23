import {
  ArrowUpRight,
  BookmarkCheck,
  Calculator,
  CheckCircle2,
  Lightbulb,
} from 'lucide-react';
import type { CompoundInterestParams, StructuredResponse } from '../types/finagent';

interface StructuredBriefProps {
  data: StructuredResponse;
  onOpenNoteById: (noteId: string) => void;
  onOpenCalculator: (params?: CompoundInterestParams) => void;
}

export function StructuredBrief({
  data,
  onOpenNoteById,
  onOpenCalculator,
}: StructuredBriefProps) {
  return (
    <div className="space-y-4 animate-fade-slide-up">
      {/* Headline & Lead */}
      <div>
        <h3 className="text-base font-bold tracking-tight text-white sm:text-[17px]">
          {data.headline}
        </h3>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-zinc-300">{data.lead}</p>
      </div>

      {/* Metrics Strip */}
      {data.metrics && data.metrics.length > 0 && (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {data.metrics.map((metric) => {
            const valueTone =
              metric.tone === 'emerald'
                ? 'text-[#10B981]'
                : metric.tone === 'indigo'
                  ? 'text-indigo-300'
                  : 'text-white';

            return (
              <div
                key={metric.label}
                className="rounded-xl border border-white/[0.07] bg-[#09090B]/65 px-3 py-2.5"
              >
                <p className="text-[11px] text-zinc-400 truncate">{metric.label}</p>
                <p className={`mt-1 font-mono text-[15px] font-semibold tabular-nums truncate ${valueTone}`}>
                  {metric.value}
                </p>
                {metric.delta && (
                  <p className="mt-0.5 font-mono text-[10px] text-zinc-500 truncate">
                    {metric.delta}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Text Sections */}
      {data.sections.map((sec) => (
        <div key={sec.heading} className="space-y-1.5">
          <h4 className="text-[13px] font-semibold text-zinc-100">{sec.heading}</h4>
          {sec.body && (
            <p className="text-[13px] leading-relaxed text-zinc-300">{sec.body}</p>
          )}
          {sec.bullets && (
            <ul className="space-y-1.5 pt-0.5">
              {sec.bullets.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-[13px] leading-relaxed text-zinc-300"
                >
                  <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}

      {/* Comparison Table */}
      {data.table && (
        <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#09090B]/60">
          {data.table.title && (
            <div className="border-b border-white/[0.06] px-3.5 py-2 text-[11.5px] font-semibold text-zinc-200">
              {data.table.title}
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[440px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.06] bg-white/[0.02] text-zinc-400">
                  {data.table.columns.map((col, idx) => (
                    <th
                      key={col}
                      className={`px-3.5 py-2.5 font-medium whitespace-nowrap ${
                        data.table?.numericColumns?.includes(idx) ? 'text-right' : 'text-left'
                      }`}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {data.table.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="transition-colors hover:bg-white/[0.025]">
                    {row.map((cell, cIdx) => {
                      const isNumeric = data.table?.numericColumns?.includes(cIdx);
                      return (
                        <td
                          key={`${rIdx}-${cIdx}`}
                          className={`px-3.5 py-2.5 ${
                            isNumeric
                              ? 'text-right font-mono tabular-nums text-zinc-100'
                              : cIdx === 0
                                ? 'font-mono text-[11.5px] font-medium text-indigo-200'
                                : 'text-zinc-300'
                          }`}
                        >
                          {cell}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Highlighted Takeaways */}
      {data.takeaways && data.takeaways.length > 0 && (
        <div className="rounded-xl border border-[#10B981]/22 bg-[#10B981]/[0.05] p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
            <Lightbulb className="h-3.5 w-3.5" />
            Key Financial Takeaways
          </div>
          <ul className="mt-2 space-y-1.5">
            {data.takeaways.map((tip) => (
              <li key={tip} className="text-[12.5px] leading-relaxed text-zinc-200">
                • {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Source Citations */}
      {data.sources && data.sources.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] font-semibold text-zinc-400">Sources &amp; References</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {data.sources.map((src) => (
              <a
                key={src.title}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-xl border border-white/[0.07] bg-[#09090B]/60 p-3 transition-colors hover:border-[#6366F1]/45 hover:bg-[#111827]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[10.5px] font-mono text-zinc-400">
                    <span className="truncate">{src.domain}</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0 text-zinc-500 transition-colors group-hover:text-indigo-300" />
                  </div>
                  <p className="mt-1 line-clamp-2 text-[12px] font-medium text-zinc-100 group-hover:text-white">
                    {src.title}
                  </p>
                </div>
                <p className="mt-1.5 font-mono text-[10px] text-zinc-500">{src.date}</p>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Inline Interactive Actions */}
      {(data.savedNoteId || data.calculatorSync) && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {data.savedNoteId && (
            <button
              type="button"
              onClick={() => onOpenNoteById(data.savedNoteId!)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#10B981]/35 bg-[#10B981]/12 px-3 py-1.5 text-xs font-medium text-emerald-200 transition-colors hover:bg-[#10B981]/20 cursor-pointer"
            >
              <BookmarkCheck className="h-3.5 w-3.5" />
              Open Note in Vault
            </button>
          )}
          {data.calculatorSync && (
            <button
              type="button"
              onClick={() => onOpenCalculator(data.calculatorSync)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#6366F1]/35 bg-[#6366F1]/12 px-3 py-1.5 text-xs font-medium text-indigo-200 transition-colors hover:bg-[#6366F1]/22 cursor-pointer"
            >
              <Calculator className="h-3.5 w-3.5" />
              Open Interactive Calculator
            </button>
          )}
        </div>
      )}
    </div>
  );
}
