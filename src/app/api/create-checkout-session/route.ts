'use server';

import {NextRequest, NextResponse} from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_API_KEY!);

export async function POST(req: NextRequest) {
  try {
    const { userId } = await req.json();

    if (!userId) {
        return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const NEXT_PUBLIC_URL = process.env.NEXT_PUBLIC_URL || 'http://localhost:9002';

    // In a real application, you would fetch the price ID from your database or config
    // For this prototype, we'll hardcode a generic price ID for a monthly subscription product
    // You MUST create a product with this price ID in your Stripe dashboard.
    const priceId = 'price_1PZdveRxp93es8d4nQ4T0WqR';

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${NEXT_PUBLIC_URL}/#/settings?payment_success=true`,
      cancel_url: `${NEXT_PUBLIC_URL}/#/settings?payment_canceled=true`,
      metadata: {
        userId: userId,
      }
    });

    if (session.url) {
        return NextResponse.json({ checkoutUrl: session.url });
    } else {
        return NextResponse.json({ error: 'Could not create checkout session' }, { status: 500 });
    }

  } catch (error) {
    console.error('Stripe checkout error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({error: errorMessage}, {status: 500});
  }
}
