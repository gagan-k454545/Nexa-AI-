import { NextResponse } from 'next/server';
import { extractToken, verifyToken } from '@/lib/auth';
import { sql, getUserById } from '@/lib/db';

const PLAN_LIMITS: Record<string, number> = {
  starter: 50,
  growth: 200,
  pro: -1, // unlimited
};

export async function POST(req: Request) {
  try {
    const token = extractToken(req.headers.get('authorization'));
    const payload = token ? verifyToken(token) : null;
    if (!payload) return NextResponse.json({ detail: 'Not authenticated.' }, { status: 401 });

    const user = await getUserById(payload.userId);
    if (!user) return NextResponse.json({ detail: 'User not found.' }, { status: 404 });

    const { planId, billingPeriod } = await req.json();
    if (!planId || !billingPeriod) {
      return NextResponse.json({ detail: 'planId and billingPeriod are required.' }, { status: 400 });
    }

    const now = new Date();
    const daysToAdd = billingPeriod === 'monthly' ? 30 : 365;
    const endDate = new Date(now.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
    const limit = PLAN_LIMITS[planId.toLowerCase()] ?? 100;

    await sql`
      UPDATE users SET
        is_subscribed = TRUE,
        plan_chosen = ${planId.toLowerCase()},
        subscription_start_date = ${now.toISOString()},
        subscription_end_date = ${endDate.toISOString()},
        daily_requests_limit = ${limit},
        daily_requests_used = 0
      WHERE id = ${user.id}
    `;

    return NextResponse.json({
      message: `Subscription updated to ${planId} (${billingPeriod}).`,
      is_subscribed: true,
      plan: planId,
      expires: endDate.toISOString(),
    });
  } catch (err) {
    console.error('Subscription update error:', err);
    return NextResponse.json({ detail: 'Internal server error.' }, { status: 500 });
  }
}
