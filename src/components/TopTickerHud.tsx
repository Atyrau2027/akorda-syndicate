import React from 'react';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { NewsDispatch } from '../types/game';

interface TopTickerHudProps {
  countryName?: string;
  year?: number;
  isPlaying: boolean;
  soundEnabled: boolean;
  latestNews: NewsDispatch[];
  onToggleSound: () => void;
  onRequestRestart?: () => void;
}

export const TopTickerHud: React.FC<TopTickerHudProps> = ({
  countryName,
  year,
  isPlaying,
  soundEnabled,
  latestNews,
  onToggleSound,
  onRequestRestart,
}) => {
  const tickerText =
    latestNews.length > 0
      ? latestNews
          .slice(0, 4)
          .map((n) => `${n.source}: ${n.headline}`)
          .join('   •   ')
      : 'МИРОВОЙ ПУЛЬС: Глобальные рынки ожидают ваших первых стратегических решений';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#07090F]/95 backdrop-blur-md">
      {/* Main Compact Top Row */}
      <div className="mx-auto flex h-12 max-w-6xl items-center justify-between gap-3 px-4">
        <div className="min-w-0 truncate font-display text-sm font-bold tracking-tight text-[#F4F1EA] sm:text-base">
          {isPlaying && countryName ? `${countryName} · ${year}` : 'Суверенный Кризис'}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Выключить звук' : 'Включить звук'}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-[#9BA1AE] transition-colors hover:text-[#F4F1EA]"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          {isPlaying && onRequestRestart && (
            <button
              type="button"
              onClick={onRequestRestart}
              aria-label="Сменить державу"
              className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-[#E5C158] transition-colors hover:bg-white/[0.08] whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Новая игра</span>
            </button>
          )}
        </div>
      </div>

      {/* Live World News Ticker */}
      {isPlaying && (
        <div
          aria-live="polite"
          className="h-7 w-full overflow-hidden border-t border-white/[0.06] bg-[#0B101C] flex items-center"
        >
          <div className="animate-ticker text-[11px] font-medium text-[#D7DCE5]">
            <span className="px-4">{tickerText}</span>
            <span className="px-4" aria-hidden="true">
              {tickerText}
            </span>
          </div>
        </div>
      )}
    </header>
  );
};
