"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { Video } from "@/types/database";
import { Crown, Lock, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ViewTracker } from "@/components/video/ViewTracker";
import { VideoPlayer } from "@/components/video/VideoPlayer";
import { CommentSection } from "@/components/comments";

export default function WatchPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { user, profile, loading: authLoading } = useAuth();
  const [video, setVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchVideo() {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("videos")
        .select("*")
        .eq("id", id)
        .single();

      if (error || !data) {
        router.push("/");
        return;
      }

      setVideo(data);
      setLoading(false);
    }

    if (id) {
      fetchVideo();
    }
  }, [id, router]);

  // Show minimal loading state
  if (loading || !video) {
    return (
      <div className="min-h-screen py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="animate-pulse">
            <div className="h-6 w-32 bg-dark-800 rounded mb-8" />
            <div className="aspect-video bg-dark-800 rounded-xl mb-6" />
            <div className="card p-6">
              <div className="h-8 w-2/3 bg-dark-800 rounded mb-4" />
              <div className="h-4 w-1/3 bg-dark-800 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isPremium = video.is_premium;
  const hasAccess = !isPremium || profile?.is_premium;

  // No access - show upgrade prompt
  if (!hasAccess && !authLoading) {
    return (
      <div className="min-h-screen py-12 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Back Button */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-dark-400 hover:text-white mb-8 transition-smooth"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Browse
          </Link>

          {/* Locked Content */}
          <div className="card overflow-hidden">
            {/* Heavily Blurred Thumbnail - gives hint of content */}
            <div className="relative aspect-video overflow-hidden">
              <div
                className="absolute inset-0 bg-cover bg-center scale-110"
                style={{
                  backgroundImage: `url(${video.thumbnail_url})`,
                  filter: "blur(30px) brightness(0.7)",
                }}
              />
              <div className="absolute inset-0 bg-dark-950/40" />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                <div className="w-20 h-20 rounded-full bg-dark-950/60 backdrop-blur-md flex items-center justify-center border-2 border-primary-500 shadow-lg shadow-primary-500/20">
                  <Lock className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white drop-shadow-lg">
                  Premium Content
                </h2>
                <p className="text-white/90 text-center max-w-md px-4 drop-shadow-md">
                  {!user
                    ? "Sign in to unlock this premium video"
                    : "Upgrade to Premium to watch this video"}
                </p>
                <Link
                  href={!user ? "/login" : "/upgrade"}
                  className="btn-primary flex items-center gap-2 text-lg px-8 py-3 mt-2 shadow-lg"
                >
                  <Crown className="w-5 h-5" />
                  {!user ? "Sign In" : "Upgrade to Watch"}
                </Link>
              </div>
            </div>

            {/* Video Info */}
            <div className="p-6">
              <h1 className="text-2xl font-bold mb-2">{video.title}</h1>
              {video.description && (
                <p className="text-dark-400">{video.description}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Has access - show video player
  return (
    <div className="min-h-screen py-12 px-4">
      {/* Track view when page loads */}
      <ViewTracker videoId={id} />

      <div className="container mx-auto max-w-6xl">
        {/* Back Button */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-dark-400 hover:text-white mb-8 transition-smooth"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Browse
        </Link>

        {/* Video Player */}
        <div className="card overflow-hidden mb-6">
          <VideoPlayer
            url={video.url}
            embedUrl={video.embed_url ?? undefined}
            poster={video.thumbnail_url}
            title={video.title}
          />
        </div>

        {/* Video Info */}
        <div className="card p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h1 className="text-2xl font-bold mb-2">{video.title}</h1>
              <div className="flex items-center gap-3 text-sm text-dark-400">
                {video.views && <span>{video.views.toLocaleString()} views</span>}
                <span>•</span>
                <span>
                  {new Date(video.created_at).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
            {video.is_premium && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-premium rounded-full text-white text-sm font-semibold">
                <Crown className="w-4 h-4" />
                Premium
              </div>
            )}
          </div>
          {video.description && (
            <p className="text-dark-300 leading-relaxed">{video.description}</p>
          )}
        </div>

        {/* Comments Section */}
        <div className="card p-6">
          <CommentSection videoId={id} />
        </div>
      </div>
    </div>
  );
}
