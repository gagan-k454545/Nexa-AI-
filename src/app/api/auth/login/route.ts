import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getUserByEmail, initDb } from '@/lib/db';
import { signToken } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    // Always ensure DB is ready
    await initDb();

    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ detail: 'Invalid JSON body.' }, { status: 400 });
    }

    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ detail: 'Email and password are required.' }, { status: 400 });
    }

    // Find user
    const user = await getUserByEmail(email.trim().toLowerCase());
    if (!user) {
      return NextResponse.json({ detail: 'Incorrect email or password.' }, { status: 401 });
    }

    // Compare password
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return NextResponse.json({ detail: 'Incorrect email or password.' }, { status: 401 });
    }

    // Issue JWT
    const token = signToken({ userId: user.id, email: user.email });

    return NextResponse.json({ token, token_type: 'bearer' });
  } catch (err: any) {
    console.error('Login error:', err?.message || err);
    return NextResponse.json(
      { detail: `Login failed: ${err?.message || 'Unknown error'}` },
      { status: 500 }
    );
  }
}
