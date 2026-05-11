export interface RateLimiterOptions {
  dailyLimit: number;
}

export interface UsageStats {
  today: number;
  dailyLimit: number;
  remaining: number;
}

export class RateLimiter {
  private count = 0;
  private bucketDate: string;

  constructor(private opts: RateLimiterOptions) {
    this.bucketDate = this.todayKey();
  }

  private todayKey(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private rollover(): void {
    const today = this.todayKey();
    if (today !== this.bucketDate) {
      this.bucketDate = today;
      this.count = 0;
    }
  }

  canCall(): boolean {
    this.rollover();
    return this.count < this.opts.dailyLimit;
  }

  record(): void {
    this.rollover();
    this.count += 1;
  }

  usage(): UsageStats {
    this.rollover();
    return {
      today: this.count,
      dailyLimit: this.opts.dailyLimit,
      remaining: Math.max(0, this.opts.dailyLimit - this.count),
    };
  }
}
