import { describe, expect, it } from "vitest";
import { buildSnapshots, events, getEventOpacity, getHotBets, getVisiblePitchEvents, markets } from "./simulation";

describe("simulation", () => {
  it("is deterministic for the same tick", () => {
    const first = buildSnapshots(19);
    const second = buildSnapshots(19);
    expect(first).toEqual(second);
  });

  it("contains richer market coverage with player props", () => {
    expect(markets.length).toBeGreaterThanOrEqual(6);
    expect(markets.some((market) => market.key === "konateToBeCarded")).toBe(true);
    expect(markets.some((market) => market.key === "salahShotOnTarget")).toBe(true);
  });

  it("returns ranked hot bets", () => {
    const hotBets = getHotBets(16);
    expect(hotBets).toHaveLength(4);
    expect(hotBets[0].score).toBeGreaterThanOrEqual(hotBets[1].score);
  });

  it("keeps only goals and red cards persistent on the pitch", () => {
    const transientEvent = events.find((event) => event.type === "corner");
    const goalEvent = events.find((event) => event.type === "goal");
    const redCardEvent = events.find((event) => event.type === "redCard");

    expect(transientEvent).toBeDefined();
    expect(goalEvent).toBeDefined();
    expect(redCardEvent).toBeDefined();

    const longAfterGoalTick = (goalEvent?.tick ?? 0) + 12;
    const visibleAtLateTick = getVisiblePitchEvents(longAfterGoalTick);

    expect(visibleAtLateTick.some((event) => event.id === goalEvent?.id)).toBe(true);
    expect(visibleAtLateTick.some((event) => event.id === transientEvent?.id)).toBe(false);

    const veryLateTick = (redCardEvent?.tick ?? 0) + 8;
    const withRedCard = getVisiblePitchEvents(veryLateTick);
    expect(withRedCard.some((event) => event.id === redCardEvent?.id)).toBe(true);
  });

  it("fades transient events over time", () => {
    const transientEvent = events.find((event) => event.type === "attack");
    expect(transientEvent).toBeDefined();

    if (!transientEvent) return;

    const immediateOpacity = getEventOpacity(transientEvent, transientEvent.tick);
    const lateOpacity = getEventOpacity(transientEvent, transientEvent.tick + (transientEvent.transientTicks ?? 8));

    expect(immediateOpacity).toBeGreaterThan(lateOpacity);
    expect(lateOpacity).toBeGreaterThanOrEqual(0.2);
  });
});
