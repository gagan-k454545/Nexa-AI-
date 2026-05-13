import Groq from 'groq-sdk';

if (!process.env.GROQ_API_KEY) {
  console.warn('GROQ_API_KEY is not set — AI features will not work');
}

export const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || '',
});

export const GROQ_MODEL = 'llama-3.1-8b-instant';

/** Simple chat completion — returns assistant text */
export async function chatCompletion(
  systemPrompt: string,
  userMessage: string,
  temperature = 0.2
): Promise<string> {
  const completion = await groq.chat.completions.create({
    model: GROQ_MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
    temperature,
  });
  return completion.choices[0].message.content || '';
}
