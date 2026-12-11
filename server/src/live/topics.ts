// Topic manager: the core of the live updates.
//
// A "topic" is one piece of upstream data that clients can subscribe to,
// e.g. "scoreboard:20261208" or "boxscore:401704954". However many clients
// subscribe, each topic is polled upstream by ONE timer, and every new result
// is pushed to all subscribers. Topics with no subscribers stop polling.
//
// Polling speed adapts to the games: fast while a game is live, slower when
// tip-off is near, and rarely when nothing is happening.

import { Injectable } from "@nestjs/common";
import { fetchBoxScore, fetchScoreboard } from "./rapidapi.js";
import { slimScoreboard } from "./slim.js";

const envMs = (name: string, fallback: number) => {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

const LIVE_POLL_MS = envMs("LIVE_POLL_MS", 15_000); // a game is in progress
const SOON_POLL_MS = envMs("SOON_POLL_MS", 60_000); // tip-off within 30 min / unknown
const IDLE_POLL_MS = envMs("IDLE_POLL_MS", 10 * 60_000); // nothing live
const ERROR_RETRY_MS = 30_000;
const EVICT_AFTER_MS = 5 * 60_000; // keep cache this long after last unsubscribe
const SOON_WINDOW_MS = 30 * 60_000;

const LIVE_STATUSES = new Set([
  "STATUS_IN_PROGRESS",
  "STATUS_HALFTIME",
  "STATUS_END_PERIOD",
]);

export type ServerMessage =
  | { type: "update"; topic: string; data: unknown; fetchedAt: number }
  | { type: "error"; topic: string; message: string };

export type Listener = (msg: ServerMessage) => void;

interface Topic {
  key: string;
  fetch: () => Promise<unknown>;
  listeners: Set<Listener>;
  data?: unknown;
  json?: string;
  fetchedAt?: number;
  /** Interval chosen after the last successful poll. */
  interval: number;
  timer?: NodeJS.Timeout;
  evictTimer?: NodeJS.Timeout;
  polling: boolean;
}

interface ScoreboardEvent {
  id?: string;
  date?: string;
  status?: { type?: { name?: string } };
}

/** Validates a topic name and returns the function that fetches it, or null. */
function resolveFetcher(key: string): (() => Promise<unknown>) | null {
  const [kind, arg, ...rest] = key.split(":");
  if (rest.length || !arg) return null;

  if (kind === "scoreboard" && /^\d{8}$/.test(arg)) {
    return () => fetchScoreboard(arg).then(slimScoreboard);
  }
  if (kind === "boxscore" && /^\d{1,15}$/.test(arg)) {
    return () => fetchBoxScore(arg);
  }
  return null;
}

@Injectable()
export class TopicManager {
  private topics = new Map<string, Topic>();

  isValidTopic(key: string) {
    return resolveFetcher(key) !== null;
  }

  /** Subscribe a listener; returns an unsubscribe function. */
  subscribe(key: string, listener: Listener): () => void {
    const fetcher = resolveFetcher(key);
    if (!fetcher) throw new Error(`Invalid topic: ${key}`);

    let topic = this.topics.get(key);
    if (!topic) {
      topic = { key, fetch: fetcher, listeners: new Set(), interval: SOON_POLL_MS, polling: false };
      this.topics.set(key, topic);
    }

    clearTimeout(topic.evictTimer);
    topic.evictTimer = undefined;
    topic.listeners.add(listener);

    // Hand the new subscriber the cached snapshot right away.
    if (topic.data !== undefined && topic.fetchedAt !== undefined) {
      listener({ type: "update", topic: key, data: topic.data, fetchedAt: topic.fetchedAt });
    }

    // First subscriber (re)starts the poll loop.
    if (!topic.timer && !topic.polling) {
      const age = topic.fetchedAt ? Date.now() - topic.fetchedAt : Infinity;
      this.schedule(topic, Math.max(0, topic.interval - age));
    }

    const t = topic;
    return () => this.unsubscribe(t, listener);
  }

  stats() {
    return {
      topics: [...this.topics.values()].map((t) => ({
        topic: t.key,
        subscribers: t.listeners.size,
        pollEveryMs: t.interval,
        lastFetchedAt: t.fetchedAt ? new Date(t.fetchedAt).toISOString() : null,
      })),
    };
  }

  private unsubscribe(topic: Topic, listener: Listener) {
    topic.listeners.delete(listener);
    if (topic.listeners.size > 0) return;

    // Nobody is watching: stop polling, keep the cache briefly for quick returns.
    clearTimeout(topic.timer);
    topic.timer = undefined;
    topic.evictTimer = setTimeout(() => this.topics.delete(topic.key), EVICT_AFTER_MS);
  }

  private schedule(topic: Topic, delay: number) {
    clearTimeout(topic.timer);
    topic.timer = setTimeout(() => void this.poll(topic), delay);
  }

  private async poll(topic: Topic) {
    topic.timer = undefined;
    if (topic.listeners.size === 0) return;
    topic.polling = true;

    let next: number;
    try {
      const data = await topic.fetch();
      const json = JSON.stringify(data);
      topic.fetchedAt = Date.now();

      // Only push when something actually changed.
      if (json !== topic.json) {
        topic.data = data;
        topic.json = json;
        this.broadcast(topic, { type: "update", topic: topic.key, data, fetchedAt: topic.fetchedAt });
      }
      topic.interval = this.intervalFor(topic);
      next = topic.interval;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[poll] ${topic.key}: ${message}`);
      // Clients keep their last good data; only tell them if they have none.
      if (topic.data === undefined) {
        this.broadcast(topic, { type: "error", topic: topic.key, message: "Upstream request failed" });
      }
      next = ERROR_RETRY_MS;
    } finally {
      topic.polling = false;
    }

    if (topic.listeners.size > 0) this.schedule(topic, next);
  }

  private broadcast(topic: Topic, msg: ServerMessage) {
    for (const listener of topic.listeners) listener(msg);
  }

  private intervalFor(topic: Topic): number {
    if (topic.key.startsWith("scoreboard:")) {
      const events = (topic.data as { events?: ScoreboardEvent[] })?.events ?? [];
      return intervalForEvents(events);
    }

    // Box scores carry no status, so look the game up in any cached scoreboard.
    const gameId = topic.key.slice("boxscore:".length);
    for (const t of this.topics.values()) {
      if (!t.key.startsWith("scoreboard:")) continue;
      const events = (t.data as { events?: ScoreboardEvent[] })?.events ?? [];
      const game = events.find((e) => e.id === gameId);
      if (game) return intervalForEvents([game]);
    }
    return SOON_POLL_MS; // unknown status: poll moderately
  }
}

function intervalForEvents(events: ScoreboardEvent[]): number {
  const now = Date.now();
  let soon = false;

  for (const e of events) {
    const status = e.status?.type?.name ?? "";
    if (LIVE_STATUSES.has(status)) return LIVE_POLL_MS;
    if (status === "STATUS_SCHEDULED" && e.date) {
      // Includes games whose start time has passed but haven't tipped yet
      // (bounded, so a stale "scheduled" entry can't keep us polling forever).
      const untilTip = new Date(e.date).getTime() - now;
      if (untilTip < SOON_WINDOW_MS && untilTip > -3 * 60 * 60_000) soon = true;
    }
  }
  return soon ? SOON_POLL_MS : IDLE_POLL_MS;
}
