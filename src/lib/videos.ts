import { createClient } from "@/lib/supabase/client";
import { Video } from "@/types/database";

// Client-side function to fetch videos
export async function getVideos(): Promise<Video[]> {
  const supabase = createClient();

  // Fetch videos - RLS will handle URL access based on user's premium status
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

// Get a single video by ID
export async function getVideoById(id: string): Promise<Video | null> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("videos")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      // No rows returned
      return null;
    }
    console.error("Error fetching video:", error);
    throw error;
  }

  return data;
}

// Fetch only free videos (for non-authenticated users)
export async function getFreeVideos(): Promise<Video[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("videos")
    .select("*")
    .eq("is_premium", false)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching free videos:", error);
    throw error;
  }

  return data || [];
}

// Fetch only premium videos
export async function getPremiumVideos(): Promise<Video[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("videos")
    .select("*")
    .eq("is_premium", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching premium videos:", error);
    throw error;
  }

  return data || [];
}
