"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { Crown, CheckCircle, Play, Loader2 } from "lucide-react";
import Link from "next/link";

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { refreshProfile } = useAuth();
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyPayment = async () => {
      if (!sessionId) {
        setLoading(false);
        return;
      }

      try {
        // Wait a moment for the webhook to process
        await new Promise((resolve) => setTimeout(resolve, 2000));

        // Refresh the user's profile to get updated premium status
        await refreshProfile();
        setVerified(true);
      } catch (error) {
        console.error("Error verifying payment:", error);
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [sessionId, refreshProfile]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <Loader2 className="w-12 h-12 mx-auto mb-4 text-primary-500 animate-spin" />
          <p className="text-dark-400">Verifying your payment...</p>
        </div>
      </div>
    );
  }

  if (!sessionId) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-dark-400 mb-4">Invalid session. Please try again.</p>
          <Link href="/upgrade" className="btn-primary">
            Back to Upgrade
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md text-center">
        {/* Success Icon */}
        <div className="relative w-24 h-24 mx-auto mb-8">
          <div className="absolute inset-0 rounded-full bg-gradient-premium opacity-20 animate-ping" />
          <div className="relative w-24 h-24 rounded-full bg-gradient-premium flex items-center justify-center premium-glow">
            <CheckCircle className="w-12 h-12 text-white" />
          </div>
        </div>

        {/* Message */}
        <h1 className="text-3xl font-bold mb-4">
          Welcome to{" "}
          <span className="bg-gradient-to-r from-primary-500 to-primary-300 bg-clip-text text-transparent">
            Premium!
          </span>
        </h1>
        <p className="text-dark-300 text-lg mb-8">
          Your payment was successful. You now have lifetime access to all
          premium content on Nipslip.
        </p>

        {/* Premium Badge */}
        <div className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-premium rounded-full text-white font-semibold mb-8 premium-glow">
          <Crown className="w-5 h-5" />
          Premium Member
        </div>

        {/* CTA */}
        <div className="space-y-4">
          <Link
            href="/"
            className="w-full btn-primary py-3 flex items-center justify-center gap-2"
          >
            <Play className="w-5 h-5" />
            Start Watching
          </Link>
          <Link
            href="/premium"
            className="w-full btn-secondary py-3 flex items-center justify-center gap-2"
          >
            <Crown className="w-5 h-5" />
            Browse Premium Content
          </Link>
        </div>

        {/* Receipt info */}
        <p className="text-dark-500 text-sm mt-8">
          A receipt has been sent to your email address.
        </p>
      </div>
    </div>
  );
}

export default function UpgradeSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center px-4">
          <div className="text-center">
            <Loader2 className="w-12 h-12 mx-auto mb-4 text-primary-500 animate-spin" />
            <p className="text-dark-400">Loading...</p>
          </div>
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
