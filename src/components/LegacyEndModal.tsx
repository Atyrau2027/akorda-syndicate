import React, { useState } from 'react';
import { Award, Check, RotateCcw, Share2 } from 'lucide-react';
import { getCountryById } from '../data/simData';
import { EndReason, SimGameState } from '../types/game';
import { formatScore, formatTrillions } from '../utils/formatters';

interface LegacyEndModalProps {
  state: SimGameState;
  globalRank: number;
  onNewCampaign: () => void;
}

const END_TITLES: Record<Exclude<EndReason, null>, { heading: string; subtitle: string }> = {
  SUPERPOWER_6T: {
    heading: 'Сверхдержава $6T построена',
    subtitle: 'Ваша держава переписала мировой порядок и вошла в эпоху суверенного ИИ и космоса.',
  },
  ECONOMIC_COLLAPSE: {
    heading: 'Экономический коллапс',
    subtitle: 'Казна опустела, национальная валюта рухнула, а кредиторы ввели внешнее управление.',
  },
  REVOLUTION: {
    heading: 'Народная революция',
    subtitle: 'Уличные протесты охватили столицу — парламент и народ отстранили вас от власти.',
  },
  COUP: {
    heading: 'Дворцовый переворот',
    subtitle: 'Олигархи и силовой блок объединились в закрытом заговоре и аннулировали ваш мандат.',
  },
  ISOLATION: {
    heading: 'Международная изоляция',
    subtitle: 'Мировые рынки и союзники закрыли границы, превратив страну в санкционный тупик.',
  },
};

export const LegacyEndModal: React.FC<LegacyEndModalProps> = ({
  state,
  globalRank,
  onNewCampaign,
}) => {
  const [copied, setCopied] = useState(false);

  if (state.phase !== 'ENDED' || !state.endReason) return null;

  const country = getCountryById(state.countryId);
  const info = END_TITLES[state.endReason];
  const isVictory = state.endReason === 'SUPERPOWER_6T';

  const handleCopyShareCard = async () => {
    const shareText = [
      `ИСТОРИЧЕСКОЕ НАСЛЕДИЕ · ${country.name.toUpperCase()}`,
      `Титул: ${state.rulerTitle}`,
      `Итог: ${info.heading}`,
      `Место в мире: #${globalRank} · Очки: ${formatScore(state.score)}`,
      `Пиковый ВВП: ${formatTrillions(state.peakGdpTrillions)} · Ходов у власти: ${state.turn}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legacy-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#D4AF37]/50 bg-gradient-to-b from-[#131A2E] to-[#080B14] p-6 shadow-2xl">
        {/* Collectible Heritage Card Header */}
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 font-semibold text-[#E5C158]">
            <Award className="h-4 w-4" />
            <span>Историческое наследие</span>
          </span>
          <span className="font-mono text-[#9BA1AE]">
            {country.code} · {state.year}
          </span>
        </div>

        {/* Dynamic Ruler Title */}
        <div className="mt-4 rounded-2xl border border-[#D4AF37]/30 bg-[#07090F]/80 p-4 text-center">
          <div className="text-[11px] font-medium text-[#9BA1AE]">Присвоенный титул</div>
          <div className="mt-1 font-display text-2xl font-extrabold text-[#E5C158]">
            {state.rulerTitle}
          </div>
          <div className="mt-1 text-xs font-medium text-[#C7CBD4]">
            Правитель державы: {country.name}
          </div>
        </div>

        <h2
          id="legacy-modal-title"
          className={`mt-4 font-display text-xl font-bold ${
            isVictory ? 'text-[#34D399]' : 'text-[#F87171]'
          }`}
        >
          {info.heading}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[#9BA1AE]">{info.subtitle}</p>

        {/* Shareable Scoreboard Metrics */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-2xl border border-white/[0.08] bg-[#0B101C] p-3.5 font-mono text-xs tabular-nums">
          <div>
            <div className="text-[11px] text-[#788296]">Глобальный ранг</div>
            <div className="mt-0.5 text-base font-bold text-[#E5C158]">#{globalRank}</div>
          </div>
          <div>
            <div className="text-[11px] text-[#788296]">Итоговый счёт</div>
            <div className="mt-0.5 text-base font-bold text-[#F4F1EA]">
              {formatScore(state.score)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#788296]">Пиковый ВВП</div>
            <div className="mt-0.5 text-sm font-semibold text-[#34D399]">
              {formatTrillions(state.peakGdpTrillions)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#788296]">Срок правления</div>
            <div className="mt-0.5 text-sm font-semibold text-[#F4F1EA]">
              {state.turn} ходов ({state.cardsResolved} реш.)
            </div>
          </div>
        </div>

        {/* Share & Restart Actions */}
        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={handleCopyShareCard}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-4 py-2.5 text-xs font-bold text-[#E5C158] transition-colors hover:bg-[#D4AF37]/25"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#34D399]" />
                <span>Карточка скопирована для соцсетей!</span>
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" />
                <span>Поделиться карточкой наследия</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onNewCampaign}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2.5 text-sm font-bold text-[#07090F] transition-transform duration-150 hover:bg-[#E5C158] active:scale-[0.98]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Выбрать новую державу</span>
          </button>
        </div>
      </div>
    </div>
  );
};
