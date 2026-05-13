import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';

const PLANS = [
  { id: "starter", name: "Starter", monthly: 999,  onetime: 20000 },
  { id: "growth",  name: "Growth",  monthly: 3500, onetime: 50000 },
  { id: "pro",     name: "Pro",     monthly: 6500, onetime: 70000 },
];

export async function POST(req: Request) {
  const keyId     = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret || keyId === 'your_razorpay_key_id') {
    return NextResponse.json(
      { error: 'Razorpay is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.local' },
      { status: 503 }
    );
  }

  try {
    const { planId, billingPeriod } = await req.json();

    if (!planId || !billingPeriod) {
      return NextResponse.json({ error: 'Missing planId or billingPeriod' }, { status: 400 });
    }

    const plan = PLANS.find(p => p.id === planId);
    if (!plan) {
      return NextResponse.json({ error: 'Invalid plan ID' }, { status: 400 });
    }

    const amountInPaisa = billingPeriod === 'monthly' ? plan.monthly : plan.onetime;

    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });

    const order = await razorpay.orders.create({
      amount: amountInPaisa,
      currency: 'INR',
      receipt: `rcpt_${planId}_${Date.now()}`,
      notes: { planId, billingPeriod },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (err: any) {
    console.error('Razorpay Order Error:', err);
    return NextResponse.json(
      { error: err?.error?.description || 'Failed to create Razorpay order' },
      { status: 500 }
    );
  }
}
