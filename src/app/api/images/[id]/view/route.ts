import { createAdminClient } from "@/lib/supabase/admin";
import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  getClientIdentifier,
  getRateLimitHeaders,
  RATE_LIMITS,
  isValidUUID,
} from "@/lib/security";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate image ID
    if (!id) {
      return NextResponse.json({ error: "Image ID required" }, { status: 400 });
    }

    if (!isValidUUID(id)) {
      return NextResponse.json(
        { error: "Invalid image ID format" },
        { status: 400 }
      );
    }

    // Rate limiting to prevent view count manipulation
    const identifier = getClientIdentifier(request);
    const rateLimitResult = checkRateLimit(
      `${identifier}:image:${id}:view`,
      RATE_LIMITS.views
    );

    if (!rateLimitResult.success) {
      // Silently succeed to not reveal rate limiting to potential attackers
      // but don't actually increment the view count
      return NextResponse.json({ success: true });
    }

    const supabase = createAdminClient();

    // Increment view count using raw SQL for atomic operation
    const { error } = await supabase.rpc("increment_image_views", {
      image_id: id,
    });

    if (error) {
      // If the function doesn't exist, fall back to regular update
      if (error.code === "42883") {
        // Function not found, use regular update
        const { data: image } = await supabase
          .from("images")
          .select("views")
          .eq("id", id)
          .single();

        if (image) {
          await supabase
            .from("images")
            .update({ views: (image.views || 0) + 1 })
            .eq("id", id);
        }
      } else {
        console.error("Error incrementing views:", error.message);
        return NextResponse.json(
          { error: "Failed to increment views" },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      { success: true },
      { headers: getRateLimitHeaders(rateLimitResult) }
    );
  } catch (error) {
    console.error("View increment error:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
