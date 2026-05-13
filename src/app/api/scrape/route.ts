import { NextResponse } from 'next/server';
import { extractToken, verifyToken } from '@/lib/auth';
import { getUserById } from '@/lib/db';
import { checkAndIncrementUsage } from '@/lib/limits';
import { chatCompletion } from '@/lib/groq';

/** Fetch a URL and extract readable text (no Playwright needed — uses fetch + regex) */
async function fetchPageText(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'NexaAI-Bot/1.0' },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const html = await res.text();

  // Strip scripts, styles, tags
  const noScript = html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
  const noStyle = noScript.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
  const noTags = noStyle.replace(/<[^>]+>/g, ' ');
  const text = noTags
    .replace(/\s+/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .trim();

  // Limit to 8000 chars to stay within LLM context
  return text.slice(0, 8000);
}

export async function GET(req: Request) {
  try {
    const token = extractToken(req.headers.get('authorization'));
    const payload = token ? verifyToken(token) : null;
    if (!payload) return NextResponse.json({ detail: 'Not authenticated.' }, { status: 401 });

    const user = await getUserById(payload.userId);
    if (!user) return NextResponse.json({ detail: 'User not found.' }, { status: 404 });

    const { searchParams } = new URL(req.url);
    const url = searchParams.get('url');
    const q = searchParams.get('q');

    if (!url) return NextResponse.json({ detail: '"url" parameter is required.' }, { status: 400 });

    const limitCheck = await checkAndIncrementUsage(user);
    if (!limitCheck.allowed) {
      return NextResponse.json({ detail: limitCheck.message }, { status: limitCheck.status });
    }

    let fullUrl = url;
    if (!url.startsWith('http')) fullUrl = 'https://' + url;

    const pageText = await fetchPageText(fullUrl);

    // If no question asked, just confirm the scrape
    if (!q) {
      return NextResponse.json({
        message: `Successfully loaded content from ${fullUrl}. Ask a question about it!`,
        url: fullUrl,
        preview: pageText.slice(0, 300) + '...',
      });
    }

    const answer = await chatCompletion(
      `You are a helpful assistant. Answer the user's question based ONLY on the website content below.
       If the answer is not in the content, say "I couldn't find that on the website."
       
       Website: ${fullUrl}
       Content:
       ${pageText}`,
      q
    );

    return NextResponse.json({ answer, url: fullUrl });
  } catch (err: any) {
    console.error('Scrape/chat error:', err);
    if (err.message?.includes('fetch') || err.message?.includes('HTTP')) {
      return NextResponse.json({ detail: `Could not load the website: ${err.message}` }, { status: 422 });
    }
    return NextResponse.json({ detail: 'Internal server error.' }, { status: 500 });
  }
}
