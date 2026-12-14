import {
  BENCHMARK_LEADERBOARD,
  COUNTRIES,
  CRISIS_DECK,
  SUMMIT_LEADERS,
  TARGET_GDP_TRILLIONS,
  getCountryById,
} from '../data/simData';
import {
  CountryId,
  CrisisCard,
  EndReason,
  LeaderboardEntry,
  MinistryId,
  PowerStats,
  SimGameState,
  StatDelta,
} from '../types/game';

export const SIM_STORAGE_KEY = 'sovereign_crisis_sim_ru_v1';
export const LEADERBOARD_STORAGE_KEY = 'sovereign_crisis_leaderboard_ru_v1';

export function clampStat(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

export function shuffleCards(cards: CrisisCard[]): CrisisCard[] {
  const arr = [...cards];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createInitialSimState(
  countryId: CountryId,
  soundEnabled = true
): SimGameState {
  const country = getCountryById(countryId);
  const relations: Record<string, number> = {};
  for (const leader of SUMMIT_LEADERS) {
    relations[leader.id] = leader.defaultRelation;
  }

  return {
    phase: 'PLAYING',
    countryId,
    turn: 1,
    year: 2026,
    stats: { ...country.startingStats },
    gdpTrillions: country.startingGdpTrillions,
    peakGdpTrillions: country.startingGdpTrillions,
    score: Math.round(country.startingGdpTrillions * 450),
    endReason: null,
    rulerTitle: 'Молодой Стратег',
    deckQueue: shuffleCards(CRISIS_DECK),
    cardsResolved: 0,
    signedTreaties: [],
    leaderRelations: relations,
    summitChats: {},
    newsFeed: [
      {
        id: `init_${Date.now()}`,
        source: 'МИРОВОЙ ПУЛЬС',
        headline: `${country.name}: к власти пришёл новый стратег с курсом на сверхдержаву $6T`,
        turn: 1,
        sentiment: 'Bullish',
      },
    ],
    soundEnabled,
    lastSavedAt: Date.now(),
  };
}

export function applyCountryModifiers(
  countryId: CountryId,
  ministry: MinistryId | 'summit',
  rawDelta: StatDelta
): StatDelta {
  const d: StatDelta = {
    economy: rawDelta.economy || 0,
    people: rawDelta.people || 0,
    elites: rawDelta.elites || 0,
    influence: rawDelta.influence || 0,
    gdpDeltaTrillions: rawDelta.gdpDeltaTrillions || 0,
  };

  if (countryId === 'kz') {
    if (ministry === 'energy') {
      if ((d.economy || 0) > 0) d.economy = Math.round((d.economy || 0) * 1.35);
      if ((d.gdpDeltaTrillions || 0) > 0)
        d.gdpDeltaTrillions = Number(((d.gdpDeltaTrillions || 0) * 1.35).toFixed(2));
    }
    if ((d.elites || 0) < 0) {
      d.elites = Math.round((d.elites || 0) * 0.8);
    }
  } else if (countryId === 'us') {
    if ((ministry === 'defense' || ministry === 'ai_tech') && (d.influence || 0) > 0) {
      d.influence = Math.round((d.influence || 0) * 1.3);
    }
    if ((d.people || 0) < 0) {
      d.people = Math.round((d.people || 0) * 1.2);
    }
  } else if (countryId === 'ae') {
    if ((ministry === 'finance' || ministry === 'ai_tech') && (d.economy || 0) > 0) {
      d.economy = Math.round((d.economy || 0) * 1.35);
    }
    if ((d.economy || 0) < 0) {
      d.economy = Math.round((d.economy || 0) * 0.75);
    }
  } else if (countryId === 'ch') {
    if ((d.people || 0) < 0) d.people = Math.round((d.people || 0) * 0.75);
    if ((d.elites || 0) < 0) d.elites = Math.round((d.elites || 0) * 0.75);
  } else if (countryId === 'jp') {
    if (ministry === 'ai_tech' && (d.gdpDeltaTrillions || 0) > 0) {
      d.gdpDeltaTrillions = Number(((d.gdpDeltaTrillions || 0) * 1.45).toFixed(2));
    }
  }

  return d;
}

export function evaluateEndCondition(
  stats: PowerStats,
  gdpTrillions: number
): EndReason {
  if (gdpTrillions >= TARGET_GDP_TRILLIONS) return 'SUPERPOWER_6T';
  if (stats.economy <= 0) return 'ECONOMIC_COLLAPSE';
  if (stats.people <= 0) return 'REVOLUTION';
  if (stats.elites <= 0) return 'COUP';
  if (stats.influence <= 0) return 'ISOLATION';
  return null;
}

export function generateDynamicRulerTitle(
  countryId: CountryId,
  stats: PowerStats,
  gdpTrillions: number,
  endReason: EndReason,
  treatiesCount: number
): string {
  if (endReason === 'SUPERPOWER_6T') {
    if (countryId === 'kz' && stats.influence >= 65) return '«Кибер-Хан»';
    if (stats.people >= 70) return '«Архитектор Золотого Века»';
    if (treatiesCount >= 2) return '«Великий Дипломат Мира»';
    return '«Суверенный Титан $6T»';
  }
  if (endReason === 'COUP') return '«Жертва Дворцового Заговора»';
  if (endReason === 'REVOLUTION') return '«Свергнутый Автократ»';
  if (endReason === 'ECONOMIC_COLLAPSE') return '«Банкрот Эпохи»';
  if (endReason === 'ISOLATION') return '«Изгой Мировых Рынков»';

  if (gdpTrillions >= 4.0) return '«Железный Реформатор»';
  if (stats.influence >= 75) return '«Серый Кардинал»';
  if (stats.economy >= 75) return '«Магистр Капитала»';
  return '«Кризисный Стратег»';
}

export function calculateFinalScore(
  gdpTrillions: number,
  stats: PowerStats,
  cardsResolved: number,
  treatiesCount: number,
  isVictory: boolean
): number {
  const avgStat = (stats.economy + stats.people + stats.elites + stats.influence) / 4;
  return Math.round(
    gdpTrillions * 950 +
      avgStat * 28 +
      cardsResolved * 90 +
      treatiesCount * 350 +
      (isVictory ? 2500 : 0)
  );
}

export function getLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_STORAGE_KEY);
    if (!raw) return [...BENCHMARK_LEADERBOARD].sort((a, b) => b.score - a.score);
    const parsed = JSON.parse(raw) as LeaderboardEntry[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [...BENCHMARK_LEADERBOARD].sort((a, b) => b.score - a.score);
    }
    return parsed.sort((a, b) => b.score - a.score).slice(0, 15);
  } catch {
    return [...BENCHMARK_LEADERBOARD].sort((a, b) => b.score - a.score);
  }
}

export function recordLeaderboardRun(entry: LeaderboardEntry): {
  list: LeaderboardEntry[];
  rank: number;
} {
  const existing = getLeaderboard();
  const merged = [...existing, entry].sort((a, b) => b.score - a.score).slice(0, 15);
  try {
    localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // ignore storage limits
  }
  const rankIdx = merged.findIndex((item) => item.id === entry.id);
  return { list: merged, rank: rankIdx >= 0 ? rankIdx + 1 : merged.length };
}

export function loadSavedSimState(): SimGameState | null {
  try {
    const raw = localStorage.getItem(SIM_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SimGameState;
    if (!parsed || !parsed.stats || !parsed.countryId) return null;
    const validCountry = COUNTRIES.some((c) => c.id === parsed.countryId);
    if (!validCountry) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSimState(state: SimGameState): void {
  try {
    localStorage.setItem(SIM_STORAGE_KEY, JSON.stringify({ ...state, lastSavedAt: Date.now() }));
  } catch {
    // ignore
  }
}
