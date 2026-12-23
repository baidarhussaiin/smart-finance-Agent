import { Maximize2, RotateCcw, TrendingUp, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  calculateCompoundInterest,
  formatCompactCurrency,
  formatCurrency,
} from '../lib/safeMath';
import type { CompoundInterestParams } from '../types/finagent';

interface CompoundWidgetProps {
  params: CompoundInterestParams;
  onChangeParams: (next: CompoundInterestParams) => void;
  onExpand?: () => void;
  isModal?: boolean;
  onCloseModal?: () => void;
  onAskAgent?: (prompt: string) => void;
}

export function CompoundWidget({
  params,
  onChangeParams,
  onExpand,
  isModal = false,
  onCloseModal,
  onAskAgent,
}: CompoundWidgetProps) {
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);

  const result = useMemo(() => calculateCompoundInterest(params), [params]);
  const maxBalance = Math.max(1, result.finalBalance);

  const activePoint =
    hoveredYear !== null
      ? result.schedule.find((p) => p.year === hoveredYear) ?? result.schedule[result.schedule.length - 1]
      : result.schedule[result.schedule.length - 1];

  const handleReset = () => {
    onChangeParams({
      principal: 10000,
      annualRate: 8,
      years: 5,
      monthlyContribution: 0,
      compoundsPerYear: 1,
    });
  };

  const chartBars = useMemo(() => {
    if (result.schedule.length <= 12) return result.schedule;
    const step = Math.ceil(result.schedule.length / 12);
    return result.schedule.filter(
      (pt, idx) => idx === 0 || idx === result.schedule.length - 1 || (idx + 1) % step === 0,
    );
  }, [result.schedule]);

  const cardInner = (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#10B981]/30 bg-[#10B981]/12 text-[#10B981]">
            <TrendingUp className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-[13.5px] font-semibold tracking-tight text-white truncate">
              Compound Interest Engine
            </h2>
            <p className="text-[11px] text-zinc-400">Live growth projection</p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            title="Reset to $10,000 / 8% / 5 yrs"
            aria-label="Reset calculator values"
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          {onExpand && !isModal && (
            <button
              type="button"
              onClick={onExpand}
              title="Expand calculator"
              aria-label="Expand compound interest calculator"
              className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          )}
          {isModal && onCloseModal && (
            <button
              type="button"
              onClick={onCloseModal}
              aria-label="Close calculator modal"
              className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Primary KPI Output */}
      <div className="rounded-xl border border-white/[0.07] bg-[#09090B]/75 p-3.5">
        <p className="text-[11px] text-zinc-400">Projected Balance (Year {params.years})</p>
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-mono text-2xl font-bold tracking-tight text-white tabular-nums">
            {formatCurrency(result.finalBalance)}
          </span>
          <span className="font-mono text-xs font-semibold text-[#10B981] tabular-nums">
            +{result.roiPct.toFixed(1)}%
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/[0.06] pt-2.5 text-[11px]">
          <div>
            <span className="flex items-center gap-1.5 text-zinc-400">
              <span className="h-2 w-2 rounded-sm bg-[#6366F1]" />
              Principal
            </span>
            <p className="mt-0.5 font-mono font-semibold text-zinc-100 tabular-nums">
              {formatCurrency(result.totalPrincipal, 0)}
            </p>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center gap-1.5 text-zinc-400">
              <span className="h-2 w-2 rounded-sm bg-[#10B981]" />
              Compound Gain
            </span>
            <p className="mt-0.5 font-mono font-semibold text-[#10B981] tabular-nums">
              +{formatCurrency(result.totalInterest, 0)}
            </p>
          </div>
        </div>
      </div>

      {/* Mini Visual Stacked Growth Bar Chart */}
      <div className="rounded-xl border border-white/[0.07] bg-[#09090B]/55 p-3">
        <div className="mb-2 flex items-center justify-between gap-2 text-[10.5px]">
          <span className="font-medium text-zinc-300">
            Year {activePoint.year} Snapshot
          </span>
          <span className="font-mono text-zinc-400 tabular-nums">
            {formatCurrency(activePoint.balance, 0)}
          </span>
        </div>

        <div
          className={`flex items-end gap-1.5 ${isModal ? 'h-44' : 'h-28'}`}
          role="img"
          aria-label="Compound growth stacked bar chart comparing principal and earned interest over time"
        >
          {chartBars.map((pt) => {
            const totalPct = Math.max(8, (pt.balance / maxBalance) * 100);
            const principalShare = (pt.principalTotal / Math.max(1, pt.balance)) * 100;
            const interestShare = Math.max(0, 100 - principalShare);
            const isActive = activePoint.year === pt.year;

            return (
              <div
                key={pt.year}
                className="flex h-full flex-1 flex-col items-center justify-end gap-1 cursor-pointer"
                onMouseEnter={() => setHoveredYear(pt.year)}
                onMouseLeave={() => setHoveredYear(null)}
                onClick={() => setHoveredYear(pt.year)}
              >
                <div
                  className={`flex w-full flex-col-reverse overflow-hidden rounded-t-md transition-opacity ${
                    isActive ? 'opacity-100 ring-1 ring-white/25' : 'opacity-78 hover:opacity-100'
                  }`}
                  style={{ height: `${totalPct}%` }}
                  title={`Year ${pt.year}: ${formatCurrency(pt.balance, 0)} (Interest: ${formatCurrency(pt.interestTotal, 0)})`}
                >
                  <div
                    className="w-full bg-[#6366F1]/85"
                    style={{ height: `${principalShare}%` }}
                  />
                  <div
                    className="w-full bg-[#10B981]"
                    style={{ height: `${interestShare}%` }}
                  />
                </div>
                <span className="font-mono text-[9.5px] text-zinc-500 tabular-nums">
                  Y{pt.year}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-zinc-500 tabular-nums">
          <span>Int: +{formatCompactCurrency(activePoint.interestTotal)}</span>
          <span>APY: {result.effectiveYieldPct.toFixed(2)}%</span>
        </div>
      </div>

      {/* Sliders */}
      <div className="space-y-3.5">
        {/* Principal */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <label htmlFor={isModal ? 'modal-principal' : 'dock-principal'} className="text-zinc-300">
              Principal
            </label>
            <span className="font-mono font-semibold text-white tabular-nums">
              {formatCurrency(params.principal, 0)}
            </span>
          </div>
          <input
            id={isModal ? 'modal-principal' : 'dock-principal'}
            type="range"
            min={1000}
            max={250000}
            step={1000}
            value={params.principal}
            onChange={(e) => onChangeParams({ ...params, principal: Number(e.target.value) })}
            className="fin-slider fin-slider-indigo"
          />
        </div>

        {/* Annual Rate */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <label htmlFor={isModal ? 'modal-rate' : 'dock-rate'} className="text-zinc-300">
              Annual Rate
            </label>
            <span className="font-mono font-semibold text-[#10B981] tabular-nums">
              {params.annualRate.toFixed(1)}%
            </span>
          </div>
          <input
            id={isModal ? 'modal-rate' : 'dock-rate'}
            type="range"
            min={1}
            max={20}
            step={0.5}
            value={params.annualRate}
            onChange={(e) => onChangeParams({ ...params, annualRate: Number(e.target.value) })}
            className="fin-slider"
          />
        </div>

        {/* Years */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <label htmlFor={isModal ? 'modal-years' : 'dock-years'} className="text-zinc-300">
              Time Horizon
            </label>
            <span className="font-mono font-semibold text-white tabular-nums">
              {params.years} {params.years === 1 ? 'year' : 'years'}
            </span>
          </div>
          <input
            id={isModal ? 'modal-years' : 'dock-years'}
            type="range"
            min={1}
            max={30}
            step={1}
            value={params.years}
            onChange={(e) => onChangeParams({ ...params, years: Number(e.target.value) })}
            className="fin-slider"
          />
        </div>

        {/* Monthly contribution (shown in modal or compact) */}
        {isModal && (
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <label htmlFor="modal-monthly" className="text-zinc-300">
                Monthly Contribution
              </label>
              <span className="font-mono font-semibold text-indigo-300 tabular-nums">
                {formatCurrency(params.monthlyContribution, 0)}/mo
              </span>
            </div>
            <input
              id="modal-monthly"
              type="range"
              min={0}
              max={5000}
              step={50}
              value={params.monthlyContribution}
              onChange={(e) =>
                onChangeParams({ ...params, monthlyContribution: Number(e.target.value) })
              }
              className="fin-slider fin-slider-indigo"
            />
          </div>
        )}

        {/* Compounding Frequency */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="text-[11px] text-zinc-400">Compounding</span>
          <div className="flex items-center rounded-lg border border-white/[0.08] bg-[#09090B]/80 p-0.5">
            {([
              { value: 1, label: 'Yr' },
              { value: 4, label: 'Qtr' },
              { value: 12, label: 'Mo' },
            ] as const).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChangeParams({ ...params, compoundsPerYear: opt.value })}
                className={`rounded-md px-2.5 py-1 font-mono text-[10.5px] transition-colors cursor-pointer ${
                  params.compoundsPerYear === opt.value
                    ? 'bg-[#1F2937] text-white'
                    : 'text-zinc-500 hover:text-zinc-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Send Scenario to Agent */}
      {onAskAgent && (
        <button
          type="button"
          onClick={() => {
            const contrib =
              params.monthlyContribution > 0
                ? ` with $${params.monthlyContribution}/mo contribution`
                : '';
            const freq =
              params.compoundsPerYear === 12
                ? ' compounded monthly'
                : params.compoundsPerYear === 4
                  ? ' compounded quarterly'
                  : '';
            onAskAgent(
              `Calculate $${params.principal.toLocaleString()} invested at ${params.annualRate}% annual return for ${params.years} years${contrib}${freq}.`,
            );
            if (isModal && onCloseModal) onCloseModal();
          }}
          className="w-full rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 py-2 text-xs font-semibold text-emerald-200 transition-colors hover:bg-[#10B981]/18 cursor-pointer"
        >
          Run Scenario in Agent Trace
        </button>
      )}
    </div>
  );

  if (isModal) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label="Compound Interest Engine Calculator"
        onClick={onCloseModal}
      >
        <div
          className="animate-fade-slide-up w-full max-w-lg rounded-2xl border border-white/[0.12] bg-[#0B0F19] p-5 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {cardInner}
        </div>
      </div>
    );
  }

  return <section className="bento-card bento-card-emerald rounded-2xl p-4">{cardInner}</section>;
}
