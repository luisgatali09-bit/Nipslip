"use client";

import { useEffect } from "react";

interface ImageViewTrackerProps {
  imageId: string;
}

export function ImageViewTracker({ imageId }: ImageViewTrackerProps) {
  useEffect(() => {
    // Increment view count when component mounts
    const incrementView = async () => {
      try {
        await fetch(`/api/images/${imageId}/view`, {
          method: "POST",
        });
      } catch (error) {
        // Silently fail - view tracking shouldn't break the page
        console.error("Failed to track view:", error);
      }
    };

    incrementView();
  }, [imageId]);

  // This component doesn't render anything
  return null;
}
