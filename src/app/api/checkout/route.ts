import { createClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe";
import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  getClientIdentifier,
  getRateLimitHeaders,
  RATE_LIMITS,
  csrfProtection,
  validatePlanId,
} from "@/lib/security";

const PLANS = {
  monthly: {
    name: "Nipslip Premium - Monthly",
    description: "Monthly access to all premium videos",
    amount: 999, // $9.99 in cents
    mode: "subscription" as const,
    interval: "month" as const,
  },
  lifetime: {
    name: "Nipslip Premium - Lifetime",
    description: "Lifetime access to all premium videos. Pay once, access forever.",
    amount: 5000, // $50 in cents
    mode: "payment" as const,
    interval: null,
  },
};

export async function POST(request: NextRequest) {
  try {
    // CSRF protection
    const csrfError = await csrfProtection(request);
    if (csrfError) {
      return csrfError;
    }

    const supabase = await createClient();

    // Get current user first for rate limiting
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Rate limiting
    const identifier = getClientIdentifier(request, user?.id);
    const rateLimitResult = checkRateLimit(
      `${identifier}:checkout`,
      RATE_LIMITS.checkout
    );

    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        {
          status: 429,
          headers: getRateLimitHeaders(rateLimitResult),
        }
      );
    }

    // Parse and validate request body
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }

    // Validate plan ID with strict validation
    const planValidation = validatePlanId(body.plan || "lifetime");
    if (!planValidation.valid) {
      return NextResponse.json(
        { error: planValidation.error },
        { status: 400 }
      );
    }

    const planId = planValidation.data!;
    const plan = PLANS[planId];

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    // Check if user already has premium
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_premium, stripe_customer_id")
      .eq("id", user.id)
      .single();

    if (profile?.is_premium) {
      return NextResponse.json(
        { error: "You already have premium access" },
        { status: 400 }
      );
    }

    // Get or create Stripe customer
    let customerId = profile?.stripe_customer_id;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: {
          supabase_user_id: user.id,
        },
      });
      customerId = customer.id;

      // Save Stripe customer ID to profile
      await supabase
        .from("profiles")
        .update({ stripe_customer_id: customerId })
        .eq("id", user.id);
    }

    // Create Checkout Session based on plan type
    if (plan.mode === "subscription") {
      // Monthly subscription
      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: plan.name,
                description: plan.description,
              },
              unit_amount: plan.amount,
              recurring: {
                interval: plan.interval!,
              },
            },
            quantity: 1,
          },
        ],
        mode: "subscription",
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/upgrade/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/upgrade`,
        metadata: {
          supabase_user_id: user.id,
          plan_type: planId,
        },
      });

      return NextResponse.json(
        { url: session.url },
        { headers: getRateLimitHeaders(rateLimitResult) }
      );
    } else {
      // One-time lifetime payment
      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: plan.name,
                description: plan.description,
              },
              unit_amount: plan.amount,
            },
            quantity: 1,
          },
        ],
        mode: "payment",
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/upgrade/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/upgrade`,
        metadata: {
          supabase_user_id: user.id,
          plan_type: planId,
        },
      });

      return NextResponse.json(
        { url: session.url },
        { headers: getRateLimitHeaders(rateLimitResult) }
      );
    }
  } catch (error) {
    // Log error securely without exposing details to client
    console.error("Checkout error:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
