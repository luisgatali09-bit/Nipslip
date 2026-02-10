"use client";

import { useEffect } from "react";

interface ViewTrackerProps {
  videoId: string;
}

export function ViewTracker({ videoId }: ViewTrackerProps) {
  useEffect(() => {
    // Increment view count when component mounts
    const incrementView = async () => {
      try {
        await fetch(`/api/videos/${videoId}/view`, {
          method: "POST",
        });
      } catch (error) {
        // Silently fail - view tracking shouldn't break the page
        console.error("Failed to track view:", error);
      }
    };

    incrementView();
  }, [videoId]);

  // This component doesn't render anything
  return null;
}
