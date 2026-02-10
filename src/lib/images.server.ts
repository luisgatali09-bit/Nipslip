import { createClient } from "@/lib/supabase/server";
import { Image } from "@/types/database";

// Server-side function to fetch images with user context
export async function getImagesServer(): Promise<Image[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("images")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching images:", error);
    throw error;
  }

  return data || [];
}

// Server-side function to get a single image
export async function getImageByIdServer(id: string): Promise<Image | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("images")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      return null;
    }
    console.error("Error fetching image:", error);
    throw error;
  }

  return data;
}

// Server-side function to check if user has access to an image
export async function checkImageAccess(imageId: string): Promise<{
  hasAccess: boolean;
  image: Image | null;
  reason?: string;
  isPremiumUser: boolean;
}> {
  const supabase = await createClient();

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Get image
  const { data: image, error } = await supabase
    .from("images")
    .select("*")
    .eq("id", imageId)
    .single();

  if (error || !image) {
    return { hasAccess: false, image: null, reason: "Image not found", isPremiumUser: false };
  }

  // Check user's premium status if authenticated
  let isPremiumUser = false;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_premium")
      .eq("id", user.id)
      .single();
    isPremiumUser = profile?.is_premium || false;
  }

  // Free images are accessible to everyone
  if (!image.is_premium) {
    return { hasAccess: true, image, isPremiumUser };
  }

  // Premium images require authentication and premium status
  if (!user) {
    return { hasAccess: false, image, reason: "Authentication required", isPremiumUser: false };
  }

  if (!isPremiumUser) {
    return { hasAccess: false, image, reason: "Premium subscription required", isPremiumUser: false };
  }

  return { hasAccess: true, image, isPremiumUser };
}
