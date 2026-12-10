import { Injectable, Logger, ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Env } from "../config/env.js";

export interface Rated {
  name: string;
  ovr: number;
}

const FRESH_MS = 60 * 60_000; // 2K ratings change weekly

/**
 * The 2K overalls, so the cap is checked against real ratings rather than what
 * a browser sends. Read from the site's own /api/ratings (cached at Vercel's
 * edge, so this costs the 2K API nothing) and kept for an hour.
 */
@Injectable()
export class RatingsService {
  private readonly logger = new Logger(RatingsService.name);
  private bySlug = new Map<string, Rated>();
  private loadedAt = 0;
  private loading?: Promise<void>;

  constructor(private readonly config: ConfigService<Env, true>) {}

  /** Each slug's name and overall; throws 503 when ratings can't be loaded at all. */
  async lookup(slugs: string[]): Promise<Map<string, Rated>> {
    if (Date.now() - this.loadedAt > FRESH_MS) {
      this.loading ??= this.load().finally(() => (this.loading = undefined));
      // With ratings in hand, a failed refresh keeps the old ones.
      await (this.bySlug.size ? this.loading.catch(() => {}) : this.loading);
    }
    return new Map(slugs.flatMap((s) => (this.bySlug.has(s) ? [[s, this.bySlug.get(s)!] as const] : [])));
  }

  private async load() {
    const url = this.config.get("RATINGS_URL", { infer: true });
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
      if (!res.ok) throw new Error(`${url} responded ${res.status}`);
      const list = (await res.json()) as { slug?: string; name?: string; overallAttribute?: number }[];
      const next = new Map<string, Rated>();
      for (const r of list) if (r.slug && r.name && typeof r.overallAttribute === "number") next.set(r.slug, { name: r.name, ovr: r.overallAttribute });
      if (next.size < 100) throw new Error(`${url}: only ${next.size} ratings`);
      this.bySlug = next;
      this.loadedAt = Date.now();
    } catch (err) {
      this.logger.warn(`Couldn't load 2K ratings: ${err instanceof Error ? err.message : err}`);
      if (!this.bySlug.size) throw new ServiceUnavailableException("Player ratings are unavailable right now. Try again in a minute.");
    }
  }
}
