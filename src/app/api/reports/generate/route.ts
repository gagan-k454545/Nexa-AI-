import { NextResponse } from 'next/server';
import { extractToken, verifyToken } from '@/lib/auth';
import { getUserById } from '@/lib/db';
import { checkAndIncrementUsage } from '@/lib/limits';
import { chatCompletion } from '@/lib/groq';

const REPORT_SYSTEM_PROMPT = `You are an expert AI interview report generator.
Analyze the provided interview transcript and generate a professional, detailed, unbiased report in Markdown format:

# Interview Report - [Candidate Name]

## Overview
Brief summary of overall performance.

## Key Technical Skills Demonstrated
Specific skills shown with examples from transcript.

## Problem-Solving & Logical Thinking
Approach to scenario-based and logical questions.

## Communication & Confidence
Clarity, tone, and confidence level.

## Areas for Improvement
Specific areas to improve.

## Final Recommendation
Clear recommendation (Hire / Recommend for next round / Reject) with justification.

Use a clear, structured, human-sounding tone. Avoid repetition.`;

export async function POST(req: Request) {
  try {
    const token = extractToken(req.headers.get('authorization'));
    const payload = token ? verifyToken(token) : null;
    if (!payload) return NextResponse.json({ detail: 'Not authenticated.' }, { status: 401 });

    const user = await getUserById(payload.userId);
    if (!user) return NextResponse.json({ detail: 'User not found.' }, { status: 404 });

    const limitCheck = await checkAndIncrementUsage(user);
    if (!limitCheck.allowed) {
      return NextResponse.json({ detail: limitCheck.message }, { status: limitCheck.status });
    }

    const body = await req.json();
    const { transcript, candidate_name, position, interview_date } = body;

    if (!transcript || !candidate_name || !position) {
      return NextResponse.json(
        { detail: 'transcript, candidate_name, and position are required.' },
        { status: 400 }
      );
    }

    const userPrompt = `
Interview Metadata:
- Candidate: ${candidate_name}
- Position: ${position}
- Date: ${interview_date || new Date().toISOString().split('T')[0]}

Transcript:
---
${transcript}
---`;

    const report = await chatCompletion(
      REPORT_SYSTEM_PROMPT.replace('[Candidate Name]', candidate_name),
      userPrompt,
      0.2
    );

    return NextResponse.json({
      message: 'Report generated successfully.',
      candidate: candidate_name,
      report_format: 'Markdown',
      report,
    });
  } catch (err) {
    console.error('Report generation error:', err);
    return NextResponse.json({ detail: 'Internal server error.' }, { status: 500 });
  }
}
