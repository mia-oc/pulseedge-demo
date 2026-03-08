"use client";

import { useEffect, useMemo, useState } from "react";
import {
  TOTAL_TICKS,
  buildPlayerLiveStats,
  buildSignals,
  buildSnapshots,
  buildTeamStats,
  events,
  getEventOpacity,
  getHotBets,
  getMatchClock,
  getVisiblePitchEvents,
  teams,
  type MarketSnapshot,
  type MatchEvent,
} from "@/lib/simulation";

type DemoState = "idle" | "initialising" | "live" | "ended";

export default function Home() {
  const [demoState, setDemoState] = useState<DemoState>("idle");
  const [tick, setTick] = useState(0);
  const [drawer, setDrawer] = useState<MarketSnapshot | null>(null);
  const [swipeStart, setSwipeStart] = useState<number | null>(null);
  const [focusedEventId, setFocusedEventId] = useState<string | null>(null);

  const snapshots = useMemo(() => buildSnapshots(tick), [tick]);
  const activeEvents = useMemo(() => getVisiblePitchEvents(tick), [tick]);
  const liveEvents = useMemo(() => events.filter((event) => event.tick <= tick).slice(-8).reverse(), [tick]);
  const hotBets = useMemo(() => getHotBets(tick), [tick]);
  const signals = useMemo(() => buildSignals(tick), [tick]);
  const playerStats = useMemo(() => buildPlayerLiveStats(tick), [tick]);
  const teamStats = useMemo(() => buildTeamStats(tick), [tick]);

  useEffect(() => {
    if (demoState !== "live") return;
    const interval = setInterval(() => {
      setTick((current) => {
        if (current >= TOTAL_TICKS) {
          setDemoState("ended");
          return current;
        }
        return current + 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [demoState]);

  const startDemo = () => {
    setDrawer(null);
    setFocusedEventId(null);
    setTick(0);
    setDemoState("initialising");
    setTimeout(() => setDemoState("live"), 1000);
  };

  const reducedMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const highlightedEvent = focusedEventId ? events.find((event) => event.id === focusedEventId) : null;

  return (
    <main className="mx-auto min-h-screen max-w-md bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-emerald-300">PulseEdge</p>
            <h1 className="text-lg font-semibold">Live microbet demo</h1>
            <p className="text-xs text-slate-400">{teams.home.name} v {teams.away.name}</p>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-2 py-1 text-xs font-medium text-emerald-300">
              <span className={`h-2 w-2 rounded-full bg-emerald-400 ${reducedMotion ? "" : "animate-pulse"}`} />
              {demoState === "live" ? "Live" : demoState === "ended" ? "Full time" : "Ready"}
            </span>
            <p className="mt-1 font-mono text-sm text-slate-300">{getMatchClock(tick)}</p>
          </div>
        </div>
      </header>

      <section className="space-y-4 px-4 py-4">
        {demoState === "idle" && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-xs text-slate-400">Premier League simulation</p>
            <h2 className="mt-1 text-xl font-semibold">Read the game. Catch the moment.</h2>
            <p className="mt-2 text-sm text-slate-300">Deterministic timeline with realistic team data, richer markets and player-led pricing shifts.</p>
            <button onClick={startDemo} className="mt-4 w-full rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950">
              Start Demo
            </button>
          </div>
        )}

        {demoState === "initialising" && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-center text-slate-300">Live mode initialising...</div>
        )}

        {(demoState === "live" || demoState === "ended") && (
          <>
            <Arena
              tick={tick}
              activeEvents={activeEvents}
              focusedEventId={focusedEventId}
              setFocusedEventId={setFocusedEventId}
            />

            {highlightedEvent && <EventDetail event={highlightedEvent} />}

            <section className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900 p-3">
              <h3 className="text-sm font-semibold">Live markets</h3>
              <div className="grid grid-cols-2 gap-2">
                {snapshots.map((market) => (
                  <button
                    key={market.key}
                    onClick={() => setDrawer(market)}
                    className="rounded-xl border border-slate-800 bg-slate-800/70 p-2 text-left"
                    aria-label={`${market.name} odds ${market.odds}`}
                  >
                    <p className="text-sm">{market.icon}</p>
                    <p className="truncate text-[11px] text-slate-400">{market.name}</p>
                    <p className="font-mono text-base font-semibold">{market.odds.toFixed(2)}</p>
                    <p className={`text-[11px] ${market.trend === "up" ? "text-rose-300" : market.trend === "down" ? "text-emerald-300" : "text-slate-400"}`}>
                      {market.delta === 0 ? "No change" : `${market.delta > 0 ? "▲" : "▼"} ${Math.abs(market.delta).toFixed(2)}`}
                    </p>
                  </button>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-3">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-semibold">Live event feed</h3>
                <span className="text-xs text-slate-400">{events.filter((e) => e.tick <= tick).length} events</span>
              </div>
              <div className="space-y-2">
                {liveEvents.map((event) => (
                  <button
                    key={event.id}
                    className={`w-full rounded-lg p-2 text-left text-xs ${focusedEventId === event.id ? "bg-emerald-500/15" : "bg-slate-800/70"}`}
                    onMouseEnter={() => setFocusedEventId(event.id)}
                    onMouseLeave={() => setFocusedEventId(null)}
                    onTouchStart={() => setFocusedEventId(event.id)}
                    onTouchEnd={() => setTimeout(() => setFocusedEventId(null), 1500)}
                    onClick={() => setFocusedEventId(event.id)}
                  >
                    <p className="font-mono text-slate-400">{String(event.minute).padStart(2, "0")}:{String(event.second).padStart(2, "0")}</p>
                    <p>{event.text}</p>
                  </button>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-3">
              <h3 className="mb-2 text-sm font-semibold">Hot bets</h3>
              <div className="space-y-2">
                {hotBets.map((bet) => (
                  <div key={bet.id} className="rounded-lg bg-slate-800/70 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold">{bet.icon} {bet.market}</p>
                      <span className="rounded-full bg-sky-500/20 px-2 py-1 text-[11px] text-sky-200">{bet.confidenceLabel}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300">{bet.reason}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <p className="font-mono text-lg">{bet.odds.toFixed(2)}</p>
                      <a href={bet.url} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950">
                        Open bookmaker ↗
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-3">
              <h3 className="mb-2 text-sm font-semibold">Team match stats</h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <TeamStatCard label="Possession" home={`${teamStats.home.possession}%`} away={`${teamStats.away.possession}%`} />
                <TeamStatCard label="Attacks" home={String(teamStats.home.attacks)} away={String(teamStats.away.attacks)} />
                <TeamStatCard label="Corners" home={String(teamStats.home.corners)} away={String(teamStats.away.corners)} />
                <TeamStatCard label="Shots on target" home={String(teamStats.home.shotsOnTarget)} away={String(teamStats.away.shotsOnTarget)} />
                <TeamStatCard label="Fouls" home={String(teamStats.home.fouls)} away={String(teamStats.away.fouls)} />
                <TeamStatCard label="Cards" home={`${teamStats.home.yellowCards}Y/${teamStats.home.redCards}R`} away={`${teamStats.away.yellowCards}Y/${teamStats.away.redCards}R`} />
              </div>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-3">
              <h3 className="mb-2 text-sm font-semibold">Line-ups and live player data</h3>
              <LineupCard side="home" tick={tick} playerStats={playerStats} />
              <LineupCard side="away" tick={tick} playerStats={playerStats} />
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-3">
              <h3 className="mb-2 text-sm font-semibold">Stats and microbet signals</h3>
              <div className="grid grid-cols-1 gap-2">
                {signals.map((signal) => (
                  <div key={signal.label} className="rounded-lg bg-slate-800/70 p-3">
                    <p className="text-xs text-slate-400">{signal.label}</p>
                    <p className="mt-1 text-lg font-semibold">{signal.value}</p>
                    <p className="text-xs text-slate-400">{signal.hint}</p>
                  </div>
                ))}
              </div>
            </section>

            {demoState === "ended" && (
              <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm">
                <p className="font-semibold text-emerald-200">Demo complete.</p>
                <p className="text-emerald-100/90">Real-team market repricing held stable with persistent red card and goal context.</p>
                <button onClick={startDemo} className="mt-3 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950">
                  Restart demo
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {drawer && (
        <div className="fixed inset-0 z-40 bg-slate-950/70" onClick={() => setDrawer(null)}>
          <div
            className="absolute bottom-0 left-0 right-0 mx-auto max-w-md rounded-t-3xl border border-slate-700 bg-slate-900 p-4"
            style={{ minHeight: "62vh" }}
            onClick={(event) => event.stopPropagation()}
            onTouchStart={(event) => setSwipeStart(event.touches[0].clientY)}
            onTouchEnd={(event) => {
              if (swipeStart && event.changedTouches[0].clientY - swipeStart > 70) setDrawer(null);
              setSwipeStart(null);
            }}
          >
            <div className="mx-auto mb-3 h-1.5 w-14 rounded-full bg-slate-700" />
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Expanded market</p>
                <h3 className="text-lg font-semibold">{drawer.icon} {drawer.name}</h3>
              </div>
              <button className="rounded-full bg-slate-800 px-3 py-1 text-sm" onClick={() => setDrawer(null)}>
                Close
              </button>
            </div>
            <p className="mb-3 text-sm text-slate-300">{drawer.why}</p>
            <div className="space-y-2">
              {drawer.lines.map((line) => {
                const price = Math.max(1.2, drawer.odds + line.offset);
                const trend = line.offset > 0 ? "▲" : "▼";
                return (
                  <div key={line.label} className="rounded-xl border border-slate-700 bg-slate-800/70 p-3">
                    <p className="text-sm font-medium">{line.label}</p>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-mono text-lg">{price.toFixed(2)}</p>
                        <p className={`text-xs ${line.offset > 0 ? "text-rose-300" : "text-emerald-300"}`}>{trend} {Math.abs(line.offset).toFixed(2)} today</p>
                      </div>
                      <a
                        href={line.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-sky-500 px-3 py-2 text-xs font-semibold text-slate-950"
                        aria-label={`Open ${line.bookmaker} in new tab`}
                      >
                        {line.bookmaker} ↗
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function EventDetail({ event }: { event: MatchEvent }) {
  return (
    <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs">
      <p className="font-mono text-emerald-200">{String(event.minute).padStart(2, "0")}:{String(event.second).padStart(2, "0")} • Detail</p>
      <p className="mt-1 text-emerald-50">{event.detail}</p>
    </section>
  );
}

function TeamStatCard({ label, home, away }: { label: string; home: string; away: string }) {
  return (
    <div className="rounded-lg bg-slate-800/70 p-2">
      <p className="text-slate-400">{label}</p>
      <p className="mt-1 flex items-center justify-between font-mono text-sm">
        <span>{teams.home.shortName} {home}</span>
        <span>{teams.away.shortName} {away}</span>
      </p>
    </div>
  );
}

function LineupCard({ side, playerStats }: { side: "home" | "away"; tick: number; playerStats: ReturnType<typeof buildPlayerLiveStats> }) {
  const team = teams[side];
  const shortList = playerStats
    .filter((player) => player.team === side)
    .sort((a, b) => b.shotsOnTarget - a.shotsOnTarget || b.passesCompleted - a.passesCompleted)
    .slice(0, 6);

  return (
    <div className="mb-3 rounded-lg bg-slate-800/70 p-3 last:mb-0">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-semibold">{team.name}</p>
        <p className="text-xs text-slate-400">{team.lineup.length} starters</p>
      </div>
      <p className="text-xs text-slate-400">{team.lineup.map((player) => `${player.number} ${player.name.split(" ").slice(-1)[0]}`).join(" • ")}</p>
      <div className="mt-2 space-y-1 text-xs">
        {shortList.map((player) => (
          <p key={player.playerId} className="flex items-center justify-between rounded bg-slate-900/60 px-2 py-1">
            <span>{player.name}</span>
            <span className="font-mono text-slate-300">SOT {player.shotsOnTarget} • P {player.passesCompleted} • YC {player.yellowCards}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

function Arena({
  tick,
  activeEvents,
  focusedEventId,
  setFocusedEventId,
}: {
  tick: number;
  activeEvents: MatchEvent[];
  focusedEventId: string | null;
  setFocusedEventId: (id: string | null) => void;
}) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-3">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Top-down live arena</h2>
        <p className="text-xs text-slate-400">Liverpool attacking left to right</p>
      </div>
      <div className="relative overflow-hidden rounded-xl border border-emerald-900 bg-emerald-950/70 p-2">
        <svg viewBox="0 0 100 62" className="h-44 w-full">
          <rect x="1" y="1" width="98" height="60" rx="2" fill="none" stroke="#2a4b3f" strokeWidth="1" />
          <line x1="50" y1="1" x2="50" y2="61" stroke="#2a4b3f" strokeWidth="1" />
          <circle cx="50" cy="31" r="8" fill="none" stroke="#2a4b3f" strokeWidth="1" />
          <rect x="1" y="20" width="10" height="22" fill="none" stroke="#2a4b3f" strokeWidth="1" />
          <rect x="89" y="20" width="10" height="22" fill="none" stroke="#2a4b3f" strokeWidth="1" />
          {activeEvents.map((event) => (
            <g
              key={event.id}
              style={{ opacity: getEventOpacity(event, tick), transition: "opacity 260ms linear" }}
              onMouseEnter={() => setFocusedEventId(event.id)}
              onMouseLeave={() => setFocusedEventId(null)}
              onTouchStart={() => setFocusedEventId(event.id)}
              onTouchEnd={() => setTimeout(() => setFocusedEventId(null), 1200)}
            >
              <circle cx={event.x} cy={event.y} r={focusedEventId === event.id ? 3.2 : 2.5} fill={event.team === "home" ? "#34d399" : event.team === "away" ? "#60a5fa" : "#fbbf24"} />
              <text x={event.x + 2.8} y={event.y - 2.3} fill="#dbeafe" fontSize="2.7">
                {event.type}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
}
