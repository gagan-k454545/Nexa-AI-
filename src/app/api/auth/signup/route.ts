import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { sql, getUserByEmail, initDb } from '@/lib/db';

export async function POST(req: Request) {
  try {
    await initDb();

    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ detail: 'Invalid JSON body.' }, { status: 400 });
    }

    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ detail: 'Email and password are required.' }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ detail: 'Password must be at least 8 characters.' }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existing = await getUserByEmail(normalizedEmail);
    if (existing) {
      return NextResponse.json({ detail: 'Email already registered.' }, { status: 400 });
    }

    const hashed = await bcrypt.hash(password, 12);

    await sql`
      INSERT INTO users (email, password)
      VALUES (${normalizedEmail}, ${hashed})
    `;

    return NextResponse.json({ message: 'User registered successfully.' }, { status: 201 });
  } catch (err: any) {
    console.error('Signup error:', err?.message || err);
    return NextResponse.json(
      { detail: `Signup failed: ${err?.message || 'Unknown error'}` },
      { status: 500 }
    );
  }
}
