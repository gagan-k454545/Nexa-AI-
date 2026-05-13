import { sql, DbUser } from './db';

export type LimitCheckResult =
  | { allowed: true }
  | { allowed: false; status: 403 | 429; message: string };

export async function checkAndIncrementUsage(user: DbUser): Promise<LimitCheckResult> {
  const now = new Date();

  // 1. Subscribed and active → always allowed
  if (user.is_subscribed && user.subscription_end_date) {
    if (new Date(user.subscription_end_date) > now) {
      await incrementUsage(user.id);
      return { allowed: true };
    }
    // Expired — reset to free tier
    await sql`
      UPDATE users SET
        is_subscribed = FALSE,
        plan_chosen = NULL,
        subscription_start_date = NULL,
        subscription_end_date = NULL,
        daily_requests_limit = 10
      WHERE id = ${user.id}
    `;
    user.is_subscribed = false;
    user.daily_requests_limit = 10;
  }

  // 2. Reset daily count if it's a new day
  const lastDate = user.last_request_date ? new Date(user.last_request_date) : new Date(0);
  const todayStr = now.toISOString().split('T')[0];
  const lastStr = lastDate.toISOString().split('T')[0];

  if (lastStr < todayStr) {
    await sql`
      UPDATE users SET daily_requests_used = 0, last_request_date = CURRENT_DATE
      WHERE id = ${user.id}
    `;
    user.daily_requests_used = 0;
  }

  // 3. Check trial expiry — only block if trial_expires_at is actually set and expired
  if (!user.is_subscribed && user.trial_expires_at) {
    const trialExpiry = new Date(user.trial_expires_at);
    if (trialExpiry < now) {
      return {
        allowed: false,
        status: 403,
        message: 'Your 3-day free trial has expired. Please subscribe to continue using AI features.',
      };
    }
  }

  // 4. Check daily rate limit
  const limit = user.daily_requests_limit ?? 10;
  const used = user.daily_requests_used ?? 0;
  if (limit !== -1 && used >= limit) {
    return {
      allowed: false,
      status: 429,
      message: `Daily limit of ${limit} requests reached. Resets at midnight UTC. Upgrade for more.`,
    };
  }

  // 5. Increment usage
  await incrementUsage(user.id);
  return { allowed: true };
}

async function incrementUsage(userId: number) {
  await sql`
    UPDATE users SET
      daily_requests_used = daily_requests_used + 1,
      last_request_date = CURRENT_DATE
    WHERE id = ${userId}
  `;
}
