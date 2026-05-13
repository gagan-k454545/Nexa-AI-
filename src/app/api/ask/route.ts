import { NextResponse } from 'next/server';
import { extractToken, verifyToken } from '@/lib/auth';
import { getUserById } from '@/lib/db';
import { checkAndIncrementUsage } from '@/lib/limits';
import { chatCompletion } from '@/lib/groq';

// Static knowledge base built from crawled site content
// This replaces Pinecone for simpler deployments.
// For production, replace with a proper vector DB lookup via Pinecone JS SDK.
const SITE_CONTEXT = `
Nexa AI is an advanced AI SaaS platform that makes AI simple and accessible for everyone.

Products & Features:
- LogicBot: AI-powered chatbot for logical reasoning and structured queries using RAG (website data).
- OmniQ: Scraping chatbot that loads and answers questions from any URL instantly.
- NexaCareer (HelmCareer): Personalized career advice based on uploaded resume.
- AuraBot: Voice-enabled chatbot — speak and it responds using Web Speech API.
- AI Interviewer: Conducts AI interviews and generates detailed reports.

Pricing Plans:
- Starter: ₹999/month or ₹20,000 one-time. Includes AI chatbot, website widget, email support.
- Growth: ₹3,500/month or ₹50,000 one-time. Includes loading chatbot, WhatsApp integration, admin dashboard.
- Pro: ₹6,500/month or ₹70,000 one-time. AI + Voice, API integration (CRM/ERP), 24/7 support.
- Enterprise: Custom pricing. On-prem deployment, custom workflows, multilingual.
- Free Trial: 3 days, 10 requests/day — no credit card required.

Payments: Supports Razorpay (India) and Stripe (global).

Tech Stack: Built with Next.js 15, Groq LLM (llama-3.1-8b-instant), NeonDB (PostgreSQL), Tailwind CSS.

Company: Nexa AI — making advanced AI smarter, simpler, and accessible for everyone.
Contact: Use the contact form at nexaai.com/contact.
`;

export async function GET(req: Request) {
  try {
    const token = extractToken(req.headers.get('authorization'));
    const payload = token ? verifyToken(token) : null;
    if (!payload) {
      return NextResponse.json({ detail: 'Not authenticated.' }, { status: 401 });
    }

    const user = await getUserById(payload.userId);
    if (!user) return NextResponse.json({ detail: 'User not found.' }, { status: 404 });

    const limitCheck = await checkAndIncrementUsage(user);
    if (!limitCheck.allowed) {
      return NextResponse.json({ detail: limitCheck.message }, { status: limitCheck.status });
    }

    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q');
    if (!q) return NextResponse.json({ detail: 'Query parameter "q" is required.' }, { status: 400 });

    const answer = await chatCompletion(
      `You are a helpful assistant for Nexa AI. Answer questions based on the context below. 
       Be concise, friendly, and helpful. If the answer isn't in the context, say so politely.
       
       Context:
       ${SITE_CONTEXT}`,
      q
    );

    return NextResponse.json({ answer });
  } catch (err) {
    console.error('Ask error:', err);
    return NextResponse.json({ detail: 'Internal server error.' }, { status: 500 });
  }
}
