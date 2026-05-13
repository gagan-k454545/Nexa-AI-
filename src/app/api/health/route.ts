import { NextResponse } from 'next/server';
import { sql, initDb } from '@/lib/db';

export async function GET() {
  try {
    await initDb();
    const result = await sql`SELECT NOW() as time, COUNT(*) as user_count FROM users`;
    return NextResponse.json({
      status: 'ok',
      db: 'connected',
      time: result[0].time,
      user_count: result[0].user_count,
    });
  } catch (err: any) {
    return NextResponse.json(
      { status: 'error', message: err?.message || 'Unknown error' },
      { status: 500 }
    );
  }
}
