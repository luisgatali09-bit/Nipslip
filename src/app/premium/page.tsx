"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { VideoCard } from "@/components/video/VideoCard";
import { Video } from "@/types/database";
import { Crown, Loader2, Lock } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getPremiumVideos } from "@/lib/videos";

export default function PremiumPage() {
  const { profile, loading: authLoading } = useAuth();
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchVideos() {
      try {
        const data = await getPremiumVideos();
        setVideos(data);
      } catch (error) {
        console.error("Error fetching premium videos:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchVideos();
  }, []);

  // Show loading state
  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-primary-500 animate-spin" />
          <p className="text-dark-400">Loading premium content...</p>
        </div>
      </div>
    );
  }

  // Not premium - show upgrade prompt
  if (!profile?.is_premium) {
    return (
      <div className="min-h-screen py-20 px-4">
        <div className="container mx-auto max-w-2xl text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-dark-800 border-2 border-primary-500 flex items-center justify-center">
            <Lock className="w-10 h-10 text-primary-500" />
          </div>
          <h1 className="text-3xl font-bold mb-4">Premium Content</h1>
          <p className="text-dark-400 text-lg mb-8">
            Upgrade to Premium to access our exclusive collection of
            in-depth tutorials and masterclasses.
          </p>
          <Link
            href="/upgrade"
            className="btn-primary inline-flex items-center gap-2 text-lg px-8 py-3 premium-glow"
          >
            <Crown className="w-5 h-5" />
            Upgrade Now
          </Link>

          {/* Preview of premium videos (blurred) */}
          <div className="mt-16">
            <h2 className="text-xl font-semibold mb-6 text-left">
              What You&apos;ll Get
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {videos.slice(0, 4).map((video) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Premium user - show all premium videos
  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-premium flex items-center justify-center premium-glow">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Premium Content</h1>
              <p className="text-dark-400">Exclusive videos just for you</p>
            </div>
          </div>
        </div>

        {/* Video Grid */}
        {videos.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-dark-400">No premium videos available yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {videos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
