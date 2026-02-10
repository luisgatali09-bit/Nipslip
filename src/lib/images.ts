import { createClient } from "@/lib/supabase/client";
import { Image } from "@/types/database";

// Client-side function to fetch images
export async function getImages(): Promise<Image[]> {
  const supabase = createClient();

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

// Get a single image by ID
export async function getImageById(id: string): Promise<Image | null> {
  const supabase = createClient();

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

// Fetch only free images
export async function getFreeImages(): Promise<Image[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("images")
    .select("*")
    .eq("is_premium", false)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching free images:", error);
    throw error;
  }

  return data || [];
}

// Fetch only premium images
export async function getPremiumImages(): Promise<Image[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("images")
    .select("*")
    .eq("is_premium", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching premium images:", error);
    throw error;
  }

  return data || [];
}
