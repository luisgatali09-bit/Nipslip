import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-02-24.acacia",
  typescript: true,
});

// Pricing (in cents)
export const PLANS = {
  monthly: {
    amount: 999, // $9.99
    display: "$9.99/month",
  },
  lifetime: {
    amount: 5000, // $50
    display: "$50 one-time",
  },
};
