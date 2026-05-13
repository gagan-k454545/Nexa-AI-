import { NextResponse } from 'next/server';
import { extractToken, verifyToken } from '@/lib/auth';
import { sql, getUserByEmail, getUserById } from '@/lib/db';

export async function PUT(req: Request) {
  try {
    const token = extractToken(req.headers.get('authorization'));
    const payload = token ? verifyToken(token) : null;
    if (!payload) return NextResponse.json({ detail: 'Not authenticated.' }, { status: 401 });

    const user = await getUserById(payload.userId);
    if (!user) return NextResponse.json({ detail: 'User not found.' }, { status: 404 });

    const { new_email } = await req.json();
    if (!new_email) return NextResponse.json({ detail: 'new_email is required.' }, { status: 400 });
    if (new_email === user.email) return NextResponse.json({ detail: 'New email is the same as current.' }, { status: 400 });

    const existing = await getUserByEmail(new_email);
    if (existing) return NextResponse.json({ detail: 'Email already registered.' }, { status: 409 });

    await sql`UPDATE users SET email = ${new_email} WHERE id = ${user.id}`;
    return NextResponse.json({ message: 'Email updated successfully.' });
  } catch (err) {
    console.error('Update email error:', err);
    return NextResponse.json({ detail: 'Internal server error.' }, { status: 500 });
  }
}
