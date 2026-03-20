import { describe, it, expect } from 'vitest';
import { RateLimiter } from '@/lib/ai/rate-limiter';

describe('RateLimiter', () => {
  it('executes immediately when tokens available', async () => {
    const limiter = new RateLimiter(5, 1);
    const result = await limiter.execute(async () => 42);
    expect(result).toBe(42);
  });

  it('respects priority ordering', async () => {
    const limiter = new RateLimiter(1, 100); // 1 token, fast refill
    const order: number[] = [];

    const promises = [
      limiter.execute(async () => { order.push(1); }, 1),
      limiter.execute(async () => { order.push(2); }, 10),
      limiter.execute(async () => { order.push(3); }, 5),
    ];

    await Promise.all(promises);
    // First one executes immediately, then high priority
    expect(order[0]).toBe(1);
    expect(order[1]).toBe(2);
    expect(order[2]).toBe(3);
  });

  it('propagates errors', async () => {
    const limiter = new RateLimiter(5, 1);
    await expect(
      limiter.execute(async () => { throw new Error('test error'); }),
    ).rejects.toThrow('test error');
  });

  it('tracks pending count', async () => {
    const limiter = new RateLimiter(1, 0.001);
    expect(limiter.pendingCount).toBe(0);
  });
});
