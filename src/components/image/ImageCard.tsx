"use client";

import { Image as ImageType } from "@/types/database";
import { Crown, Lock, Eye } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";

interface ImageCardProps {
  image: ImageType;
}

export function ImageCard({ image }: ImageCardProps) {
  const { profile, user } = useAuth();

  const isPremium = image.is_premium;
  const hasAccess = !isPremium || profile?.is_premium;

  // Format view count with commas
  const formatViews = (views?: number) => {
    if (!views) return "0 views";
    return `${views.toLocaleString()} views`;
  };

  return (
    <div className="card transition-smooth group overflow-hidden">
      {/* Thumbnail Container */}
      <div className="relative aspect-[4/3] overflow-hidden">
        {/* Image */}
        <Image
          src={image.thumbnail_url}
          alt={image.title}
          fill
          className={`object-cover transition-smooth group-hover:scale-105 ${
            !hasAccess ? "blur-xl scale-110 brightness-75" : ""
          }`}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />

        {/* Dark overlay for locked content */}
        {!hasAccess && <div className="absolute inset-0 bg-dark-950/30 z-[5]" />}

        {/* Locked Overlay for Premium Content */}
        {!hasAccess && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 z-10">
            <div className="w-14 h-14 rounded-full bg-dark-950/60 backdrop-blur-md flex items-center justify-center border-2 border-primary-500 shadow-lg shadow-primary-500/20">
              <Lock className="w-7 h-7 text-white" />
            </div>
            <span className="text-white font-semibold text-base drop-shadow-lg">
              Premium
            </span>
            <Link
              href={user ? "/upgrade" : "/login"}
              className="btn-primary flex items-center gap-2 text-xs px-3 py-1.5 shadow-lg"
            >
              <Crown className="w-3.5 h-3.5" />
              {user ? "Upgrade" : "Sign In"}
            </Link>
          </div>
        )}

        {/* View Overlay (for accessible content) */}
        {hasAccess && (
          <Link
            href={`/view/${image.id}`}
            className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-smooth bg-dark-950/40 z-10"
          >
            <div className="w-14 h-14 rounded-full bg-primary-600 flex items-center justify-center transform scale-90 group-hover:scale-100 transition-smooth">
              <Eye className="w-7 h-7 text-white" />
            </div>
          </Link>
        )}

        {/* Premium Badge */}
        {isPremium && (
          <div className="absolute top-3 left-3 z-20">
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-gradient-premium rounded-full text-white text-xs font-semibold shadow-lg">
              <Crown className="w-3.5 h-3.5" />
              Premium
            </div>
          </div>
        )}
      </div>

      {/* Image Info */}
      <div className="p-4">
        <h3 className="font-semibold text-white mb-1 line-clamp-2 group-hover:text-primary-400 transition-smooth">
          {hasAccess ? (
            <Link href={`/view/${image.id}`}>{image.title}</Link>
          ) : (
            image.title
          )}
        </h3>
        {image.description && (
          <p className="text-dark-400 text-sm line-clamp-2 mb-2">
            {image.description}
          </p>
        )}
        <div className="flex items-center gap-3 text-xs text-dark-500">
          <span>{formatViews(image.views ?? undefined)}</span>
          <span>•</span>
          <span>
            {new Date(image.created_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </div>
      </div>
    </div>
  );
}
