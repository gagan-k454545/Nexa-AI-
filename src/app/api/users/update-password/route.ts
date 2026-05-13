import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { extractToken, verifyToken } from '@/lib/auth';
import { sql, getUserById } from '@/lib/db';

export async function PUT(req: Request) {
  try {
    const token = extractToken(req.headers.get('authorization'));
    const payload = token ? verifyToken(token) : null;
    if (!payload) return NextResponse.json({ detail: 'Not authenticated.' }, { status: 401 });

    const user = await getUserById(payload.userId);
    if (!user) return NextResponse.json({ detail: 'User not found.' }, { status: 404 });

    const { current_password, new_password } = await req.json();
    if (!current_password || !new_password) {
      return NextResponse.json({ detail: 'current_password and new_password are required.' }, { status: 400 });
    }

    const valid = await bcrypt.compare(current_password, user.password);
    if (!valid) return NextResponse.json({ detail: 'Incorrect current password.' }, { status: 401 });

    if (new_password.length < 8) {
      return NextResponse.json({ detail: 'New password must be at least 8 characters.' }, { status: 400 });
    }

    const hashed = await bcrypt.hash(new_password, 12);
    await sql`UPDATE users SET password = ${hashed} WHERE id = ${user.id}`;
    return NextResponse.json({ message: 'Password updated successfully.' });
  } catch (err) {
    console.error('Update password error:', err);
    return NextResponse.json({ detail: 'Internal server error.' }, { status: 500 });
  }
}
