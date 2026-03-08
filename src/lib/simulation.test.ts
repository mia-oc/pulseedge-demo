import { describe, expect, it } from "vitest";
import { buildSnapshots, events, getHotBets } from "./simulation";

describe("simulation", () => {
  it("is deterministic for the same tick", () => {
    const first = buildSnapshots(19);
    const second = buildSnapshots(19);
    expect(first).toEqual(second);
  });

  it("produces at least twelve timeline events", () => {
    expect(events.length).toBeGreaterThanOrEqual(12);
  });

  it("returns ranked hot bets", () => {
    const hotBets = getHotBets(16);
    expect(hotBets).toHaveLength(3);
    expect(hotBets[0].score).toBeGreaterThanOrEqual(hotBets[1].score);
  });
});
