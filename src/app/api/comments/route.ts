import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  getClientIdentifier,
  getRateLimitHeaders,
  RATE_LIMITS,
  csrfProtection,
  isValidUUID,
  validateString,
  sanitizeComment,
} from "@/lib/security";

// GET comments for a video or image
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const videoId = searchParams.get("video_id");
    const imageId = searchParams.get("image_id");

    // Validate that at least one ID is provided
    if (!videoId && !imageId) {
      return NextResponse.json(
        { error: "video_id or image_id required" },
        { status: 400 }
      );
    }

    // Validate UUID format
    if (videoId && !isValidUUID(videoId)) {
      return NextResponse.json(
        { error: "Invalid video_id format" },
        { status: 400 }
      );
    }

    if (imageId && !isValidUUID(imageId)) {
      return NextResponse.json(
        { error: "Invalid image_id format" },
        { status: 400 }
      );
    }

    // Rate limiting for read operations
    const identifier = getClientIdentifier(request);
    const rateLimitResult = checkRateLimit(
      `${identifier}:comments:get`,
      RATE_LIMITS.read
    );

    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        {
          status: 429,
          headers: getRateLimitHeaders(rateLimitResult),
        }
      );
    }

    const supabase = await createClient();

    // Try to use the function first, fallback to regular query
    const { data, error } = await supabase.rpc("get_comments_with_user", {
      p_video_id: videoId || null,
      p_image_id: imageId || null,
    });

    if (error) {
      // Fallback: query without user email if function doesn't exist
      if (error.code === "42883") {
        let query = supabase
          .from("comments")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100); // Add pagination limit

        if (videoId) {
          query = query.eq("video_id", videoId);
        } else if (imageId) {
          query = query.eq("image_id", imageId);
        }

        const { data: fallbackData, error: fallbackError } = await query;

        if (fallbackError) {
          console.error("Error fetching comments:", fallbackError.message);
          return NextResponse.json(
            { error: "Failed to fetch comments" },
            { status: 500 }
          );
        }

        return NextResponse.json(
          { comments: fallbackData || [] },
          { headers: getRateLimitHeaders(rateLimitResult) }
        );
      }

      console.error("Error fetching comments:", error.message);
      return NextResponse.json(
        { error: "Failed to fetch comments" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { comments: data || [] },
      { headers: getRateLimitHeaders(rateLimitResult) }
    );
  } catch (error) {
    console.error("Comments fetch error:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST a new comment
export async function POST(request: NextRequest) {
  try {
    // CSRF protection
    const csrfError = await csrfProtection(request);
    if (csrfError) {
      return csrfError;
    }

    const supabase = await createClient();

    // Check if user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "You must be logged in to comment" },
        { status: 401 }
      );
    }

    // Rate limiting
    const identifier = getClientIdentifier(request, user.id);
    const rateLimitResult = checkRateLimit(
      `${identifier}:comments:post`,
      RATE_LIMITS.comments
    );

    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Too many comments. Please slow down." },
        {
          status: 429,
          headers: getRateLimitHeaders(rateLimitResult),
        }
      );
    }

    // Parse request body
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }

    const { video_id, image_id, content } = body;

    // Validate content with strict validation
    const contentValidation = validateString(content, {
      minLength: 1,
      maxLength: 1000,
      required: true,
    });

    if (!contentValidation.valid) {
      return NextResponse.json(
        { error: contentValidation.error },
        { status: 400 }
      );
    }

    // Sanitize content to prevent XSS
    const sanitizedContent = sanitizeComment(contentValidation.data!);

    if (sanitizedContent.length === 0) {
      return NextResponse.json(
        { error: "Comment cannot be empty" },
        { status: 400 }
      );
    }

    // Validate target IDs
    if (!video_id && !image_id) {
      return NextResponse.json(
        { error: "video_id or image_id required" },
        { status: 400 }
      );
    }

    if (video_id && image_id) {
      return NextResponse.json(
        { error: "Cannot comment on both video and image" },
        { status: 400 }
      );
    }

    if (video_id && !isValidUUID(video_id)) {
      return NextResponse.json(
        { error: "Invalid video_id format" },
        { status: 400 }
      );
    }

    if (image_id && !isValidUUID(image_id)) {
      return NextResponse.json(
        { error: "Invalid image_id format" },
        { status: 400 }
      );
    }

    // Insert comment
    const { data, error } = await supabase
      .from("comments")
      .insert({
        user_id: user.id,
        video_id: video_id || null,
        image_id: image_id || null,
        content: sanitizedContent,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating comment:", error.message);
      return NextResponse.json(
        { error: "Failed to create comment" },
        { status: 500 }
      );
    }

    // Return comment with user email
    return NextResponse.json(
      {
        comment: {
          ...data,
          user_email: user.email,
        },
      },
      { headers: getRateLimitHeaders(rateLimitResult) }
    );
  } catch (error) {
    console.error("Comment creation error:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE a comment
export async function DELETE(request: NextRequest) {
  try {
    // CSRF protection
    const csrfError = await csrfProtection(request);
    if (csrfError) {
      return csrfError;
    }

    const { searchParams } = new URL(request.url);
    const commentId = searchParams.get("id");

    // Validate comment ID
    if (!commentId) {
      return NextResponse.json(
        { error: "Comment ID required" },
        { status: 400 }
      );
    }

    if (!isValidUUID(commentId)) {
      return NextResponse.json(
        { error: "Invalid comment ID format" },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Check if user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "You must be logged in to delete comments" },
        { status: 401 }
      );
    }

    // Rate limiting
    const identifier = getClientIdentifier(request, user.id);
    const rateLimitResult = checkRateLimit(
      `${identifier}:comments:delete`,
      RATE_LIMITS.api
    );

    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        {
          status: 429,
          headers: getRateLimitHeaders(rateLimitResult),
        }
      );
    }

    // Delete comment (RLS will ensure user can only delete their own or admin can delete any)
    const { error } = await supabase
      .from("comments")
      .delete()
      .eq("id", commentId);

    if (error) {
      console.error("Error deleting comment:", error.message);
      return NextResponse.json(
        { error: "Failed to delete comment" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true },
      { headers: getRateLimitHeaders(rateLimitResult) }
    );
  } catch (error) {
    console.error("Comment deletion error:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
