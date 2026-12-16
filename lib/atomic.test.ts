import { describe, expect, it } from "vitest";
import { ok, runAll, type Step } from "./atomic";

function steps(failAt: number | null, log: string[]): Step[] {
  return [0, 1, 2].map((i) => ({
    run: async () => {
      if (i === failAt) throw new Error(`step ${i} failed`);
      log.push(`do ${i}`);
    },
    undo: async () => {
      log.push(`undo ${i}`);
    },
  }));
}

describe("runAll", () => {
  it("runs every step in order when nothing fails", async () => {
    const log: string[] = [];
    await runAll(steps(null, log));
    expect(log).toEqual(["do 0", "do 1", "do 2"]);
  });

  it("undoes the finished steps, newest first, and throws the original error", async () => {
    const log: string[] = [];
    await expect(runAll(steps(2, log))).rejects.toThrow("step 2 failed");
    expect(log).toEqual(["do 0", "do 1", "undo 1", "undo 0"]);
  });

  it("does not undo anything when the first step fails", async () => {
    const log: string[] = [];
    await expect(runAll(steps(0, log))).rejects.toThrow("step 0 failed");
    expect(log).toEqual([]);
  });

  it("keeps undoing and reports the original error when an undo fails", async () => {
    const log: string[] = [];
    const s: Step[] = [
      { run: async () => log.push("do 0"), undo: async () => log.push("undo 0") },
      {
        run: async () => log.push("do 1"),
        undo: async () => {
          throw new Error("undo broke");
        },
      },
      {
        run: async () => {
          throw new Error("original");
        },
      },
    ];
    await expect(runAll(s)).rejects.toThrow("original");
    expect(log).toEqual(["do 0", "do 1", "undo 0"]);
  });

  it("a step without an undo is simply skipped when rolling back", async () => {
    const log: string[] = [];
    await expect(
      runAll([
        { run: async () => log.push("do 0") },
        {
          run: async () => {
            throw new Error("boom");
          },
        },
      ]),
    ).rejects.toThrow("boom");
    expect(log).toEqual(["do 0"]);
  });
});

describe("ok", () => {
  it("throws the error of a failed result and passes a good one", async () => {
    await expect(ok(Promise.resolve({ error: null }))).resolves.toBeUndefined();
    await expect(ok(Promise.resolve({ error: new Error("bad") }))).rejects.toThrow("bad");
  });
});
