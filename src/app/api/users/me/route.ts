import { NextResponse } from 'next/server';
import { extractToken, verifyToken } from '@/lib/auth';
import { getUserById, initDb } from '@/lib/db';

export async function GET(req: Request) {
  try {
    await initDb();

    const token = extractToken(req.headers.get('authorization'));
    if (!token) {
      return NextResponse.json({ detail: 'Not authenticated.' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ detail: 'Invalid or expired token.' }, { status: 401 });
    }

    const user = await getUserById(payload.userId);
    if (!user) {
      return NextResponse.json({ detail: 'User not found.' }, { status: 404 });
    }

    return NextResponse.json({
      email: user.email,
      is_subscribed: user.is_subscribed,
      plan_chosen: user.plan_chosen,
      subscription_start_date: user.subscription_start_date,
      subscription_end_date: user.subscription_end_date,
      trial_expires_at: user.trial_expires_at,
    });
  } catch (err: any) {
    console.error('Get user error:', err?.message || err);
    return NextResponse.json({ detail: `Error: ${err?.message || 'Unknown'}` }, { status: 500 });
  }
}
