/** `ended` resolves to what went wrong, or null when the write landed. */
export type PendingWrite = { label: string; ended: Promise<string | null> }

const pending = new Set<PendingWrite>()

/** `gh` says why on stderr; execa's own message opens with the whole command. */
export const reasonOf = (e: unknown): string => {
  const { stderr, message } = (e ?? {}) as { stderr?: string; message?: string }
  return (stderr?.trim() || message || String(e)).trim().split("\n")[0]
}

/**
 * Register a write for as long as it runs and hand the promise back unchanged.
 *
 * Pass the WHOLE write, lookups included. Seen from outside, a write that first
 * asks for an id is only a read until it has the answer, so a quit in that gap
 * would drop it without a word.
 */
export const trackWrite = <T>(label: string, run: Promise<T>): Promise<T> => {
  const write: PendingWrite = {
    label,
    ended: run.then(
      () => null,
      (e: unknown) => reasonOf(e) || "no reason reported",
    ),
  }
  pending.add(write)
  void write.ended.then(() => pending.delete(write))
  return run
}

/**
 * The writes in flight that a host cannot recognise by watching child
 * processes: every write of `CommentsPanel` and `HealthPanel`, and the inbox's
 * Unsubscribe. The inbox's other verbs start their command at once and are not
 * listed here.
 */
export const pendingWrites = (): PendingWrite[] => [...pending]
