"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { Image } from "@/types/database";
import { Crown, Lock, ArrowLeft, Download, Eye } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ImageViewTracker } from "@/components/image/ImageViewTracker";
import { CommentSection } from "@/components/comments";
import { ProtectedImage } from "@/components/image/ProtectedImage";

export default function ViewPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { user, profile, loading: authLoading } = useAuth();
  const [image, setImage] = useState<Image | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchImage() {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("images")
        .select("*")
        .eq("id", id)
        .single();

      if (error || !data) {
        router.push("/images");
        return;
      }

      setImage(data);
      setLoading(false);
    }

    if (id) {
      fetchImage();
    }
  }, [id, router]);

  // Show minimal loading state
  if (loading || !image) {
    return (
      <div className="min-h-screen py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="animate-pulse">
            <div className="h-6 w-32 bg-dark-800 rounded mb-8" />
            <div className="aspect-[4/3] bg-dark-800 rounded-xl mb-6" />
            <div className="card p-6">
              <div className="h-8 w-2/3 bg-dark-800 rounded mb-4" />
              <div className="h-4 w-1/3 bg-dark-800 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isPremium = image.is_premium;
  const hasAccess = !isPremium || profile?.is_premium;
  const isPremiumUser = profile?.is_premium ?? false;

  // No access - show upgrade prompt
  if (!hasAccess && !authLoading) {
    return (
      <div className="min-h-screen py-12 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Back Button */}
          <Link
            href="/images"
            className="inline-flex items-center gap-2 text-dark-400 hover:text-white mb-8 transition-smooth"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Images
          </Link>

          {/* Locked Content */}
          <div className="card overflow-hidden">
            {/* Heavily Blurred Image - gives hint of content */}
            <div className="relative aspect-[4/3] overflow-hidden">
              <div
                className="absolute inset-0 bg-cover bg-center scale-110"
                style={{
                  backgroundImage: `url(${image.thumbnail_url})`,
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
                    ? "Sign in to unlock this premium image"
                    : "Upgrade to Premium to view this image"}
                </p>
                <Link
                  href={!user ? "/login" : "/upgrade"}
                  className="btn-primary flex items-center gap-2 text-lg px-8 py-3 mt-2 shadow-lg"
                >
                  <Crown className="w-5 h-5" />
                  {!user ? "Sign In" : "Upgrade to View"}
                </Link>
              </div>
            </div>

            {/* Image Info */}
            <div className="p-6">
              <h1 className="text-2xl font-bold mb-2">{image.title}</h1>
              {image.description && (
                <p className="text-dark-400">{image.description}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Has access - show full image
  return (
    <div className="min-h-screen py-12 px-4">
      {/* Track view when page loads */}
      <ImageViewTracker imageId={id} />

      <div className="container mx-auto max-w-6xl">
        {/* Back Button */}
        <Link
          href="/images"
          className="inline-flex items-center gap-2 text-dark-400 hover:text-white mb-8 transition-smooth"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Images
        </Link>

        {/* Full Image - Protected */}
        <div className="card overflow-hidden mb-6">
          <ProtectedImage
            src={image.url}
            alt={image.title}
            isPremiumUser={isPremiumUser}
          />
        </div>

        {/* Image Info */}
        <div className="card p-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-2">{image.title}</h1>
              <div className="flex items-center gap-3 text-sm text-dark-400">
                {image.views != null && (
                  <>
                    <span className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      {image.views.toLocaleString()} views
                    </span>
                    <span>•</span>
                  </>
                )}
                <span>
                  {new Date(image.created_at).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {image.is_premium && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-premium rounded-full text-white text-sm font-semibold">
                  <Crown className="w-4 h-4" />
                  Premium
                </div>
              )}
              {isPremiumUser ? (
                <a
                  href={image.url}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download
                </a>
              ) : (
                <Link
                  href="/upgrade"
                  className="btn-secondary flex items-center gap-2 group"
                  title="Upgrade to Premium to download"
                >
                  <Lock className="w-4 h-4 group-hover:hidden" />
                  <Download className="w-4 h-4 hidden group-hover:block" />
                  <span className="hidden sm:inline">Premium Only</span>
                  <span className="sm:hidden">Upgrade</span>
                </Link>
              )}
            </div>
          </div>
          {image.description && (
            <p className="text-dark-300 leading-relaxed">{image.description}</p>
          )}
        </div>

        {/* Comments Section */}
        <div className="card p-6">
          <CommentSection imageId={id} />
        </div>
      </div>
    </div>
  );
}
