import { createClient } from "@/lib/supabase/server";
import { Video } from "@/types/database";

// Server-side function to fetch videos with user context
export async function getVideosServer(): Promise<Video[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("videos")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching videos:", error);
    throw error;
  }

  return data || [];
}

// Server-side function to get a single video
export async function getVideoByIdServer(id: string): Promise<Video | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("videos")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      return null;
    }
    console.error("Error fetching video:", error);
    throw error;
  }

  return data;
}

// Server-side function to check if user has access to a video
export async function checkVideoAccess(videoId: string): Promise<{
  hasAccess: boolean;
  video: Video | null;
  reason?: string;
}> {
  const supabase = await createClient();

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Get video
  const { data: video, error } = await supabase
    .from("videos")
    .select("*")
    .eq("id", videoId)
    .single();

  if (error || !video) {
    return { hasAccess: false, video: null, reason: "Video not found" };
  }

  // Free videos are accessible to everyone
  if (!video.is_premium) {
    return { hasAccess: true, video };
  }

  // Premium videos require authentication and premium status
  if (!user) {
    return { hasAccess: false, video, reason: "Authentication required" };
  }

  // Check user's premium status
  const { data: profile } = await supabase
    .from("profiles")
    .select("is_premium")
    .eq("id", user.id)
    .single();

  if (!profile?.is_premium) {
    return { hasAccess: false, video, reason: "Premium subscription required" };
  }

  return { hasAccess: true, video };
}
