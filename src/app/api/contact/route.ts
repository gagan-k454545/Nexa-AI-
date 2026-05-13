import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { name, email, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'All fields are required.' }, { status: 400 });
    }

    // Log submission — integrate your email provider here (Resend, SendGrid, etc.)
    console.log('Contact form submission:', { name, email, message, timestamp: new Date().toISOString() });

    return NextResponse.json({ message: 'Message received! We will get back to you shortly.' });
  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
