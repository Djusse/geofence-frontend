/**
 * Polling service — Task 10.1
 *
 * HTTP polling with configurable intervals per priority level.
 * Supports exponential backoff on error, pause/resume, and subscriber pattern.
 *
 * Priority intervals (ms):
 *  - critical  : 5 000  (5 s)
 *  - standard  : 15 000 (15 s)
 *  - low       : 60 000 (1 min)
 *
 * Requirements: 5.7, 14.3, 19.4, 19.6
 */

export type PollingPriority = "critical" | "standard" | "low";

const INTERVALS: Record<PollingPriority, number> = {
  critical: 5_000,
  standard: 15_000,
  low: 60_000,
};

const MAX_BACKOFF_MULTIPLIER = 8;
const BACKOFF_FACTOR = 2;

export interface PollingSubscription {
  id: string;
  stop(): void;
}

type PollingCallback<T> = (data: T) => void;
type PollingFetcher<T> = () => Promise<T>;

interface PollingTask<T> {
  id: string;
  fetcher: PollingFetcher<T>;
  callback: PollingCallback<T>;
  priority: PollingPriority;
  interval: number;
  backoffMultiplier: number;
  paused: boolean;
  timer: ReturnType<typeof setTimeout> | null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const tasks = new Map<string, PollingTask<any>>();

function scheduleNext<T>(task: PollingTask<T>) {
  if (task.paused) return;
  const delay = task.interval * task.backoffMultiplier;
  task.timer = setTimeout(() => execute(task), delay);
}

async function execute<T>(task: PollingTask<T>) {
  if (task.paused) return;
  try {
    const data = await task.fetcher();
    task.backoffMultiplier = 1; // reset on success
    task.callback(data);
  } catch {
    // Increase backoff, capped at MAX_BACKOFF_MULTIPLIER
    task.backoffMultiplier = Math.min(
      task.backoffMultiplier * BACKOFF_FACTOR,
      MAX_BACKOFF_MULTIPLIER
    );
  } finally {
    scheduleNext(task);
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Start polling a resource at the given priority.
 * Returns a subscription object with a `stop()` method.
 */
export function startPolling<T>(
  id: string,
  fetcher: PollingFetcher<T>,
  callback: PollingCallback<T>,
  priority: PollingPriority = "standard"
): PollingSubscription {
  // If already polling this id, stop first
  stopPolling(id);

  const task: PollingTask<T> = {
    id,
    fetcher,
    callback,
    priority,
    interval: INTERVALS[priority],
    backoffMultiplier: 1,
    paused: false,
    timer: null,
  };

  tasks.set(id, task);

  // Fire immediately, then schedule
  execute(task);

  return {
    id,
    stop: () => stopPolling(id),
  };
}

export function stopPolling(id: string) {
  const task = tasks.get(id);
  if (!task) return;
  task.paused = true;
  if (task.timer) clearTimeout(task.timer);
  tasks.delete(id);
}

export function pausePolling(id: string) {
  const task = tasks.get(id);
  if (task) task.paused = true;
}

export function resumePolling(id: string) {
  const task = tasks.get(id);
  if (task && task.paused) {
    task.paused = false;
    scheduleNext(task);
  }
}

export function stopAllPolling() {
  tasks.forEach((_, id) => stopPolling(id));
}

export function pauseAllPolling() {
  tasks.forEach((task) => {
    task.paused = true;
    if (task.timer) clearTimeout(task.timer);
  });
}

export function resumeAllPolling() {
  tasks.forEach((task) => {
    if (!task.paused) return;
    task.paused = false;
    scheduleNext(task);
  });
}

/** Pause polling when tab is hidden — saves battery and network */
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pauseAllPolling();
    } else {
      resumeAllPolling();
    }
  });
}
