"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { Check, Crown, Loader2, Play, Zap, Star } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const plans = [
  {
    id: "monthly",
    name: "Monthly",
    price: 9.99,
    period: "/month",
    description: "Billed monthly",
    popular: false,
  },
  {
    id: "lifetime",
    name: "Lifetime",
    price: 50,
    period: "one-time",
    description: "Pay once, access forever",
    popular: true,
    savings: "Best Value",
  },
];

const features = [
  "Unlimited access to all premium videos",
  "No ads or interruptions",
  "HD and 4K streaming quality",
  "Early access to new content",
  "Download videos for offline viewing",
  "Priority customer support",
];

export default function UpgradePage() {
  const { user, profile } = useAuth();
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState("lifetime");
  const [loading, setLoading] = useState(false);

  // Redirect if already premium
  if (profile?.is_premium) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-premium flex items-center justify-center premium-glow">
            <Crown className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-4">You&apos;re Already Premium!</h1>
          <p className="text-dark-400 mb-8">
            You have full access to all premium content on Nipslip.
          </p>
          <Link href="/" className="btn-primary inline-flex items-center gap-2">
            <Play className="w-5 h-5" />
            Start Watching
          </Link>
        </div>
      </div>
    );
  }

  const handleUpgrade = async () => {
    if (!user) {
      router.push("/login");
      return;
    }

    setLoading(true);

    try {
      // Create checkout session with selected plan
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: selectedPlan }),
      });

      const { url, error } = await response.json();

      if (error) {
        console.error("Checkout error:", error);
        alert("Failed to start checkout. Please try again.");
        return;
      }

      // Redirect to Stripe Checkout
      window.location.href = url;
    } catch (error) {
      console.error("Checkout error:", error);
      alert("Failed to start checkout. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const currentPlan = plans.find((p) => p.id === selectedPlan)!;

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto max-w-5xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-950/50 border border-primary-800/50 rounded-full text-primary-400 text-sm mb-6">
            <Zap className="w-4 h-4" />
            Unlock Premium Content
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Choose Your{" "}
            <span className="bg-gradient-to-r from-primary-500 to-primary-300 bg-clip-text text-transparent">
              Plan
            </span>
          </h1>
          <p className="text-xl text-dark-300">
            Get unlimited access to all premium videos
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto mb-12">
          {plans.map((plan) => (
            <button
              key={plan.id}
              onClick={() => setSelectedPlan(plan.id)}
              className={`relative card p-6 text-left transition-all duration-300 ${
                selectedPlan === plan.id
                  ? "border-primary-500 ring-2 ring-primary-500/20"
                  : "border-dark-700 hover:border-dark-600"
              }`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <div className="flex items-center gap-1 px-3 py-1 bg-gradient-premium rounded-full text-white text-xs font-semibold">
                    <Star className="w-3 h-3 fill-white" />
                    {plan.savings}
                  </div>
                </div>
              )}

              {/* Selection Indicator */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                  <p className="text-dark-400 text-sm">{plan.description}</p>
                </div>
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                    selectedPlan === plan.id
                      ? "border-primary-500 bg-primary-500"
                      : "border-dark-600"
                  }`}
                >
                  {selectedPlan === plan.id && (
                    <Check className="w-4 h-4 text-white" />
                  )}
                </div>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold text-white">${plan.price}</span>
                <span className="text-dark-400">{plan.period}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Features & CTA */}
        <div className="max-w-md mx-auto">
          <div className="card p-8 border-primary-800/50">
            {/* Selected Plan Summary */}
            <div className="text-center mb-6 pb-6 border-b border-dark-700">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Crown className="w-6 h-6 text-primary-500" />
                <span className="text-lg font-semibold text-primary-500">
                  {currentPlan.name} Plan
                </span>
              </div>
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-4xl font-bold">${currentPlan.price}</span>
                <span className="text-dark-400">{currentPlan.period}</span>
              </div>
            </div>

            {/* Features */}
            <ul className="space-y-3 mb-8">
              {features.map((feature, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-primary-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-primary-500" />
                  </div>
                  <span className="text-dark-200 text-sm">{feature}</span>
                </li>
              ))}
            </ul>

            {/* CTA Button */}
            <button
              onClick={handleUpgrade}
              disabled={loading}
              className="w-full btn-primary py-4 text-lg flex items-center justify-center gap-2 premium-glow"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Crown className="w-5 h-5" />
                  {user ? "Upgrade Now" : "Sign In to Upgrade"}
                </>
              )}
            </button>

            {/* Guarantee */}
            <p className="text-center text-dark-500 text-sm mt-4">
              30-day money-back guarantee
            </p>
          </div>
        </div>

        {/* FAQ or Additional Info */}
        <div className="mt-16 text-center">
          <p className="text-dark-400">
            Have questions?{" "}
            <Link href="/contact" className="text-primary-500 hover:underline">
              Contact us
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
