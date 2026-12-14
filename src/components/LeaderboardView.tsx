import React from 'react';
import { Trophy } from 'lucide-react';
import { LeaderboardEntry } from '../types/game';
import { formatScore, formatTrillions } from '../utils/formatters';

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  currentScore: number;
  currentGdp: number;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  entries,
  currentScore,
  currentGdp,
}) => {
  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-white/[0.08] bg-[#0D121F] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#E5C158]">
              <Trophy className="h-3.5 w-3.5" />
              <span>Зал славы правителей</span>
            </div>
            <h2 className="mt-0.5 font-display text-lg font-bold text-[#F4F1EA]">
              Глобальный рейтинг
            </h2>
          </div>
          <div className="text-right font-mono text-xs tabular-nums">
            <div className="text-[#788296]">Ваш счёт сейчас</div>
            <div className="font-bold text-[#E5C158]">{formatScore(currentScore)}</div>
          </div>
        </div>

        <div className="mt-4 divide-y divide-white/[0.06]">
          {entries.map((item, idx) => (
            <div
              key={item.id}
              className={`flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0 ${
                item.isPlayer ? 'rounded-xl bg-[#D4AF37]/10 px-2.5 my-1' : ''
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`font-mono text-sm font-bold tabular-nums w-6 shrink-0 ${
                    idx === 0
                      ? 'text-[#E5C158]'
                      : idx < 3
                        ? 'text-[#F4F1EA]'
                        : 'text-[#788296]'
                  }`}
                >
                  #{idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F4F1EA] truncate">
                    <span>{item.rulerTitle}</span>
                    {item.isPlayer && (
                      <span className="font-mono text-[10px] text-[#E5C158]">(Вы)</span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#9BA1AE] truncate">
                    {item.countryName} · {item.turnsSurvived} ходов ·{' '}
                    {item.outcome === 'VICTORY' ? 'Сверхдержава' : 'Отставка'}
                  </div>
                </div>
              </div>

              <div className="text-right font-mono shrink-0 tabular-nums">
                <div className="text-xs font-bold text-[#E5C158]">
                  {formatScore(item.score)}
                </div>
                <div className="text-[11px] text-[#788296]">
                  {formatTrillions(item.peakGdpTrillions)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="rounded-2xl border border-white/[0.06] bg-[#0D121F] p-4 text-xs text-[#9BA1AE]">
        Текущий ВВП вашей державы:{' '}
        <strong className="font-mono text-[#F4F1EA]">{formatTrillions(currentGdp)}</strong>.
        Завершите правление победой ($6.00T) или кризисом, чтобы зафиксировать исторический ранг.
      </div>
    </div>
  );
};
