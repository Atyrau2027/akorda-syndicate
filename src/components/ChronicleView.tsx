import React from 'react';
import { getCountryById } from '../data/simData';
import { SimGameState } from '../types/game';

interface ChronicleViewProps {
  state: SimGameState;
}

export const ChronicleView: React.FC<ChronicleViewProps> = ({ state }) => {
  const country = getCountryById(state.countryId);

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-white/[0.08] bg-[#0D121F] p-4 sm:p-5">
        <div className="text-xs font-medium text-[#E5C158]">
          Стратегический профиль · {country.name}
        </div>
        <h2 className="mt-0.5 font-display text-lg font-bold text-[#F4F1EA]">
          {country.bonusTitle}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[#9BA1AE]">
          {country.bonusDescription}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-white/[0.06] pt-3 font-mono text-xs text-[#C7CBD4] tabular-nums">
          <span>Решений принято: {state.cardsResolved}</span>
          <span aria-hidden="true">·</span>
          <span>Договоров: {state.signedTreaties.length}</span>
        </div>
      </section>

      <section className="rounded-2xl border border-white/[0.08] bg-[#0D121F] p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-[#F4F1EA]">
            Хроника мировых новостей
          </h3>
          <span className="font-mono text-xs text-[#788296] tabular-nums">
            {state.newsFeed.length} сводок
          </span>
        </div>

        <div className="mt-3 divide-y divide-white/[0.06]">
          {state.newsFeed.map((item) => (
            <article key={item.id} className="py-3 first:pt-1 last:pb-0">
              <div className="flex items-center gap-2 font-mono text-[10px] text-[#788296]">
                <span className="font-semibold text-[#E5C158]">{item.source}</span>
                <span aria-hidden="true">·</span>
                <span>Ход {item.turn}</span>
              </div>
              <div className="mt-1 text-xs font-medium leading-snug text-[#F4F1EA] sm:text-sm">
                {item.headline}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
