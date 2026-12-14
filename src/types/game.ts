export type CountryId = 'kz' | 'us' | 'ae' | 'ch' | 'jp';

export type MinistryId = 'energy' | 'defense' | 'ai_tech' | 'finance' | 'intel';

export type StatKey = 'economy' | 'people' | 'elites' | 'influence';

export interface PowerStats {
  economy: number; // 0 to 100
  people: number; // 0 to 100
  elites: number; // 0 to 100
  influence: number; // 0 to 100
}

export interface StatDelta {
  economy?: number;
  people?: number;
  elites?: number;
  influence?: number;
  gdpDeltaTrillions?: number;
}

export interface CountryProfile {
  id: CountryId;
  name: string;
  tagline: string;
  bonusTitle: string;
  bonusDescription: string;
  startingGdpTrillions: number;
  startingStats: PowerStats;
  code: string;
}

export interface MinistryProfile {
  id: MinistryId;
  name: string;
  advisorTitle: string;
  advisorName: string;
  portraitPath: string;
}

export interface CrisisOption {
  label: string;
  delta: StatDelta;
  newsHeadline: string;
}

export interface CrisisCard {
  id: string;
  ministry: MinistryId;
  title: string;
  description: string;
  leftChoice: CrisisOption;
  rightChoice: CrisisOption;
  isAiGenerated?: boolean;
}

export interface SummitLeader {
  id: string;
  countryCode: string;
  countryName: string;
  leaderName: string;
  leaderTitle: string;
  defaultRelation: number;
  personality: string;
}

export type TreatyType = 'trade' | 'ai_alliance' | 'sanctions' | 'defense_pact';

export interface SummitMessage {
  id: string;
  sender: 'player' | 'leader';
  leaderId: string;
  text: string;
  deltaSummary?: string;
  treatySigned?: string;
  timestamp: number;
}

export interface NewsDispatch {
  id: string;
  source: string;
  headline: string;
  turn: number;
  sentiment: 'Bullish' | 'Crisis' | 'Summit';
}

export interface LeaderboardEntry {
  id: string;
  countryId: CountryId;
  countryName: string;
  rulerTitle: string;
  score: number;
  peakGdpTrillions: number;
  turnsSurvived: number;
  outcome: 'VICTORY' | 'DEFEAT';
  isPlayer: boolean;
  timestamp: number;
}

export type EndReason =
  | 'SUPERPOWER_6T'
  | 'ECONOMIC_COLLAPSE'
  | 'REVOLUTION'
  | 'COUP'
  | 'ISOLATION'
  | null;

export interface SimGameState {
  phase: 'COUNTRY_SELECT' | 'PLAYING' | 'ENDED';
  countryId: CountryId;
  turn: number;
  year: number;
  stats: PowerStats;
  gdpTrillions: number;
  peakGdpTrillions: number;
  score: number;
  endReason: EndReason;
  rulerTitle: string;
  deckQueue: CrisisCard[];
  cardsResolved: number;
  signedTreaties: string[];
  leaderRelations: Record<string, number>;
  summitChats: Record<string, SummitMessage[]>;
  newsFeed: NewsDispatch[];
  soundEnabled: boolean;
  lastSavedAt: number;
}
