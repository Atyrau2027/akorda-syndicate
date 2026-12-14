import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CRISIS_DECK,
  SUMMIT_LEADERS,
  getCountryById,
} from './data/simData';
import {
  CountryId,
  CrisisCard,
  LeaderboardEntry,
  NewsDispatch,
  SimGameState,
  StatDelta,
  SummitMessage,
  TreatyType,
} from './types/game';
import {
  applyCountryModifiers,
  calculateFinalScore,
  clampStat,
  createInitialSimState,
  evaluateEndCondition,
  generateDynamicRulerTitle,
  getLeaderboard,
  loadSavedSimState,
  recordLeaderboardRun,
  saveSimState,
  shuffleCards,
} from './utils/simEngine';
import { playSoundCue } from './utils/sound';
import { TopTickerHud } from './components/TopTickerHud';
import { PowerMeters } from './components/PowerMeters';
import { CountrySelectScreen } from './components/CountrySelectScreen';
import { SwipeDecisionDeck } from './components/SwipeDecisionDeck';
import { SummitView } from './components/SummitView';
import { LeaderboardView } from './components/LeaderboardView';
import { ChronicleView } from './components/ChronicleView';
import { BottomNav, SimTab } from './components/BottomNav';
import { LegacyEndModal } from './components/LegacyEndModal';

export default function App() {
  const savedInitial = useMemo(() => loadSavedSimState(), []);

  const [state, setState] = useState<SimGameState>(() => {
    if (savedInitial) {
      return { ...savedInitial, phase: 'COUNTRY_SELECT' };
    }
    return {
      ...createInitialSimState('kz', true),
      phase: 'COUNTRY_SELECT',
    };
  });

  const [activeTab, setActiveTab] = useState<SimTab>('decisions');
  const [previewDelta, setPreviewDelta] = useState<StatDelta | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => getLeaderboard());
  const [lastRunRank, setLastRunRank] = useState<number>(1);

  const [isGeneratingAiCard, setIsGeneratingAiCard] = useState(false);
  const [aiCardError, setAiCardError] = useState<string | null>(null);
  const [isSummitNegotiating, setIsSummitNegotiating] = useState(false);
  const [summitError, setSummitError] = useState<string | null>(null);
  const [confirmRestartOpen, setConfirmRestartOpen] = useState(false);

  const currentCountry = useMemo(() => getCountryById(state.countryId), [state.countryId]);

  useEffect(() => {
    saveSimState(state);
  }, [state]);

  const handleSelectCountry = (countryId: CountryId) => {
    const fresh = createInitialSimState(countryId, state.soundEnabled);
    setActiveTab('decisions');
    setPreviewDelta(null);
    setAiCardError(null);
    setSummitError(null);
    setState(fresh);
    playSoundCue('milestone', state.soundEnabled);
  };

  const handleResumeSaved = () => {
    if (!savedInitial) return;
    setState({ ...savedInitial, phase: 'PLAYING' });
    setActiveTab('decisions');
    playSoundCue('tick', state.soundEnabled);
  };

  const fetchGeminiCrisisCard = useCallback(
    async (snapshot: SimGameState, silentOnFailure: boolean) => {
      if (isGeneratingAiCard) return;
      setIsGeneratingAiCard(true);
      if (!silentOnFailure) setAiCardError(null);

      try {
        const country = getCountryById(snapshot.countryId);
        const response = await fetch('/api/sim/crisis-card', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            countryName: country.name,
            year: snapshot.year,
            gdpTrillions: snapshot.gdpTrillions,
            stats: snapshot.stats,
          }),
        });

        const payload = await response.json();
        if (!response.ok || !payload.card) {
          throw new Error(payload.error || 'Не удалось получить доклад ИИ-советника.');
        }

        const aiCard: CrisisCard = payload.card;
        setState((prev) => ({
          ...prev,
          deckQueue: [aiCard, ...prev.deckQueue],
        }));
        if (!silentOnFailure) {
          playSoundCue('crisis', snapshot.soundEnabled);
        }
      } catch (err: unknown) {
        if (!silentOnFailure) {
          const msg = err instanceof Error ? err.message : 'Ошибка ИИ-советника.';
          setAiCardError(msg);
          playSoundCue('error', snapshot.soundEnabled);
        }
      } finally {
        setIsGeneratingAiCard(false);
      }
    },
    [isGeneratingAiCard]
  );

  const finalizeIfEnded = useCallback(
    (draft: SimGameState): SimGameState => {
      const endReason = evaluateEndCondition(draft.stats, draft.gdpTrillions);
      if (!endReason) return draft;

      const isVictory = endReason === 'SUPERPOWER_6T';
      const title = generateDynamicRulerTitle(
        draft.countryId,
        draft.stats,
        draft.gdpTrillions,
        endReason,
        draft.signedTreaties.length
      );
      const finalScore = calculateFinalScore(
        draft.gdpTrillions,
        draft.stats,
        draft.cardsResolved,
        draft.signedTreaties.length,
        isVictory
      );

      const country = getCountryById(draft.countryId);
      const entry: LeaderboardEntry = {
        id: `run_${Date.now()}`,
        countryId: draft.countryId,
        countryName: country.name,
        rulerTitle: title,
        score: finalScore,
        peakGdpTrillions: draft.peakGdpTrillions,
        turnsSurvived: draft.turn,
        outcome: isVictory ? 'VICTORY' : 'DEFEAT',
        isPlayer: true,
        timestamp: Date.now(),
      };

      const { list, rank } = recordLeaderboardRun(entry);
      setLeaderboard(list);
      setLastRunRank(rank);
      playSoundCue(isVictory ? 'milestone' : 'error', draft.soundEnabled);

      return {
        ...draft,
        phase: 'ENDED',
        endReason,
        rulerTitle: title,
        score: finalScore,
      };
    },
    []
  );

  const handleChooseDecision = (direction: 'left' | 'right') => {
    let snapshotForAi: SimGameState | null = null;
    let shouldInjectAi = false;

    setState((prev) => {
      if (prev.phase !== 'PLAYING' || prev.deckQueue.length === 0) return prev;
      const [currentCard, ...restQueue] = prev.deckQueue;
      const choice = direction === 'left' ? currentCard.leftChoice : currentCard.rightChoice;
      const modified = applyCountryModifiers(prev.countryId, currentCard.ministry, choice.delta);

      const nextStats = {
        economy: clampStat(prev.stats.economy + (modified.economy || 0)),
        people: clampStat(prev.stats.people + (modified.people || 0)),
        elites: clampStat(prev.stats.elites + (modified.elites || 0)),
        influence: clampStat(prev.stats.influence + (modified.influence || 0)),
      };

      const nextGdp = Math.max(
        0.05,
        Number((prev.gdpTrillions + (modified.gdpDeltaTrillions || 0)).toFixed(2))
      );
      const nextPeakGdp = Math.max(prev.peakGdpTrillions, nextGdp);
      const nextTurn = prev.turn + 1;
      const nextYear = 2026 + Math.floor((nextTurn - 1) / 2);
      const nextResolved = prev.cardsResolved + 1;

      const ensuredQueue =
        restQueue.length < 4 ? [...restQueue, ...shuffleCards(CRISIS_DECK)] : restQueue;

      const dispatch: NewsDispatch = {
        id: `news_${Date.now()}`,
        source: direction === 'right' ? 'МИРОВОЙ ПУЛЬС' : 'ГЛОБАЛЬНЫЙ ВЕСТНИК',
        headline: choice.newsHeadline,
        turn: prev.turn,
        sentiment: (modified.gdpDeltaTrillions || 0) >= 0.25 ? 'Bullish' : 'Crisis',
      };

      const draft: SimGameState = {
        ...prev,
        turn: nextTurn,
        year: nextYear,
        stats: nextStats,
        gdpTrillions: nextGdp,
        peakGdpTrillions: nextPeakGdp,
        cardsResolved: nextResolved,
        score: calculateFinalScore(
          nextGdp,
          nextStats,
          nextResolved,
          prev.signedTreaties.length,
          false
        ),
        deckQueue: ensuredQueue,
        newsFeed: [dispatch, ...prev.newsFeed].slice(0, 30),
      };

      const checked = finalizeIfEnded(draft);
      if (checked.phase === 'PLAYING') {
        playSoundCue(direction === 'right' ? 'acquire' : 'tick', prev.soundEnabled);
        if (nextResolved % 4 === 0) {
          shouldInjectAi = true;
          snapshotForAi = checked;
        }
      }
      return checked;
    });

    setPreviewDelta(null);

    if (shouldInjectAi && snapshotForAi) {
      fetchGeminiCrisisCard(snapshotForAi, true);
    }
  };

  const handleSendSummitOffer = async (
    leaderId: string,
    treatyType: TreatyType,
    customProposal?: string
  ) => {
    if (isSummitNegotiating || state.phase !== 'PLAYING') return;
    setIsSummitNegotiating(true);
    setSummitError(null);

    const leader = SUMMIT_LEADERS.find((l) => l.id === leaderId);
    const treatyLabelMap: Record<TreatyType, string> = {
      trade: 'Предлагаю заключить торговый пакт и открыть логистические коридоры.',
      ai_alliance: 'Предлагаю создать совместный ИИ-альянс и обменяться технологиями.',
      sanctions: 'Требую пересмотреть и снять торговые ограничения в обмен на гарантии.',
      defense_pact: 'Предлагаю закрытый договор о стратегической безопасности.',
    };

    const playerText = customProposal || treatyLabelMap[treatyType];
    const playerMsg: SummitMessage = {
      id: `sum_p_${Date.now()}`,
      sender: 'player',
      leaderId,
      text: playerText,
      timestamp: Date.now(),
    };

    const existingChat = state.summitChats[leaderId] || [];

    setState((prev) => ({
      ...prev,
      summitChats: {
        ...prev.summitChats,
        [leaderId]: [...(prev.summitChats[leaderId] || []), playerMsg].slice(-16),
      },
    }));

    try {
      const response = await fetch('/api/sim/summit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerCountryName: currentCountry.name,
          leaderId,
          treatyType,
          customProposal,
          relation: state.leaderRelations[leaderId] ?? leader?.defaultRelation ?? 50,
          gdpTrillions: state.gdpTrillions,
          stats: state.stats,
          history: existingChat,
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload.summitResult) {
        throw new Error(payload.error || 'Не удалось связаться с саммитом.');
      }

      const res = payload.summitResult;
      const modified = applyCountryModifiers(state.countryId, 'summit', res.delta);
      const relationShift = state.countryId === 'ch' ? res.relationDelta + 4 : res.relationDelta;

      const deltaParts: string[] = [];
      if (modified.economy) deltaParts.push(`Экон ${modified.economy > 0 ? '+' : ''}${modified.economy}%`);
      if (modified.influence) deltaParts.push(`Влиян ${modified.influence > 0 ? '+' : ''}${modified.influence}%`);
      if (modified.gdpDeltaTrillions)
        deltaParts.push(`ВВП ${modified.gdpDeltaTrillions > 0 ? '+' : ''}${modified.gdpDeltaTrillions.toFixed(2)}T`);

      const leaderMsg: SummitMessage = {
        id: `sum_l_${Date.now()}`,
        sender: 'leader',
        leaderId,
        text: res.reply,
        deltaSummary: deltaParts.join(' · ') || undefined,
        treatySigned: res.treatySigned && res.treatyName ? res.treatyName : undefined,
        timestamp: Date.now(),
      };

      setState((prev) => {
        const nextStats = {
          economy: clampStat(prev.stats.economy + (modified.economy || 0)),
          people: clampStat(prev.stats.people + (modified.people || 0)),
          elites: clampStat(prev.stats.elites + (modified.elites || 0)),
          influence: clampStat(prev.stats.influence + (modified.influence || 0)),
        };

        const nextGdp = Math.max(
          0.05,
          Number((prev.gdpTrillions + (modified.gdpDeltaTrillions || 0)).toFixed(2))
        );
        const nextPeakGdp = Math.max(prev.peakGdpTrillions, nextGdp);
        const nextRel = clampStat((prev.leaderRelations[leaderId] ?? 50) + relationShift);

        const nextTreaties =
          res.treatySigned && res.treatyName
            ? [`${res.treatyName} (${leader?.countryName || leaderId})`, ...prev.signedTreaties]
            : prev.signedTreaties;

        const newsItem: NewsDispatch = {
          id: `news_sum_${Date.now()}`,
          source: 'САММИТ LIVE',
          headline: res.breakingNewsHeadline,
          turn: prev.turn,
          sentiment: 'Summit',
        };

        const draft: SimGameState = {
          ...prev,
          stats: nextStats,
          gdpTrillions: nextGdp,
          peakGdpTrillions: nextPeakGdp,
          signedTreaties: nextTreaties,
          leaderRelations: {
            ...prev.leaderRelations,
            [leaderId]: nextRel,
          },
          summitChats: {
            ...prev.summitChats,
            [leaderId]: [...(prev.summitChats[leaderId] || []), leaderMsg].slice(-16),
          },
          score: calculateFinalScore(
            nextGdp,
            nextStats,
            prev.cardsResolved,
            nextTreaties.length,
            false
          ),
          newsFeed: [newsItem, ...prev.newsFeed].slice(0, 30),
        };

        const checked = finalizeIfEnded(draft);
        if (checked.phase === 'PLAYING') {
          playSoundCue(res.treatySigned ? 'milestone' : 'shield', prev.soundEnabled);
        }
        return checked;
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Ошибка переговоров на саммите.';
      setSummitError(msg);
      playSoundCue('error', state.soundEnabled);
    } finally {
      setIsSummitNegotiating(false);
    }
  };

  const handleGoToCountrySelect = () => {
    setConfirmRestartOpen(false);
    setState((prev) => ({
      ...prev,
      phase: 'COUNTRY_SELECT',
    }));
  };

  const activeCard = state.deckQueue[0] || null;
  const nextCard = state.deckQueue[1] || null;
  const isPlaying = state.phase !== 'COUNTRY_SELECT';

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#07090F] text-[#F4F1EA]">
      <TopTickerHud
        countryName={currentCountry.name}
        year={state.year}
        isPlaying={isPlaying}
        soundEnabled={state.soundEnabled}
        latestNews={state.newsFeed}
        onToggleSound={() =>
          setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
        }
        onRequestRestart={() => setConfirmRestartOpen(true)}
      />

      {state.phase === 'COUNTRY_SELECT' ? (
        <CountrySelectScreen
          savedState={savedInitial}
          onSelectCountry={handleSelectCountry}
          onResumeSaved={handleResumeSaved}
        />
      ) : (
        <main className="mx-auto w-full max-w-6xl px-3.5 pb-24 pt-3.5 sm:px-6 lg:pb-24 lg:pt-5">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* Primary Mobile-First Playfield */}
            <div className="mx-auto w-full max-w-md space-y-3.5 lg:col-span-7 lg:max-w-lg">
              <PowerMeters
                stats={state.stats}
                gdpTrillions={state.gdpTrillions}
                previewDelta={activeTab === 'decisions' ? previewDelta : null}
              />

              {activeTab === 'decisions' && (
                <SwipeDecisionDeck
                  countryId={state.countryId}
                  activeCard={activeCard}
                  nextCard={nextCard}
                  turn={state.turn}
                  isGeneratingAiCard={isGeneratingAiCard}
                  aiError={aiCardError}
                  onPreviewDelta={setPreviewDelta}
                  onChoose={handleChooseDecision}
                  onRequestAiCard={() => fetchGeminiCrisisCard(state, false)}
                />
              )}

              {activeTab === 'summit' && (
                <SummitView
                  playerCountryId={state.countryId}
                  leaderRelations={state.leaderRelations}
                  summitChats={state.summitChats}
                  signedTreaties={state.signedTreaties}
                  isNegotiating={isSummitNegotiating}
                  error={summitError}
                  onSendTreatyOffer={handleSendSummitOffer}
                  onDismissError={() => setSummitError(null)}
                />
              )}

              {activeTab === 'leaderboard' && (
                <LeaderboardView
                  entries={leaderboard}
                  currentScore={state.score}
                  currentGdp={state.gdpTrillions}
                />
              )}

              {activeTab === 'chronicle' && <ChronicleView state={state} />}
            </div>

            {/* Complementary Desktop Side Rail (hidden on mobile phones) */}
            <aside
              aria-label="Сводка державы и рейтинг"
              className="hidden space-y-4 lg:col-span-5 lg:block"
            >
              <div className="rounded-2xl border border-white/[0.08] bg-[#0D121F] p-5">
                <div className="text-xs font-medium text-[#E5C158]">
                  Держава: {currentCountry.name}
                </div>
                <div className="mt-1 font-display text-lg font-bold text-[#F4F1EA]">
                  {currentCountry.bonusTitle}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#9BA1AE]">
                  {currentCountry.bonusDescription}
                </p>
              </div>

              <LeaderboardView
                entries={leaderboard.slice(0, 5)}
                currentScore={state.score}
                currentGdp={state.gdpTrillions}
              />

              <div className="rounded-2xl border border-white/[0.08] bg-[#0D121F] p-5">
                <div className="text-xs font-semibold text-[#E5C158]">
                  Последние мировые сводки
                </div>
                <div className="mt-3 divide-y divide-white/[0.06]">
                  {state.newsFeed.slice(0, 4).map((item) => (
                    <div key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                      <div className="font-mono text-[10px] text-[#788296]">
                        {item.source} · Ход {item.turn}
                      </div>
                      <div className="mt-0.5 text-xs text-[#D7DCE5]">{item.headline}</div>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </main>
      )}

      {isPlaying && <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />}

      <LegacyEndModal
        state={state}
        globalRank={lastRunRank}
        onNewCampaign={handleGoToCountrySelect}
      />

      {confirmRestartOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="restart-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-sm rounded-2xl border border-white/[0.1] bg-[#0D121F] p-5">
            <h2 id="restart-modal-title" className="font-display text-lg font-bold text-[#F4F1EA]">
              Начать новую кампанию?
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#9BA1AE]">
              Вы вернётесь к выбору державы. Текущий прогресс кампании будет сброшен, а рекорды
              в Глобальном рейтинге сохранятся.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmRestartOpen(false)}
                className="min-h-[40px] rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#F4F1EA]"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={handleGoToCountrySelect}
                className="min-h-[40px] rounded-xl bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#07090F]"
              >
                Выбрать державу
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
