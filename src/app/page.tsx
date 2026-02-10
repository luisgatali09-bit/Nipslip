import { VideoGrid } from "@/components/video/VideoGrid";
import { Crown, Play, Shield, Zap } from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary-950/30 via-dark-950 to-dark-950" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary-600/20 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-950/50 border border-primary-800/50 rounded-full text-primary-400 text-sm mb-6">
              <Crown className="w-4 h-4" />
              Premium Content Platform
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Stream{" "}
              <span className="bg-gradient-to-r from-primary-500 to-primary-300 bg-clip-text text-transparent">
                Exclusive
              </span>{" "}
              Content
            </h1>
            <p className="text-xl text-dark-300 mb-8">
              Access premium videos from top creators. Upgrade once, watch forever.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/signup"
                className="btn-primary flex items-center gap-2 text-lg px-8 py-3 premium-glow"
              >
                <Play className="w-5 h-5" />
                Start Watching
              </Link>
              <Link
                href="/upgrade"
                className="btn-secondary flex items-center gap-2 text-lg px-8 py-3"
              >
                <Crown className="w-5 h-5" />
                View Plans
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 border-y border-dark-800">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-premium flex items-center justify-center">
                <Play className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-lg font-semibold mb-2">HD Streaming</h3>
              <p className="text-dark-400">
                Crystal clear video quality on any device
              </p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-premium flex items-center justify-center">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Secure Access</h3>
              <p className="text-dark-400">
                Protected content with premium encryption
              </p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-premium flex items-center justify-center">
                <Zap className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Instant Access</h3>
              <p className="text-dark-400">
                Unlock all premium content immediately
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Video Grid Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold mb-2">
                Browse Videos
              </h2>
              <p className="text-dark-400">
                Explore our collection of free and premium content
              </p>
            </div>
          </div>
          <VideoGrid />
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 border-t border-dark-800">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <Crown className="w-16 h-16 mx-auto mb-6 text-primary-500" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Go Premium?
            </h2>
            <p className="text-xl text-dark-300 mb-8">
              Unlock all premium videos with a single payment. No subscriptions, no hassle.
            </p>
            <Link
              href="/upgrade"
              className="btn-primary inline-flex items-center gap-2 text-lg px-8 py-3 premium-glow"
            >
              <Crown className="w-5 h-5" />
              Upgrade Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
