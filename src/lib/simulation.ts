export type TeamSide = 'home' | 'away';

export type MarketKey =
  | 'nextGoal'
  | 'nextCard'
  | 'totalCorners'
  | 'konateToBeCarded'
  | 'salahShotOnTarget'
  | 'deBruyneAssist';

export type EventType =
  | 'attack'
  | 'corner'
  | 'shot'
  | 'save'
  | 'card'
  | 'redCard'
  | 'goal'
  | 'var'
  | 'substitution'
  | 'foul';

export type Player = {
  id: string;
  name: string;
  number: number;
  position: 'GK' | 'DEF' | 'MID' | 'FWD';
};

export type PlayerUpdate = {
  playerId: string;
  shots?: number;
  shotsOnTarget?: number;
  passesCompleted?: number;
  tacklesWon?: number;
  foulsCommitted?: number;
  yellowCards?: number;
  redCards?: number;
  xg?: number;
};

export type MatchEvent = {
  id: string;
  tick: number;
  minute: number;
  second: number;
  type: EventType;
  team: TeamSide | 'neutral';
  playerId?: string;
  text: string;
  detail: string;
  x: number;
  y: number;
  transientTicks?: number;
  impacts: Partial<Record<MarketKey, number>>;
  teamStatsImpact?: {
    possessionHome?: number;
    possessionAway?: number;
    attacksHome?: number;
    attacksAway?: number;
    cornersHome?: number;
    cornersAway?: number;
    shotsOnTargetHome?: number;
    shotsOnTargetAway?: number;
    foulsHome?: number;
    foulsAway?: number;
  };
  playerUpdates?: PlayerUpdate[];
};

export type TeamData = {
  name: string;
  shortName: string;
  side: TeamSide;
  lineup: Player[];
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

export type TeamMatchStats = {
  possession: number;
  attacks: number;
  corners: number;
  shotsOnTarget: number;
  fouls: number;
  yellowCards: number;
  redCards: number;
};

export type PlayerLiveStats = {
  playerId: string;
  name: string;
  team: TeamSide;
  position: Player['position'];
  shots: number;
  shotsOnTarget: number;
  passesCompleted: number;
  tacklesWon: number;
  foulsCommitted: number;
  yellowCards: number;
  redCards: number;
  xg: number;
};

export const TICK_SECONDS = 10;
export const TOTAL_TICKS = 42;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const seededNoise = (seed: number, tick: number) => {
  const x = Math.sin(seed * 97.13 + tick * 17.31) * 10000;
  return (x - Math.floor(x)) * 2 - 1;
};

export const teams: Record<TeamSide, TeamData> = {
  home: {
    side: 'home',
    name: 'Liverpool',
    shortName: 'LIV',
    lineup: [
      { id: 'alisson', name: 'Alisson Becker', number: 1, position: 'GK' },
      { id: 'taa', name: 'Trent Alexander-Arnold', number: 66, position: 'DEF' },
      { id: 'konate', name: 'Ibrahima Konaté', number: 5, position: 'DEF' },
      { id: 'van_dijk', name: 'Virgil van Dijk', number: 4, position: 'DEF' },
      { id: 'robertson', name: 'Andrew Robertson', number: 26, position: 'DEF' },
      { id: 'szoboszlai', name: 'Dominik Szoboszlai', number: 8, position: 'MID' },
      { id: 'mac_allister', name: 'Alexis Mac Allister', number: 10, position: 'MID' },
      { id: 'gravenberch', name: 'Ryan Gravenberch', number: 38, position: 'MID' },
      { id: 'salah', name: 'Mohamed Salah', number: 11, position: 'FWD' },
      { id: 'diaz', name: 'Luis Díaz', number: 7, position: 'FWD' },
      { id: 'nunez', name: 'Darwin Núñez', number: 9, position: 'FWD' },
    ],
  },
  away: {
    side: 'away',
    name: 'Manchester City',
    shortName: 'MCI',
    lineup: [
      { id: 'ederson', name: 'Ederson', number: 31, position: 'GK' },
      { id: 'walker', name: 'Kyle Walker', number: 2, position: 'DEF' },
      { id: 'dias', name: 'Rúben Dias', number: 3, position: 'DEF' },
      { id: 'gvardiol', name: 'Joško Gvardiol', number: 24, position: 'DEF' },
      { id: 'akanji', name: 'Manuel Akanji', number: 25, position: 'DEF' },
      { id: 'rodri', name: 'Rodri', number: 16, position: 'MID' },
      { id: 'de_bruyne', name: 'Kevin De Bruyne', number: 17, position: 'MID' },
      { id: 'foden', name: 'Phil Foden', number: 47, position: 'MID' },
      { id: 'silva', name: 'Bernardo Silva', number: 20, position: 'MID' },
      { id: 'doku', name: 'Jérémy Doku', number: 11, position: 'FWD' },
      { id: 'haaland', name: 'Erling Haaland', number: 9, position: 'FWD' },
    ],
  },
};

const persistentEventTypes: EventType[] = ['goal', 'redCard'];

export const events: MatchEvent[] = [
  {
    id: 'e1', tick: 2, minute: 1, second: 20, type: 'attack', team: 'home', playerId: 'salah',
    text: 'Salah drives at Gvardiol down Liverpool\'s right.',
    detail: 'Liverpool isolate Salah against Gvardiol. Two touches into the box force City to retreat.',
    x: 71, y: 20, transientTicks: 6,
    impacts: { nextGoal: 0.02, salahShotOnTarget: 0.03 },
    teamStatsImpact: { attacksHome: 1, possessionHome: 1, possessionAway: -1 },
    playerUpdates: [{ playerId: 'salah', passesCompleted: 2 }],
  },
  {
    id: 'e2', tick: 4, minute: 2, second: 10, type: 'corner', team: 'home', playerId: 'taa',
    text: 'Alexander-Arnold wins a corner with an inswinging cross.',
    detail: 'City clear hurriedly at the near post. Set-piece pressure building for Liverpool.',
    x: 95, y: 15, transientTicks: 7,
    impacts: { totalCorners: 0.05, nextGoal: 0.01 },
    teamStatsImpact: { cornersHome: 1, attacksHome: 1, possessionHome: 1, possessionAway: -1 },
    playerUpdates: [{ playerId: 'taa', passesCompleted: 3 }],
  },
  {
    id: 'e3', tick: 6, minute: 3, second: 0, type: 'save', team: 'away', playerId: 'ederson',
    text: 'Ederson tips Núñez\'s header over the bar.',
    detail: 'Excellent reaction save from close range. Núñez generated 0.18 xG from the near-post flick.',
    x: 93, y: 31, transientTicks: 7,
    impacts: { nextGoal: 0.03, salahShotOnTarget: -0.01 },
    teamStatsImpact: { shotsOnTargetHome: 1, attacksHome: 1 },
    playerUpdates: [{ playerId: 'nunez', shots: 1, shotsOnTarget: 1, xg: 0.18 }],
  },
  {
    id: 'e4', tick: 9, minute: 4, second: 30, type: 'attack', team: 'away', playerId: 'doku',
    text: 'Doku accelerates beyond Alexander-Arnold in transition.',
    detail: 'City break into Liverpool\'s left half-space, creating a three-versus-three transition.',
    x: 28, y: 43, transientTicks: 6,
    impacts: { nextGoal: -0.02, deBruyneAssist: 0.02 },
    teamStatsImpact: { attacksAway: 2, possessionAway: 1, possessionHome: -1 },
    playerUpdates: [{ playerId: 'doku', passesCompleted: 2 }],
  },
  {
    id: 'e5', tick: 11, minute: 5, second: 10, type: 'card', team: 'home', playerId: 'konate',
    text: 'Konaté booked for clipping Haaland on the break.',
    detail: 'Tactical yellow for stopping a central counter. Referee had clear line of sight.',
    x: 41, y: 30, transientTicks: 10,
    impacts: { nextCard: 0.1, konateToBeCarded: -0.26 },
    teamStatsImpact: { foulsHome: 1 },
    playerUpdates: [{ playerId: 'konate', foulsCommitted: 1, yellowCards: 1 }],
  },
  {
    id: 'e6', tick: 14, minute: 6, second: 20, type: 'shot', team: 'away', playerId: 'haaland',
    text: 'Haaland drags a low shot just wide of Alisson\'s right post.',
    detail: 'Cutback from De Bruyne finds Haaland central. Shot misses by less than a metre.',
    x: 13, y: 34, transientTicks: 8,
    impacts: { nextGoal: -0.03, deBruyneAssist: 0.04 },
    teamStatsImpact: { attacksAway: 1 },
    playerUpdates: [{ playerId: 'haaland', shots: 1, xg: 0.16 }, { playerId: 'de_bruyne', passesCompleted: 2 }],
  },
  {
    id: 'e7', tick: 17, minute: 7, second: 30, type: 'goal', team: 'home', playerId: 'salah',
    text: 'GOAL Liverpool. Salah bends one in off the far post.',
    detail: 'Mac Allister wins second ball, slides Salah inside. First-time finish from 12 yards.',
    x: 88, y: 28,
    impacts: { nextGoal: 0.15, salahShotOnTarget: -0.18 },
    teamStatsImpact: { attacksHome: 1, shotsOnTargetHome: 1, possessionHome: 1, possessionAway: -1 },
    playerUpdates: [{ playerId: 'salah', shots: 1, shotsOnTarget: 1, xg: 0.29 }],
  },
  {
    id: 'e8', tick: 20, minute: 8, second: 40, type: 'var', team: 'neutral',
    text: 'VAR confirms Salah was onside by a shoulder.',
    detail: 'Semi-automated offside check complete. Goal stands after 32-second review.',
    x: 52, y: 31, transientTicks: 10,
    impacts: { nextGoal: -0.02, nextCard: 0.03 },
  },
  {
    id: 'e9', tick: 23, minute: 9, second: 40, type: 'corner', team: 'away', playerId: 'de_bruyne',
    text: 'De Bruyne whips in a dangerous corner for City.',
    detail: 'Van Dijk clears at full stretch. Recycled possession keeps City high.',
    x: 6, y: 50, transientTicks: 7,
    impacts: { totalCorners: 0.05, deBruyneAssist: 0.03 },
    teamStatsImpact: { cornersAway: 1, attacksAway: 1, possessionAway: 1, possessionHome: -1 },
    playerUpdates: [{ playerId: 'de_bruyne', passesCompleted: 3 }],
  },
  {
    id: 'e10', tick: 26, minute: 10, second: 50, type: 'substitution', team: 'away',
    text: 'City bring on Julián Álvarez for Bernardo Silva.',
    detail: 'Pep switches to two central forwards to chase an equaliser.',
    x: 49, y: 5, transientTicks: 9,
    impacts: { nextGoal: -0.02 },
  },
  {
    id: 'e11', tick: 29, minute: 12, second: 0, type: 'foul', team: 'away', playerId: 'rodri',
    text: 'Rodri halts Díaz with a cynical pull-back.',
    detail: 'Referee warns Rodri. Liverpool free-kick in crossing territory.',
    x: 64, y: 41, transientTicks: 7,
    impacts: { nextCard: 0.06 },
    teamStatsImpact: { foulsAway: 1 },
    playerUpdates: [{ playerId: 'rodri', foulsCommitted: 1 }],
  },
  {
    id: 'e12', tick: 32, minute: 13, second: 10, type: 'redCard', team: 'away', playerId: 'walker',
    text: 'RED CARD Manchester City. Walker dismissed for last-man challenge.',
    detail: 'Walker clips Díaz when through on goal. Straight red after brief VAR check.',
    x: 66, y: 39,
    impacts: { nextCard: 0.22, nextGoal: 0.09 },
    teamStatsImpact: { foulsAway: 1 },
    playerUpdates: [{ playerId: 'walker', foulsCommitted: 1, redCards: 1 }],
  },
  {
    id: 'e13', tick: 35, minute: 14, second: 30, type: 'shot', team: 'home', playerId: 'diaz',
    text: 'Díaz rifles over from close range after a low cutback.',
    detail: 'High-value opening from six yards; execution lets City off the hook.',
    x: 86, y: 37, transientTicks: 8,
    impacts: { nextGoal: 0.02 },
    teamStatsImpact: { attacksHome: 1 },
    playerUpdates: [{ playerId: 'diaz', shots: 1, xg: 0.21 }],
  },
  {
    id: 'e14', tick: 39, minute: 16, second: 10, type: 'attack', team: 'away', playerId: 'de_bruyne',
    text: 'De Bruyne finds Álvarez between the lines for a final surge.',
    detail: 'City still create despite ten men. Liverpool compact shape blocks the final pass.',
    x: 24, y: 24, transientTicks: 7,
    impacts: { deBruyneAssist: 0.05, nextGoal: -0.01 },
    teamStatsImpact: { attacksAway: 1, possessionAway: 1, possessionHome: -1 },
    playerUpdates: [{ playerId: 'de_bruyne', passesCompleted: 4 }],
  },
  {
    id: 'e15', tick: 41, minute: 17, second: 0, type: 'attack', team: 'home', playerId: 'mac_allister',
    text: 'Liverpool keep the ball in the corner to run the clock down.',
    detail: 'Smart game management in the closing phase with sustained possession chains.',
    x: 91, y: 55, transientTicks: 6,
    impacts: { nextGoal: -0.02 },
    teamStatsImpact: { possessionHome: 2, possessionAway: -2, attacksHome: 1 },
    playerUpdates: [{ playerId: 'mac_allister', passesCompleted: 5 }],
  },
];

export const markets: Market[] = [
  {
    key: 'nextGoal',
    icon: '⚽',
    name: 'Next Goal',
    why: 'Model weights territory, shot quality and game-state adjustments after key moments.',
    baseProbability: 0.47,
    volatility: 0.013,
    min: 1.35,
    max: 5.2,
    lines: [
      { label: 'Liverpool next goal', bookmaker: 'Bet365', url: 'https://www.bet365.com/', offset: -0.14 },
      { label: 'Manchester City next goal', bookmaker: 'William Hill', url: 'https://www.williamhill.com/', offset: 0.2 },
      { label: 'No goal in next 10 minutes', bookmaker: 'Sky Bet', url: 'https://m.skybet.com/', offset: 0.31 },
    ],
  },
  {
    key: 'nextCard',
    icon: '🟨',
    name: 'Next Card',
    why: 'Ref profile and duel intensity are climbing as transitions become more direct.',
    baseProbability: 0.4,
    volatility: 0.012,
    min: 1.5,
    max: 5.6,
    lines: [
      { label: 'Next card: Liverpool', bookmaker: 'Betfair', url: 'https://www.betfair.com/', offset: 0.16 },
      { label: 'Next card: Manchester City', bookmaker: 'Paddy Power', url: 'https://www.paddypower.com/', offset: -0.19 },
      { label: 'No card in next 8 minutes', bookmaker: 'Ladbrokes', url: 'https://sports.ladbrokes.com/', offset: 0.27 },
    ],
  },
  {
    key: 'totalCorners',
    icon: '🚩',
    name: 'Total Corners',
    why: 'Wide overloads and blocked deliveries are lifting corner expectancy on both sides.',
    baseProbability: 0.5,
    volatility: 0.009,
    min: 1.45,
    max: 4.6,
    lines: [
      { label: 'Over 8.5 corners', bookmaker: 'Coral', url: 'https://sports.coral.co.uk/', offset: -0.08 },
      { label: 'Over 9.5 corners', bookmaker: 'Unibet', url: 'https://www.unibet.co.uk/', offset: 0.15 },
      { label: 'Under 10.5 corners', bookmaker: 'BetVictor', url: 'https://www.betvictor.com/', offset: 0.3 },
    ],
  },
  {
    key: 'konateToBeCarded',
    icon: '🛡️',
    name: 'I. Konaté to be carded',
    why: 'Haaland running in behind creates repeated recovery duels for Konaté.',
    baseProbability: 0.36,
    volatility: 0.016,
    min: 1.15,
    max: 8.4,
    lines: [
      { label: 'Konaté shown a card', bookmaker: 'Betfred', url: 'https://www.betfred.com/', offset: -0.11 },
      { label: 'Konaté no card', bookmaker: 'BoyleSports', url: 'https://www.boylesports.com/', offset: 0.24 },
      { label: 'Konaté card before 70:00', bookmaker: '888sport', url: 'https://www.888sport.com/', offset: 0.36 },
    ],
  },
  {
    key: 'salahShotOnTarget',
    icon: '🎯',
    name: 'Salah shot on target',
    why: 'Liverpool funnel attacks into Salah\'s right half-space channel.',
    baseProbability: 0.44,
    volatility: 0.014,
    min: 1.25,
    max: 7.2,
    lines: [
      { label: 'Salah 1+ shot on target', bookmaker: 'BetMGM', url: 'https://www.betmgm.co.uk/', offset: -0.13 },
      { label: 'Salah 2+ shots on target', bookmaker: 'Betway', url: 'https://betway.com/', offset: 0.34 },
      { label: 'Salah no shot on target', bookmaker: 'LiveScore Bet', url: 'https://www.livescorebet.com/uk/', offset: 0.42 },
    ],
  },
  {
    key: 'deBruyneAssist',
    icon: '🪄',
    name: 'De Bruyne to assist',
    why: 'City create through De Bruyne between lines with runners attacking the box.',
    baseProbability: 0.33,
    volatility: 0.013,
    min: 1.4,
    max: 9.1,
    lines: [
      { label: 'De Bruyne anytime assist', bookmaker: 'Bet365', url: 'https://www.bet365.com/', offset: -0.07 },
      { label: 'De Bruyne assist in next 15 mins', bookmaker: 'William Hill', url: 'https://www.williamhill.com/', offset: 0.36 },
      { label: 'No De Bruyne assist', bookmaker: 'Sky Bet', url: 'https://m.skybet.com/', offset: 0.48 },
    ],
  },
];

export const getMatchClock = (tick: number) => {
  const totalSeconds = tick * TICK_SECONDS;
  const minute = Math.floor(totalSeconds / 60);
  const second = totalSeconds % 60;
  return `${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;
};

const marginOdds = (probability: number) => 1 / clamp(probability * 0.93, 0.16, 0.9);

export const getVisiblePitchEvents = (tick: number) =>
  events.filter((event) => {
    if (event.tick > tick) return false;
    if (persistentEventTypes.includes(event.type)) return true;
    const ttl = event.transientTicks ?? 8;
    return tick - event.tick <= ttl;
  });

export const getEventOpacity = (event: MatchEvent, tick: number) => {
  if (persistentEventTypes.includes(event.type)) return 1;
  const ttl = event.transientTicks ?? 8;
  const age = tick - event.tick;
  const remaining = clamp(1 - age / ttl, 0, 1);
  return clamp(0.2 + remaining * 0.8, 0.2, 1);
};

export const buildSnapshots = (tick: number, seed = 22): MarketSnapshot[] => {
  const passedEvents = events.filter((e) => e.tick <= tick);

  return markets.map((market, index) => {
    const eventImpact = passedEvents.reduce((sum, event) => sum + (event.impacts[market.key] ?? 0), 0);
    const momentum = Math.sin((tick + index * 2.4) / 5.2) * 0.021;
    const noise = seededNoise(seed + index * 3, tick) * market.volatility;
    const probability = clamp(market.baseProbability + eventImpact + momentum + noise, 0.14, 0.86);

    const previousEvents = passedEvents.filter((e) => e.tick < tick);
    const previousImpact = previousEvents.reduce((sum, event) => sum + (event.impacts[market.key] ?? 0), 0);
    const previousProbability = clamp(
      market.baseProbability +
        previousImpact +
        Math.sin((Math.max(tick - 1, 0) + index * 2.4) / 5.2) * 0.021 +
        seededNoise(seed + index * 3, Math.max(tick - 1, 0)) * market.volatility,
      0.14,
      0.86,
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
      confidence: clamp(0.58 + Math.abs(eventImpact) * 1.35 + Math.max(0, 0.03 - Math.abs(delta)) * 3, 0.55, 0.95),
    };
  });
};

export const getHotBets = (tick: number) => {
  const snapshots = buildSnapshots(tick);
  const lastEvent = [...events].reverse().find((event) => event.tick <= tick);

  return snapshots
    .map((snapshot) => {
      const momentumSignal = 1 - Math.min(Math.abs(snapshot.delta) / 0.2, 1);
      const priceDislocation = 1 - Math.min(Math.abs(snapshot.odds - 2.25) / 3, 1);
      const eventRelevance = lastEvent?.impacts[snapshot.key] ? Math.min(Math.abs(lastEvent.impacts[snapshot.key] ?? 0) * 7, 1) : 0.35;
      const noveltyDecay = Math.max(0.1, 1 - tick / TOTAL_TICKS);
      const score = momentumSignal * 0.35 + priceDislocation * 0.3 + eventRelevance * 0.2 + noveltyDecay * 0.15;

      return {
        id: snapshot.key,
        market: snapshot.name,
        icon: snapshot.icon,
        odds: snapshot.odds,
        score,
        reason: lastEvent
          ? `${lastEvent.text} ${snapshot.name} has repriced off that phase.`
          : `${snapshot.name} remains active with stable value at current line.`,
        confidenceLabel: score > 0.74 ? 'High confidence' : score > 0.59 ? 'Watchlist' : 'Speculative',
        url: snapshot.lines[0]?.url,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
};

const getAllPlayers = () => [...teams.home.lineup, ...teams.away.lineup];

export const buildPlayerLiveStats = (tick: number): PlayerLiveStats[] => {
  const passedEvents = events.filter((event) => event.tick <= tick);
  const playerMap = new Map<string, PlayerLiveStats>();

  getAllPlayers().forEach((player) => {
    const team = teams.home.lineup.some((p) => p.id === player.id) ? 'home' : 'away';
    playerMap.set(player.id, {
      playerId: player.id,
      name: player.name,
      team,
      position: player.position,
      shots: 0,
      shotsOnTarget: 0,
      passesCompleted: 0,
      tacklesWon: 0,
      foulsCommitted: 0,
      yellowCards: 0,
      redCards: 0,
      xg: 0,
    });
  });

  for (const event of passedEvents) {
    for (const update of event.playerUpdates ?? []) {
      const current = playerMap.get(update.playerId);
      if (!current) continue;
      current.shots += update.shots ?? 0;
      current.shotsOnTarget += update.shotsOnTarget ?? 0;
      current.passesCompleted += update.passesCompleted ?? 0;
      current.tacklesWon += update.tacklesWon ?? 0;
      current.foulsCommitted += update.foulsCommitted ?? 0;
      current.yellowCards += update.yellowCards ?? 0;
      current.redCards += update.redCards ?? 0;
      current.xg = Number((current.xg + (update.xg ?? 0)).toFixed(2));
    }
  }

  return [...playerMap.values()];
};

export const buildTeamStats = (tick: number): Record<TeamSide, TeamMatchStats> => {
  const passedEvents = events.filter((event) => event.tick <= tick);
  const base = {
    home: { possession: 50, attacks: 5, corners: 0, shotsOnTarget: 0, fouls: 4, yellowCards: 0, redCards: 0 },
    away: { possession: 50, attacks: 5, corners: 0, shotsOnTarget: 0, fouls: 4, yellowCards: 0, redCards: 0 },
  } satisfies Record<TeamSide, TeamMatchStats>;

  for (const event of passedEvents) {
    const impact = event.teamStatsImpact;
    if (impact) {
      base.home.possession += impact.possessionHome ?? 0;
      base.away.possession += impact.possessionAway ?? 0;
      base.home.attacks += impact.attacksHome ?? 0;
      base.away.attacks += impact.attacksAway ?? 0;
      base.home.corners += impact.cornersHome ?? 0;
      base.away.corners += impact.cornersAway ?? 0;
      base.home.shotsOnTarget += impact.shotsOnTargetHome ?? 0;
      base.away.shotsOnTarget += impact.shotsOnTargetAway ?? 0;
      base.home.fouls += impact.foulsHome ?? 0;
      base.away.fouls += impact.foulsAway ?? 0;
    }

    for (const update of event.playerUpdates ?? []) {
      const isHome = teams.home.lineup.some((p) => p.id === update.playerId);
      const team = isHome ? base.home : base.away;
      team.fouls += update.foulsCommitted ?? 0;
      team.yellowCards += update.yellowCards ?? 0;
      team.redCards += update.redCards ?? 0;
    }
  }

  const totalPossession = Math.max(1, base.home.possession + base.away.possession);
  base.home.possession = Math.round((base.home.possession / totalPossession) * 100);
  base.away.possession = 100 - base.home.possession;

  base.home.attacks = clamp(base.home.attacks, 5, 40);
  base.away.attacks = clamp(base.away.attacks, 5, 40);

  return base;
};

export const buildSignals = (tick: number) => {
  const teamStats = buildTeamStats(tick);
  const pressure = clamp(51 + tick * 1.1 + Math.sin(tick / 2.1) * 6, 42, 88);
  const xgProxy = clamp(0.35 + tick * 0.055 + Math.sin(tick / 2.4) * 0.09, 0.2, 3.1);
  const setPiece = clamp(1 + (teamStats.home.corners + teamStats.away.corners) * 0.8, 1, 14);
  const cardRisk = clamp(30 + (teamStats.home.fouls + teamStats.away.fouls) * 2.2, 20, 93);

  return [
    { label: 'Pressure index', value: `${pressure.toFixed(0)} / 100`, hint: 'Final-third entries plus speed of possession chains.' },
    { label: 'Possession trend', value: `${teamStats.home.possession}% ${teams.home.shortName}`, hint: 'Weighted rolling possession by phase.' },
    { label: 'xG proxy', value: xgProxy.toFixed(2), hint: 'Shot quality proxy recalculated every tick.' },
    { label: 'Set-piece frequency', value: `${setPiece.toFixed(1)} per 20 mins`, hint: 'Corners and attacking free-kicks combined.' },
    { label: 'Card risk model', value: `${cardRisk.toFixed(0)}%`, hint: 'Referee profile and duel intensity model.' },
  ];
};
