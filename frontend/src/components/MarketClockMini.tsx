import { Clock } from 'lucide-react';
import { useEffect, useState } from 'react';

interface MarketClockMiniProps {
  onCheckFullClock: () => void;
}

export function MarketClockMini({ onCheckFullClock }: MarketClockMiniProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const utcTime = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'UTC',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(now);

  const pktTime = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Karachi',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(now);

  const utcDate = new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }).format(now);

  const dec31 = Date.UTC(2026, 11, 31);
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const daysLeft = Math.max(0, Math.round((dec31 - todayUtc) / 86_400_000));

  return (
    <button
      type="button"
      onClick={onCheckFullClock}
      className="bento-card bento-card-indigo w-full rounded-2xl p-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock className="h-3.5 w-3.5 text-indigo-300" />
          <h2 className="text-xs font-semibold text-white">Market Clock</h2>
        </div>
        <span className="font-mono text-[10.5px] text-zinc-400 tabular-nums">
          {daysLeft}d left in 2026
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-white/[0.06] bg-[#09090B]/65 px-2.5 py-2">
          <p className="font-mono text-[10px] text-zinc-500">UTC</p>
          <p className="mt-0.5 font-mono text-sm font-semibold text-zinc-100 tabular-nums">
            {utcTime}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.06] bg-[#09090B]/65 px-2.5 py-2">
          <p className="font-mono text-[10px] text-[#10B981]">PKT (+05:00)</p>
          <p className="mt-0.5 font-mono text-sm font-semibold text-zinc-100 tabular-nums">
            {pktTime}
          </p>
        </div>
      </div>

      <p className="mt-2 font-mono text-[10px] text-zinc-500 tabular-nums">
        {utcDate} · Click for exchange alignment
      </p>
    </button>
  );
}
