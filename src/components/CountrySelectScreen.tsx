import React from 'react';
import { ArrowRight, Play, Sparkles } from 'lucide-react';
import { COUNTRIES } from '../data/simData';
import { CountryId, SimGameState } from '../types/game';
import { formatTrillions } from '../utils/formatters';

interface CountrySelectScreenProps {
  savedState: SimGameState | null;
  onSelectCountry: (countryId: CountryId) => void;
  onResumeSaved: () => void;
}

export const CountrySelectScreen: React.FC<CountrySelectScreenProps> = ({
  savedState,
  onSelectCountry,
  onResumeSaved,
}) => {
  const savedCountry = savedState
    ? COUNTRIES.find((c) => c.id === savedState.countryId)
    : null;

  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-10 pt-5">
      <div className="text-center sm:text-left">
        <div className="text-xs font-medium text-[#E5C158]">
          Глобальный кризис-симулятор · Цель $6.00T
        </div>
        <h1
          className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[#F4F1EA] sm:text-4xl"
          style={{ textWrap: 'balance' }}
        >
          Выберите державу для правления
        </h1>
        <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#9BA1AE] sm:text-sm">
          Свайпайте судьбоносные решения советников влево или вправо, проводите ИИ-саммиты с
          мировыми лидерами и удерживайте баланс Экономики, Народа, Элит и Влияния.
        </p>
      </div>

      {/* Resume Active Campaign Banner */}
      {savedState && savedCountry && savedState.phase === 'PLAYING' && (
        <button
          type="button"
          onClick={onResumeSaved}
          className="mt-5 flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-4 py-3.5 text-left transition-transform duration-150 hover:bg-[#D4AF37]/20 active:scale-[0.99]"
        >
          <div>
            <div className="text-xs font-semibold text-[#E5C158]">
              Продолжить кампанию · {savedCountry.name}
            </div>
            <div className="mt-0.5 font-mono text-xs text-[#D7DCE5] tabular-nums">
              {savedState.year} год · ВВП {formatTrillions(savedState.gdpTrillions)} · Ход{' '}
              {savedState.turn}
            </div>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D4AF37] text-[#07090F]">
            <Play className="h-4 w-4 fill-current" />
          </span>
        </button>
      )}

      {/* 5 Playable Countries Grid */}
      <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {COUNTRIES.map((country) => (
          <article
            key={country.id}
            className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0D121F] p-4 sm:p-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4AF37]/30 bg-[#080B14] font-mono text-xs font-bold text-[#E5C158]">
                    {country.code}
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#F4F1EA]">
                      {country.name}
                    </h2>
                    <div className="text-xs text-[#9BA1AE]">{country.tagline}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-[#788296]">Старт ВВП</div>
                  <div className="font-mono text-sm font-bold text-[#E5C158] tabular-nums">
                    {formatTrillions(country.startingGdpTrillions)}
                  </div>
                </div>
              </div>

              {/* 4 Starting Stats */}
              <div className="mt-4 grid grid-cols-4 gap-2 rounded-xl border border-white/[0.06] bg-[#080B14] p-2.5 text-center font-mono text-[11px] tabular-nums">
                <div>
                  <div className="text-[10px] text-[#788296]">Экон.</div>
                  <div className="font-bold text-[#F4F1EA]">{country.startingStats.economy}%</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#788296]">Народ</div>
                  <div className="font-bold text-[#F4F1EA]">{country.startingStats.people}%</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#788296]">Элиты</div>
                  <div className="font-bold text-[#F4F1EA]">{country.startingStats.elites}%</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#788296]">Влиян.</div>
                  <div className="font-bold text-[#F4F1EA]">
                    {country.startingStats.influence}%
                  </div>
                </div>
              </div>

              {/* Passive Country Bonus */}
              <div className="mt-3 flex items-start gap-2 text-xs text-[#C7CBD4]">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E5C158]" />
                <span>
                  <strong className="text-[#F4F1EA]">{country.bonusTitle}:</strong>{' '}
                  {country.bonusDescription}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectCountry(country.id)}
              className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2.5 text-xs font-bold text-[#07090F] transition-transform duration-150 hover:bg-[#E5C158] active:scale-[0.98] sm:text-sm"
            >
              <span>Возглавить державу</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </article>
        ))}
      </div>
    </main>
  );
};
