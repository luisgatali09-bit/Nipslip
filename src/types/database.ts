export interface Profile {
  id: string;
  email: string;
  is_premium: boolean;
  is_admin: boolean;
  is_banned: boolean;
  stripe_customer_id?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Video {
  id: string;
  title: string;
  description?: string | null;
  url: string;
  embed_url?: string | null;
  thumbnail_url: string;
  blurred_thumbnail_url?: string | null;
  is_premium: boolean;
  duration?: number | null;
  views?: number | null;
  created_at: string;
}

export interface Image {
  id: string;
  title: string;
  description?: string | null;
  url: string;
  thumbnail_url: string;
  blurred_thumbnail_url?: string | null;
  is_premium: boolean;
  views?: number | null;
  created_at: string;
}

export interface Comment {
  id: string;
  user_id: string;
  video_id?: string | null;
  image_id?: string | null;
  content: string;
  created_at: string;
  updated_at: string;
  user_email?: string;
}

// Supabase Database type definition
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: {
          id: string;
          email: string;
          is_premium?: boolean;
          is_admin?: boolean;
          is_banned?: boolean;
          stripe_customer_id?: string | null;
        };
        Update: {
          id?: string;
          email?: string;
          is_premium?: boolean;
          is_admin?: boolean;
          is_banned?: boolean;
          stripe_customer_id?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      videos: {
        Row: Video;
        Insert: {
          title: string;
          description?: string | null;
          url: string;
          embed_url?: string | null;
          thumbnail_url: string;
          blurred_thumbnail_url?: string | null;
          is_premium?: boolean;
          duration?: number | null;
        };
        Update: {
          title?: string;
          description?: string | null;
          url?: string;
          embed_url?: string | null;
          thumbnail_url?: string;
          blurred_thumbnail_url?: string | null;
          is_premium?: boolean;
          duration?: number | null;
          views?: number | null;
        };
        Relationships: [];
      };
      images: {
        Row: Image;
        Insert: {
          title: string;
          description?: string | null;
          url: string;
          thumbnail_url: string;
          blurred_thumbnail_url?: string | null;
          is_premium?: boolean;
        };
        Update: {
          title?: string;
          description?: string | null;
          url?: string;
          thumbnail_url?: string;
          blurred_thumbnail_url?: string | null;
          is_premium?: boolean;
          views?: number | null;
        };
        Relationships: [];
      };
      comments: {
        Row: Comment;
        Insert: {
          user_id: string;
          video_id?: string | null;
          image_id?: string | null;
          content: string;
        };
        Update: {
          user_id?: string;
          video_id?: string | null;
          image_id?: string | null;
          content?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      get_video_url: {
        Args: { video_id: string };
        Returns: string | null;
      };
      get_comments_with_user: {
        Args: { p_video_id: string | null; p_image_id: string | null };
        Returns: Comment[];
      };
      increment_video_views: {
        Args: { video_id: string };
        Returns: undefined;
      };
      increment_image_views: {
        Args: { image_id: string };
        Returns: undefined;
      };
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
