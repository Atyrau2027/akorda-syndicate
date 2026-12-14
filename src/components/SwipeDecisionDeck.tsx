import React, { useEffect } from 'react';
import {
  AnimatePresence,
  motion,
  PanInfo,
  useMotionValue,
  useTransform,
} from 'motion/react';
import { ArrowLeft, ArrowRight, RefreshCw, Sparkles } from 'lucide-react';
import { MINISTRIES } from '../data/simData';
import { CountryId, CrisisCard, StatDelta } from '../types/game';
import { applyCountryModifiers } from '../utils/simEngine';

interface SwipeDecisionDeckProps {
  countryId: CountryId;
  activeCard: CrisisCard | null;
  nextCard: CrisisCard | null;
  turn: number;
  isGeneratingAiCard: boolean;
  aiError: string | null;
  onPreviewDelta: (delta: StatDelta | null) => void;
  onChoose: (direction: 'left' | 'right') => void;
  onRequestAiCard: () => void;
}

export const SwipeDecisionDeck: React.FC<SwipeDecisionDeckProps> = ({
  countryId,
  activeCard,
  nextCard,
  turn,
  isGeneratingAiCard,
  aiError,
  onPreviewDelta,
  onChoose,
  onRequestAiCard,
}) => {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-160, 0, 160], [-10, 0, 10]);
  const leftStampOpacity = useTransform(x, [-110, -30, 0], [1, 0.25, 0]);
  const rightStampOpacity = useTransform(x, [0, 30, 110], [0, 0.25, 1]);

  useEffect(() => {
    x.set(0);
    onPreviewDelta(null);
  }, [activeCard?.id, x, onPreviewDelta]);

  if (!activeCard) {
    return null;
  }

  const ministry = MINISTRIES[activeCard.ministry];
  const nextMinistry = nextCard ? MINISTRIES[nextCard.ministry] : null;

  const leftDelta = applyCountryModifiers(
    countryId,
    activeCard.ministry,
    activeCard.leftChoice.delta
  );
  const rightDelta = applyCountryModifiers(
    countryId,
    activeCard.ministry,
    activeCard.rightChoice.delta
  );

  const handleDrag = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -28) {
      onPreviewDelta(leftDelta);
    } else if (info.offset.x > 28) {
      onPreviewDelta(rightDelta);
    } else {
      onPreviewDelta(null);
    }
  };

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    onPreviewDelta(null);
    if (info.offset.x < -82 || info.velocity.x < -420) {
      onChoose('left');
    } else if (info.offset.x > 82 || info.velocity.x > 420) {
      onChoose('right');
    }
  };

  return (
    <div className="space-y-3">
      {/* Stacked Card Arena (Zero Horizontal Overflow) */}
      <div className="relative mx-auto w-full max-w-md overflow-hidden pt-1 pb-2">
        <div className="relative min-h-[348px] w-full">
          {/* Background Preview Card in Stack */}
          {nextCard && nextMinistry && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 top-3 bottom-0 rounded-3xl border border-white/[0.06] bg-[#0B101C] p-5 opacity-55"
            >
              <div className="text-xs font-medium text-[#788296]">{nextMinistry.name}</div>
              <div className="mt-1 font-display text-base font-bold text-[#9BA1AE]">
                {nextCard.title}
              </div>
            </div>
          )}

          {/* Active Draggable Tinder-Style Crisis Card */}
          <AnimatePresence mode="popLayout">
            <motion.div
              key={activeCard.id}
              style={{ x, rotate, touchAction: 'pan-y' }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.68}
              onDrag={handleDrag}
              onDragEnd={handleDragEnd}
              initial={{ scale: 0.96, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.16 } }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="relative z-10 flex min-h-[340px] cursor-grab flex-col justify-between rounded-3xl border border-[#D4AF37]/30 bg-gradient-to-b from-[#12192B] to-[#0B101B] p-5 shadow-2xl active:cursor-grabbing select-none"
            >
              {/* Drag Decision Stamps */}
              <motion.div
                style={{ opacity: leftStampOpacity }}
                className="pointer-events-none absolute left-4 top-4 z-20 rounded-lg border border-[#F87171]/60 bg-[#07090F]/90 px-2.5 py-1 text-xs font-bold text-[#FCA5A5]"
              >
                {activeCard.leftChoice.label}
              </motion.div>
              <motion.div
                style={{ opacity: rightStampOpacity }}
                className="pointer-events-none absolute right-4 top-4 z-20 rounded-lg border border-[#34D399]/60 bg-[#07090F]/90 px-2.5 py-1 text-xs font-bold text-[#6EE7B7]"
              >
                {activeCard.rightChoice.label}
              </motion.div>

              <div>
                {/* Advisor Header */}
                <div className="flex items-center gap-3.5">
                  <img
                    src={ministry.portraitPath}
                    alt={ministry.advisorName}
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="h-16 w-16 shrink-0 rounded-2xl border border-[#D4AF37]/40 object-cover"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#E5C158]">
                      <span className="font-semibold">{ministry.name}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[#9BA1AE]">Ход {turn}</span>
                      {activeCard.isAiGenerated && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#E5C158]">ИИ-кризис</span>
                        </>
                      )}
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-[#C7CBD4] truncate">
                      {ministry.advisorName}
                    </div>
                    <div className="text-[11px] text-[#788296] truncate">
                      {ministry.advisorTitle}
                    </div>
                  </div>
                </div>

                {/* Crisis Title & Narrative */}
                <h2
                  className="mt-5 font-display text-xl font-bold leading-snug text-[#F4F1EA]"
                  style={{ textWrap: 'balance' }}
                >
                  {activeCard.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#D0D5E0]">
                  {activeCard.description}
                </p>
              </div>

              {/* Swipe Hint Footer */}
              <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-3 text-[11px] text-[#788296]">
                <span>← Свайп влево</span>
                <span>Свайп вправо →</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Tactile Tap Decision Buttons (with Stat Preview on Hover/Touch) */}
      <div className="mx-auto grid max-w-md grid-cols-2 gap-2.5">
        <button
          type="button"
          onMouseEnter={() => onPreviewDelta(leftDelta)}
          onMouseLeave={() => onPreviewDelta(null)}
          onTouchStart={() => onPreviewDelta(leftDelta)}
          onTouchEnd={() => onPreviewDelta(null)}
          onClick={() => onChoose('left')}
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-white/[0.12] bg-[#0D121F] px-3 py-2.5 text-xs font-semibold text-[#F4F1EA] transition-transform duration-150 hover:border-[#F87171]/50 active:scale-[0.98]"
        >
          <ArrowLeft className="h-4 w-4 shrink-0 text-[#F87171]" />
          <span className="truncate">{activeCard.leftChoice.label}</span>
        </button>

        <button
          type="button"
          onMouseEnter={() => onPreviewDelta(rightDelta)}
          onMouseLeave={() => onPreviewDelta(null)}
          onTouchStart={() => onPreviewDelta(rightDelta)}
          onTouchEnd={() => onPreviewDelta(null)}
          onClick={() => onChoose('right')}
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#D4AF37] px-3 py-2.5 text-xs font-bold text-[#07090F] transition-transform duration-150 hover:bg-[#E5C158] active:scale-[0.98]"
        >
          <span className="truncate">{activeCard.rightChoice.label}</span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </button>
      </div>

      {/* On-Demand Gemini Black-Swan Crisis Generator */}
      <div className="mx-auto flex max-w-md flex-col items-center gap-2 pt-1">
        <button
          type="button"
          onClick={onRequestAiCard}
          disabled={isGeneratingAiCard}
          className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D4AF37]/30 bg-[#0D121F] px-4 py-2 text-xs font-medium text-[#E5C158] transition-colors hover:bg-[#131A2D] disabled:opacity-50"
        >
          {isGeneratingAiCard ? (
            <>
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              <span>ИИ готовит экстренный доклад...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              <span>Срочный доклад ИИ-советника</span>
            </>
          )}
        </button>

        {aiError && (
          <p className="text-center text-xs text-[#FCA5A5]">{aiError}</p>
        )}
      </div>
    </div>
  );
};
