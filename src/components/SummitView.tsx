import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Handshake, RefreshCw, Send } from 'lucide-react';
import { SUMMIT_LEADERS } from '../data/simData';
import { CountryId, SummitMessage, TreatyType } from '../types/game';

interface SummitViewProps {
  playerCountryId: CountryId;
  leaderRelations: Record<string, number>;
  summitChats: Record<string, SummitMessage[]>;
  signedTreaties: string[];
  isNegotiating: boolean;
  error: string | null;
  onSendTreatyOffer: (
    leaderId: string,
    treatyType: TreatyType,
    customProposal?: string
  ) => void;
  onDismissError: () => void;
}

const TREATY_BUTTONS: { id: TreatyType; label: string }[] = [
  { id: 'trade', label: 'Торговый пакт' },
  { id: 'ai_alliance', label: 'ИИ-альянс' },
  { id: 'sanctions', label: 'Снять санкции' },
  { id: 'defense_pact', label: 'Договор о защите' },
];

export const SummitView: React.FC<SummitViewProps> = ({
  playerCountryId,
  leaderRelations,
  summitChats,
  signedTreaties,
  isNegotiating,
  error,
  onSendTreatyOffer,
  onDismissError,
}) => {
  // Exclude player's own country if represented in summit leaders
  const availableLeaders = SUMMIT_LEADERS.filter((l) => {
    if (playerCountryId === 'us' && l.id === 'usa') return false;
    if (playerCountryId === 'ae' && l.id === 'uae') return false;
    if (playerCountryId === 'jp' && l.id === 'japan') return false;
    return true;
  });

  const [selectedLeaderId, setSelectedLeaderId] = useState(availableLeaders[0].id);
  const [customText, setCustomText] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const leader =
    availableLeaders.find((l) => l.id === selectedLeaderId) || availableLeaders[0];
  const relation = Math.round(leaderRelations[leader.id] ?? leader.defaultRelation);
  const messages = summitChats[leader.id] || [];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, leader.id]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customText.trim();
    if (!trimmed || isNegotiating) return;
    onSendTreatyOffer(leader.id, 'trade', trimmed);
    setCustomText('');
  };

  return (
    <div className="space-y-4">
      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl border border-[#F87171]/40 bg-[#F87171]/10 p-3.5 text-xs text-[#FCA5A5]"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F87171]" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            className="min-h-[34px] rounded-lg bg-[#F87171] px-2.5 py-1 text-xs font-semibold text-[#07090F]"
          >
            Закрыть
          </button>
        </div>
      )}

      {/* Leader Selector Strip */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {availableLeaders.map((item) => {
          const active = item.id === leader.id;
          const rel = Math.round(leaderRelations[item.id] ?? item.defaultRelation);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedLeaderId(item.id)}
              className={`flex min-h-[48px] shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors ${
                active
                  ? 'border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#F4F1EA]'
                  : 'border-white/[0.08] bg-[#0D121F] text-[#9BA1AE] hover:text-[#F4F1EA]'
              }`}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#07090F] font-mono text-[11px] font-bold text-[#E5C158]">
                {item.countryCode}
              </span>
              <div>
                <div className="text-xs font-semibold leading-none">{item.countryName}</div>
                <div className="mt-1 font-mono text-[10px] text-[#788296] tabular-nums">
                  {rel}/100
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Leader Negotiation Card */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#0D121F] p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] pb-3">
          <div>
            <div className="text-xs font-medium text-[#E5C158]">{leader.leaderTitle}</div>
            <h2 className="mt-0.5 font-display text-lg font-bold text-[#F4F1EA]">
              {leader.leaderName}
            </h2>
            <p className="mt-1 text-xs text-[#9BA1AE]">{leader.personality}</p>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[11px] text-[#788296]">Отношения</div>
            <div className="font-mono text-base font-bold text-[#E5C158] tabular-nums">
              {relation}%
            </div>
          </div>
        </div>

        {/* Quick Diplomatic Proposals */}
        <div className="mt-3.5 grid grid-cols-2 gap-2">
          {TREATY_BUTTONS.map((btn) => (
            <button
              key={btn.id}
              type="button"
              disabled={isNegotiating}
              onClick={() => onSendTreatyOffer(leader.id, btn.id)}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#080B14] px-3 py-2 text-xs font-semibold text-[#F4F1EA] transition-colors hover:border-[#D4AF37]/50 disabled:opacity-50"
            >
              <Handshake className="h-3.5 w-3.5 shrink-0 text-[#E5C158]" />
              <span className="truncate">{btn.label}</span>
            </button>
          ))}
        </div>

        {/* Negotiation Transcript */}
        <div
          ref={scrollRef}
          className="mt-4 max-h-56 space-y-2.5 overflow-y-auto rounded-xl border border-white/[0.06] bg-[#080B14] p-3.5"
        >
          {messages.length === 0 ? (
            <p className="text-xs leading-relaxed text-[#788296]">
              Выберите тему пакта выше или направьте {leader.leaderName} персональное предложение
              на русском языке. ИИ оценит ваш ВВП и текущее влияние.
            </p>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  msg.sender === 'player'
                    ? 'ml-5 border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#F4F1EA]'
                    : 'mr-5 border border-white/[0.08] bg-[#131A2C] text-[#D7DCE5]'
                }`}
              >
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#9BA1AE]">
                  <span className="font-semibold">
                    {msg.sender === 'player' ? 'Вы' : leader.leaderName}
                  </span>
                  {msg.deltaSummary && (
                    <span className="font-mono text-[#E5C158]">{msg.deltaSummary}</span>
                  )}
                </div>
                <div>{msg.text}</div>
                {msg.treatySigned && (
                  <div className="mt-2 font-mono text-[11px] font-semibold text-[#34D399]">
                    Подписан договор: {msg.treatySigned}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Custom Proposal Input */}
        <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            disabled={isNegotiating}
            maxLength={240}
            placeholder={`Сформулируйте предложение для ${leader.countryName}...`}
            className="min-h-[44px] flex-1 rounded-xl border border-white/[0.12] bg-[#07090F] px-3.5 py-2 text-sm text-[#F4F1EA] placeholder:text-[#5E677A] focus:border-[#D4AF37] focus:outline-none"
          />
          <button
            type="submit"
            disabled={isNegotiating || customText.trim().length < 3}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#07090F] transition-transform duration-150 hover:bg-[#E5C158] active:scale-[0.98] disabled:opacity-45 whitespace-nowrap"
          >
            {isNegotiating ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>Саммит...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>Предложить</span>
              </>
            )}
          </button>
        </form>
      </section>

      {signedTreaties.length > 0 && (
        <section className="rounded-2xl border border-white/[0.08] bg-[#0D121F] p-4">
          <div className="text-xs font-semibold text-[#E5C158]">
            Действующие соглашения ({signedTreaties.length})
          </div>
          <div className="mt-2 space-y-1.5 text-xs text-[#C7CBD4]">
            {signedTreaties.map((t, idx) => (
              <div key={`${t}_${idx}`} className="border-b border-white/[0.05] pb-1.5 last:border-0 last:pb-0">
                {t}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
