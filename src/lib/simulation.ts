export type MarketKey = 'nextGoal' | 'nextCard' | 'totalCorners';

export type EventType =
  | 'attack'
  | 'corner'
  | 'shot'
  | 'save'
  | 'card'
  | 'goal'
  | 'var'
  | 'substitution';

export type MatchEvent = {
  id: string;
  tick: number;
  minute: number;
  second: number;
  type: EventType;
  team: 'home' | 'away' | 'neutral';
  text: string;
  x: number;
  y: number;
  impacts: Partial<Record<MarketKey, number>>;
};

export type Market = {
  key: MarketKey;
  icon: string;
  name: string;
  why: string;
  baseProbability: number;
  volatility: number;
  min: number;
  max: number;
  lines: { label: string; bookmaker: string; url: string; offset: number }[];
};

export type MarketSnapshot = Market & {
  probability: number;
  odds: number;
  delta: number;
  trend: 'up' | 'down' | 'flat';
  confidence: number;
};

export const TICK_SECONDS = 10;
export const TOTAL_TICKS = 34;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const seededNoise = (seed: number, tick: number) => {
  const x = Math.sin(seed * 97.13 + tick * 17.31) * 10000;
  return (x - Math.floor(x)) * 2 - 1;
};

export const events: MatchEvent[] = [
  { id: 'e1', tick: 2, minute: 2, second: 0, type: 'attack', team: 'home', text: 'Pulse FC force an early break down the left channel.', x: 32, y: 64, impacts: { nextGoal: 0.02 } },
  { id: 'e2', tick: 4, minute: 3, second: 20, type: 'corner', team: 'home', text: 'Corner won after sustained pressure. Delivery looks dangerous.', x: 18, y: 72, impacts: { totalCorners: 0.04, nextGoal: 0.01 } },
  { id: 'e3', tick: 6, minute: 5, second: 0, type: 'save', team: 'away', text: 'Sharp reaction save keeps Edge United level.', x: 74, y: 46, impacts: { nextGoal: -0.01 } },
  { id: 'e4', tick: 8, minute: 6, second: 20, type: 'card', team: 'away', text: 'Late tackle from Edge United. Referee reaches for yellow.', x: 58, y: 54, impacts: { nextCard: 0.06, nextGoal: 0.01 } },
  { id: 'e5', tick: 10, minute: 8, second: 0, type: 'shot', team: 'home', text: 'Pulse FC miss narrowly from the edge of the box.', x: 22, y: 56, impacts: { nextGoal: 0.03 } },
  { id: 'e6', tick: 13, minute: 10, second: 40, type: 'attack', team: 'away', text: 'Edge United transition quickly and pin the full-back.', x: 66, y: 35, impacts: { nextGoal: -0.02 } },
  { id: 'e7', tick: 15, minute: 12, second: 0, type: 'corner', team: 'away', text: 'Set-piece to Edge United from the right flank.', x: 86, y: 28, impacts: { totalCorners: 0.05 } },
  { id: 'e8', tick: 17, minute: 13, second: 20, type: 'var', team: 'neutral', text: 'VAR check for potential handball. Market volatility spikes.', x: 49, y: 50, impacts: { nextGoal: -0.03, nextCard: 0.03 } },
  { id: 'e9', tick: 19, minute: 14, second: 40, type: 'goal', team: 'home', text: 'GOAL Pulse FC. Cutback converted from six yards.', x: 16, y: 48, impacts: { nextGoal: 0.12, totalCorners: 0.03 } },
  { id: 'e10', tick: 22, minute: 16, second: 40, type: 'substitution', team: 'away', text: 'Edge United bring on fresh pace up top.', x: 61, y: 40, impacts: { nextGoal: -0.03 } },
  { id: 'e11', tick: 25, minute: 18, second: 20, type: 'card', team: 'home', text: 'Tactical foul by Pulse FC stops a break.', x: 43, y: 31, impacts: { nextCard: 0.05 } },
  { id: 'e12', tick: 28, minute: 20, second: 0, type: 'shot', team: 'away', text: 'Header clipped over from a deep cross.', x: 78, y: 60, impacts: { nextGoal: -0.01 } },
  { id: 'e13', tick: 31, minute: 22, second: 0, type: 'corner', team: 'home', text: 'Late pressure returns. Another corner for Pulse FC.', x: 12, y: 37, impacts: { totalCorners: 0.04 } },
  { id: 'e14', tick: 33, minute: 23, second: 20, type: 'attack', team: 'home', text: 'Pulse FC hold possession and manage the closing phase.', x: 35, y: 44, impacts: { nextGoal: 0.01 } },
];

export const markets: Market[] = [
  {
    key: 'nextGoal',
    icon: '⚽',
    name: 'Next Goal',
    why: 'Pressure index and final-third entries have shifted towards Pulse FC since the opener.',
    baseProbability: 0.46,
    volatility: 0.012,
    min: 1.4,
    max: 4.8,
    lines: [
      { label: 'Pulse FC next goal', bookmaker: 'Bet365', url: 'https://www.bet365.com/', offset: -0.15 },
      { label: 'Edge United next goal', bookmaker: 'William Hill', url: 'https://www.williamhill.com/', offset: 0.22 },
      { label: 'No goal in next 10 mins', bookmaker: 'Sky Bet', url: 'https://m.skybet.com/', offset: 0.35 },
    ],
  },
  {
    key: 'nextCard',
    icon: '🟨',
    name: 'Next Card',
    why: 'Foul tempo is climbing, with both midfields committing tactical stoppages.',
    baseProbability: 0.41,
    volatility: 0.01,
    min: 1.6,
    max: 5.4,
    lines: [
      { label: 'Next card: Edge United', bookmaker: 'Paddy Power', url: 'https://www.paddypower.com/', offset: -0.2 },
      { label: 'Next card: Pulse FC', bookmaker: 'Betfair', url: 'https://www.betfair.com/', offset: 0.14 },
      { label: 'No card in next 8 mins', bookmaker: 'Ladbrokes', url: 'https://sports.ladbrokes.com/', offset: 0.28 },
    ],
  },
  {
    key: 'totalCorners',
    icon: '📈',
    name: 'Total Corners',
    why: 'Wide overloads and repeated clearances are keeping corner expectancy elevated.',
    baseProbability: 0.49,
    volatility: 0.009,
    min: 1.5,
    max: 4.4,
    lines: [
      { label: 'Over 8.5 corners', bookmaker: 'Coral', url: 'https://sports.coral.co.uk/', offset: -0.1 },
      { label: 'Over 9.5 corners', bookmaker: 'Unibet', url: 'https://www.unibet.co.uk/', offset: 0.18 },
      { label: 'Under 10.5 corners', bookmaker: 'BetVictor', url: 'https://www.betvictor.com/', offset: 0.32 },
    ],
  },
];

export const getMatchClock = (tick: number) => {
  const totalSeconds = tick * TICK_SECONDS;
  const minute = Math.floor(totalSeconds / 60);
  const second = totalSeconds % 60;
  return `${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;
};

const marginOdds = (probability: number) => 1 / clamp(probability * 0.93, 0.18, 0.88);

export const buildSnapshots = (tick: number, seed = 22): MarketSnapshot[] => {
  const passedEvents = events.filter((e) => e.tick <= tick);

  return markets.map((market, index) => {
    const eventImpact = passedEvents.reduce((sum, event) => sum + (event.impacts[market.key] ?? 0), 0);
    const momentum = Math.sin((tick + index * 2.7) / 5.1) * 0.02;
    const noise = seededNoise(seed + index * 5, tick) * market.volatility;
    const probability = clamp(market.baseProbability + eventImpact + momentum + noise, 0.22, 0.78);
    const previousProbability = clamp(
      market.baseProbability +
        passedEvents.filter((e) => e.tick < tick).reduce((sum, event) => sum + (event.impacts[market.key] ?? 0), 0) +
        Math.sin((Math.max(tick - 1, 0) + index * 2.7) / 5.1) * 0.02 +
        seededNoise(seed + index * 5, Math.max(tick - 1, 0)) * market.volatility,
      0.22,
      0.78,
    );

    const odds = clamp(Number(marginOdds(probability).toFixed(2)), market.min, market.max);
    const prevOdds = clamp(Number(marginOdds(previousProbability).toFixed(2)), market.min, market.max);
    const delta = Number((odds - prevOdds).toFixed(2));

    return {
      ...market,
      probability,
      odds,
      delta,
      trend: delta < -0.01 ? 'down' : delta > 0.01 ? 'up' : 'flat',
      confidence: clamp(0.56 + Math.abs(eventImpact) * 1.4 + Math.max(0, 0.03 - Math.abs(delta)) * 3, 0.55, 0.93),
    };
  });
};

export const getHotBets = (tick: number) => {
  const snapshots = buildSnapshots(tick);
  const lastEvent = [...events].reverse().find((event) => event.tick <= tick);

  return snapshots
    .map((snapshot, idx) => {
      const momentumSignal = 1 - Math.min(Math.abs(snapshot.delta) / 0.18, 1);
      const priceDislocation = 1 - Math.min(Math.abs(snapshot.odds - 2.2) / 3, 1);
      const eventRelevance = lastEvent?.impacts[snapshot.key] ? Math.min(Math.abs(lastEvent.impacts[snapshot.key] ?? 0) * 8, 1) : 0.4;
      const noveltyDecay = Math.max(0.1, 1 - tick / TOTAL_TICKS);
      const score = momentumSignal * 0.35 + priceDislocation * 0.3 + eventRelevance * 0.2 + noveltyDecay * 0.15;

      return {
        id: snapshot.key,
        market: snapshot.name,
        icon: snapshot.icon,
        odds: snapshot.odds,
        score,
        reason:
          idx === 0 && lastEvent
            ? `${lastEvent.text} ${snapshot.name} now repriced.`
            : `${snapshot.name} remains active with controlled volatility and value at current line.`,
        confidenceLabel: score > 0.72 ? 'High confidence' : score > 0.58 ? 'Watchlist' : 'Speculative',
        url: snapshot.lines[0]?.url,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
};

export const buildSignals = (tick: number) => {
  const pressure = clamp(48 + tick * 1.2 + Math.sin(tick / 2) * 8, 40, 83);
  const possession = clamp(51 + Math.sin(tick / 3.2) * 7, 44, 62);
  const xgProxy = clamp(0.2 + tick * 0.05 + Math.sin(tick / 2.1) * 0.1, 0.1, 2.4);
  const setPiece = clamp(1 + tick * 0.24, 1, 10);
  const cardRisk = clamp(32 + Math.cos(tick / 2.7) * 14 + tick * 1.1, 20, 86);

  return [
    { label: 'Pressure index', value: `${pressure.toFixed(0)} / 100`, hint: 'Final-third touches + possession speed.' },
    { label: 'Possession trend', value: `${possession.toFixed(0)}% Pulse FC`, hint: 'Rolling 5-minute weighted possession.' },
    { label: 'xG proxy', value: xgProxy.toFixed(2), hint: 'Shot quality model, recalculated every tick.' },
    { label: 'Set-piece frequency', value: `${setPiece.toFixed(1)} per 20 mins`, hint: 'Corners and attacking free-kicks combined.' },
    { label: 'Card risk model', value: `${cardRisk.toFixed(0)}%`, hint: 'Ref strictness + duel intensity.' },
  ];
};
