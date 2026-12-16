/**
 * Several writes that belong together. They run one after the other; if one fails, the ones that already worked are
 * undone (newest first, best effort) and the first error is thrown, so a failure never leaves half of a change behind.
 */
export type Step = { run: () => Promise<unknown>; undo?: () => Promise<unknown> };

export async function runAll(steps: Step[]): Promise<void> {
  const done: Step[] = [];
  for (const step of steps) {
    try {
      await step.run();
      done.push(step);
    } catch (e) {
      for (const d of done.reverse()) {
        try {
          await d.undo?.();
        } catch {
          // Best effort: the original error is the one worth reporting.
        }
      }
      throw e;
    }
  }
}

/** Turns a Supabase result ({ error }) into a thrown error, so it can be a step. */
export async function ok(result: PromiseLike<{ error: unknown }>): Promise<void> {
  const { error } = await result;
  if (error) throw error;
}
