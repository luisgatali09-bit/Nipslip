import { ImageGrid } from "@/components/image/ImageGrid";
import { Crown, ImageIcon, Shield, Zap } from "lucide-react";
import Link from "next/link";

export default function ImagesPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-16 overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary-950/30 via-dark-950 to-dark-950" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary-600/20 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-950/50 border border-primary-800/50 rounded-full text-primary-400 text-sm mb-4">
              <ImageIcon className="w-4 h-4" />
              Premium Gallery
            </div>
            <h1 className="text-3xl md:text-5xl font-bold mb-4">
              Exclusive{" "}
              <span className="bg-gradient-to-r from-primary-500 to-primary-300 bg-clip-text text-transparent">
                Images
              </span>
            </h1>
            <p className="text-lg text-dark-300 mb-6">
              Browse our collection of high-quality images. Upgrade to unlock premium content.
            </p>
            <Link
              href="/upgrade"
              className="btn-primary inline-flex items-center gap-2 premium-glow"
            >
              <Crown className="w-5 h-5" />
              Unlock Premium
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-10 border-b border-dark-800">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-premium flex items-center justify-center">
                <ImageIcon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-sm font-semibold mb-1">High Resolution</h3>
              <p className="text-dark-400 text-xs">Crystal clear quality</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-premium flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-sm font-semibold mb-1">Exclusive Content</h3>
              <p className="text-dark-400 text-xs">Premium only access</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-premium flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-sm font-semibold mb-1">New Daily</h3>
              <p className="text-dark-400 text-xs">Fresh content added</p>
            </div>
          </div>
        </div>
      </section>

      {/* Image Grid Section */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold mb-2">
                Browse Images
              </h2>
              <p className="text-dark-400">
                Explore our collection of free and premium images
              </p>
            </div>
          </div>
          <ImageGrid />
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 border-t border-dark-800">
        <div className="container mx-auto px-4">
          <div className="max-w-xl mx-auto text-center">
            <Crown className="w-12 h-12 mx-auto mb-4 text-primary-500" />
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              Want Full Access?
            </h2>
            <p className="text-dark-300 mb-6">
              Unlock all premium images with a single payment.
            </p>
            <Link
              href="/upgrade"
              className="btn-primary inline-flex items-center gap-2 premium-glow"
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
