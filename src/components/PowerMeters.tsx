import React from 'react';
import { Coins, Crown, Globe2, Users } from 'lucide-react';
import { TARGET_GDP_TRILLIONS } from '../data/simData';
import { PowerStats, StatDelta, StatKey } from '../types/game';
import { formatTrillions } from '../utils/formatters';

interface PowerMetersProps {
  stats: PowerStats;
  gdpTrillions: number;
  previewDelta: StatDelta | null;
}

const METERS: {
  key: StatKey;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'economy', label: 'Экономика', Icon: Coins },
  { key: 'people', label: 'Народ', Icon: Users },
  { key: 'elites', label: 'Элиты', Icon: Crown },
  { key: 'influence', label: 'Влияние', Icon: Globe2 },
];

export const PowerMeters: React.FC<PowerMetersProps> = ({
  stats,
  gdpTrillions,
  previewDelta,
}) => {
  const gdpPercent = Math.min(100, Math.max(2, (gdpTrillions / TARGET_GDP_TRILLIONS) * 100));

  return (
    <section
      aria-label="Ключевые показатели державы"
      className="rounded-2xl border border-white/[0.08] bg-[#0D121F] p-3.5"
    >
      {/* 4 Reigns-Style Power Meters */}
      <div className="grid grid-cols-4 gap-2">
        {METERS.map(({ key, label, Icon }) => {
          const val = Math.round(stats[key]);
          const deltaVal = previewDelta?.[key] || 0;
          const isDanger = val <= 20;

          return (
            <div
              key={key}
              className="flex flex-col items-center rounded-xl border border-white/[0.06] bg-[#080B14] px-1.5 py-2"
            >
              <div className="relative flex items-center justify-center">
                <Icon
                  className={`h-4 w-4 ${
                    isDanger ? 'text-[#F87171]' : 'text-[#E5C158]'
                  }`}
                />
                {deltaVal !== 0 && (
                  <span
                    aria-hidden="true"
                    className={`absolute -right-3 -top-1.5 text-[10px] font-bold ${
                      deltaVal > 0 ? 'text-[#34D399]' : 'text-[#F87171]'
                    }`}
                  >
                    {deltaVal > 0 ? '▲' : '▼'}
                  </span>
                )}
              </div>

              <div className="mt-1 font-mono text-xs font-bold text-[#F4F1EA] tabular-nums">
                {val}%
              </div>

              <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className={`h-full transition-all duration-200 ${
                    isDanger
                      ? 'bg-[#F87171]'
                      : val >= 75
                        ? 'bg-[#34D399]'
                        : 'bg-[#D4AF37]'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(0, val))}%` }}
                />
              </div>

              <div className="mt-1 text-[10px] font-medium text-[#9BA1AE] truncate max-w-full">
                {label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Sovereign GDP Progress to $6T Superpower */}
      <div className="mt-3 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5 text-[#9BA1AE]">
          <span>Суверенный ВВП:</span>
          <strong className="font-mono font-bold text-[#E5C158] tabular-nums">
            {formatTrillions(gdpTrillions)}
          </strong>
          {previewDelta?.gdpDeltaTrillions ? (
            <span
              className={`font-mono text-[11px] font-semibold ${
                previewDelta.gdpDeltaTrillions > 0 ? 'text-[#34D399]' : 'text-[#F87171]'
              }`}
            >
              ({previewDelta.gdpDeltaTrillions > 0 ? '+' : ''}
              {previewDelta.gdpDeltaTrillions.toFixed(2)}T)
            </span>
          ) : null}
        </div>
        <span className="font-mono text-[11px] text-[#788296] tabular-nums">
          Цель $6.00T
        </span>
      </div>

      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#9A7B2C] via-[#D4AF37] to-[#F3D98B] transition-all duration-300"
          style={{ width: `${gdpPercent}%` }}
        />
      </div>
    </section>
  );
};
