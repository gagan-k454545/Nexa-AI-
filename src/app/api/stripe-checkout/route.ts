import { NextResponse } from 'next/server';
import Stripe from 'stripe';

// Ensure this path is correct if running in development
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY_TEST!, {
  apiVersion: '2025-01-27.acacia' as any,
});

const STRIPE_PRICE_IDS: Record<string, { monthly: string; onetime: string }> = {
    starter: { 
        monthly: 'price_1SMVTqPG2ly9vw7vOVGwYLjJ', 
        onetime: 'price_1SMVVqPG2ly9vw7vwDPY5Z72'  
    }, 
    growth: { 
        monthly: 'price_1SMhk7PG2ly9vw7vryHmEias', 
        onetime: 'price_1SMhlIPG2ly9vw7vG7bVR9MS'  
    },
    pro: { 
        monthly: 'price_1SMhmPPG2ly9vw7vPmCefwPd', 
        onetime: 'price_1SMhnAPG2ly9vw7vqDAk16Og'  
    },
};

export async function POST(req: Request) {
    try {
        const { planId, billingPeriod } = await req.json();

        if (!planId || !billingPeriod) {
            return NextResponse.json({ error: 'Missing planId or billingPeriod' }, { status: 400 });
        }

        const priceIds = STRIPE_PRICE_IDS[planId as keyof typeof STRIPE_PRICE_IDS];
        const priceId = billingPeriod === 'monthly' ? priceIds?.monthly : priceIds?.onetime;

        if (!priceId) {
            return NextResponse.json({ error: 'Invalid plan or period selection' }, { status: 400 });
        }

        const mode = billingPeriod === 'monthly' ? 'subscription' : 'payment';

        // Get the origin for dynamic success/cancel URLs
        const origin = req.headers.get('origin');

        const session = await stripe.checkout.sessions.create({
            mode: mode,
            line_items: [{
                price: priceId,
                quantity: 1,
            }],
            // 🟢 FIXED: Pass planId and billingPeriod to the success URL
            success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}&planId=${planId}&billingPeriod=${billingPeriod}`,
            cancel_url: `${origin}/payment?planId=${planId}&billingPeriod=${billingPeriod}`,
        });

        return NextResponse.json({ url: session.url });

    } catch (error) {
        console.error('Stripe Checkout Error:', error);
        return NextResponse.json({ error: 'Failed to create Stripe Checkout Session' }, { status: 500 });
    }
}