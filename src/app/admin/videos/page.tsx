"use client";

import { createClient } from "@/lib/supabase/client";
import { Video } from "@/types/database";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Crown,
  Search,
  X,
  Link as LinkIcon,
  Code,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

type VideoSourceType = "url" | "embed";

interface VideoFormData {
  title: string;
  description: string;
  url: string;
  embed_url: string;
  thumbnail_url: string;
  blurred_thumbnail_url: string;
  is_premium: boolean;
  duration: number;
  source_type: VideoSourceType;
}

const defaultFormData: VideoFormData = {
  title: "",
  description: "",
  url: "",
  embed_url: "",
  thumbnail_url: "",
  blurred_thumbnail_url: "",
  is_premium: false,
  duration: 0,
  source_type: "url",
};

export default function AdminVideos() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);
  const [formData, setFormData] = useState<VideoFormData>(defaultFormData);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    fetchVideos();
  }, []);

  async function fetchVideos() {
    const { data, error } = await supabase
      .from("videos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching videos:", error);
    } else {
      setVideos(data || []);
    }
    setLoading(false);
  }

  const filteredVideos = videos.filter(
    (video) =>
      video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      video.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  function openAddModal() {
    setEditingVideo(null);
    setFormData(defaultFormData);
    setShowModal(true);
  }

  function openEditModal(video: Video) {
    setEditingVideo(video);
    setFormData({
      title: video.title,
      description: video.description || "",
      url: video.url,
      embed_url: video.embed_url || "",
      thumbnail_url: video.thumbnail_url,
      blurred_thumbnail_url: video.blurred_thumbnail_url || "",
      is_premium: video.is_premium,
      duration: video.duration || 0,
      source_type: video.embed_url ? "embed" : "url",
    });
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setEditingVideo(null);
    setFormData(defaultFormData);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    // Determine the video URL based on source type
    const videoUrl = formData.source_type === "embed"
      ? formData.thumbnail_url // Use thumbnail as placeholder URL for embed videos
      : formData.url;

    const videoData = {
      title: formData.title,
      description: formData.description || null,
      url: videoUrl,
      embed_url: formData.source_type === "embed" ? formData.embed_url : null,
      thumbnail_url: formData.thumbnail_url,
      blurred_thumbnail_url: formData.blurred_thumbnail_url || null,
      is_premium: formData.is_premium,
      duration: formData.duration || null,
    };

    try {
      if (editingVideo) {
        // Update existing video
        const { error } = await supabase
          .from("videos")
          .update(videoData)
          .eq("id", editingVideo.id);

        if (error) throw error;
      } else {
        // Create new video
        const { error } = await supabase.from("videos").insert(videoData);

        if (error) throw error;
      }

      await fetchVideos();
      closeModal();
    } catch (error) {
      console.error("Error saving video:", error);
      alert("Failed to save video. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(videoId: string) {
    if (!confirm("Are you sure you want to delete this video?")) return;

    setDeleting(videoId);
    try {
      const { error } = await supabase
        .from("videos")
        .delete()
        .eq("id", videoId);

      if (error) throw error;
      await fetchVideos();
    } catch (error) {
      console.error("Error deleting video:", error);
      alert("Failed to delete video. Please try again.");
    } finally {
      setDeleting(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Videos</h1>
          <p className="text-dark-400">Manage your video content</p>
        </div>
        <button onClick={openAddModal} className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Add Video
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search videos..."
          className="w-full pl-10 pr-4 py-2.5 bg-dark-800 border border-dark-700 rounded-lg text-white placeholder-dark-500 focus:outline-none focus:border-primary-500/50"
        />
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {filteredVideos.map((video) => (
          <div key={video.id} className="card p-4">
            <div className="flex gap-3">
              <div className="relative w-24 h-16 rounded overflow-hidden flex-shrink-0">
                <Image
                  src={video.thumbnail_url}
                  alt={video.title}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-white truncate">{video.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  {video.is_premium ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary-500/20 text-primary-500 rounded text-xs font-medium">
                      <Crown className="w-3 h-3" />
                      Premium
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-500/20 text-green-500 rounded text-xs font-medium">
                      Free
                    </span>
                  )}
                  <span className="text-dark-500 text-xs">
                    {video.views?.toLocaleString() || 0} views
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-dark-800">
              <button
                onClick={() => openEditModal(video)}
                className="flex items-center gap-2 px-3 py-1.5 text-dark-400 hover:text-white hover:bg-dark-700 rounded transition-smooth text-sm"
              >
                <Pencil className="w-4 h-4" />
                Edit
              </button>
              <button
                onClick={() => handleDelete(video.id)}
                disabled={deleting === video.id}
                className="flex items-center gap-2 px-3 py-1.5 text-dark-400 hover:text-red-500 hover:bg-red-500/10 rounded transition-smooth disabled:opacity-50 text-sm"
              >
                {deleting === video.id ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                Delete
              </button>
            </div>
          </div>
        ))}
        {filteredVideos.length === 0 && (
          <div className="p-8 text-center text-dark-400">
            {searchQuery ? "No videos match your search." : "No videos yet."}
          </div>
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-dark-900 border-b border-dark-700">
              <tr>
                <th className="text-left p-4 text-dark-400 font-medium">Video</th>
                <th className="text-left p-4 text-dark-400 font-medium">Type</th>
                <th className="text-left p-4 text-dark-400 font-medium">Duration</th>
                <th className="text-left p-4 text-dark-400 font-medium">Views</th>
                <th className="text-left p-4 text-dark-400 font-medium">Created</th>
                <th className="text-right p-4 text-dark-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-800">
              {filteredVideos.map((video) => (
                <tr key={video.id} className="hover:bg-dark-800/50">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="relative w-20 h-12 rounded overflow-hidden flex-shrink-0">
                        <Image
                          src={video.thumbnail_url}
                          alt={video.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-white truncate max-w-xs">
                          {video.title}
                        </p>
                        <p className="text-dark-500 text-sm truncate max-w-xs">
                          {video.description || "No description"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    {video.is_premium ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary-500/20 text-primary-500 rounded text-xs font-medium">
                        <Crown className="w-3 h-3" />
                        Premium
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-500/20 text-green-500 rounded text-xs font-medium">
                        Free
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-dark-400">
                    {video.duration
                      ? `${Math.floor(video.duration / 60)}:${(video.duration % 60)
                          .toString()
                          .padStart(2, "0")}`
                      : "-"}
                  </td>
                  <td className="p-4 text-dark-400">
                    {video.views?.toLocaleString() || 0}
                  </td>
                  <td className="p-4 text-dark-400">
                    {new Date(video.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEditModal(video)}
                        className="p-2 text-dark-400 hover:text-white hover:bg-dark-700 rounded transition-smooth"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(video.id)}
                        disabled={deleting === video.id}
                        className="p-2 text-dark-400 hover:text-red-500 hover:bg-red-500/10 rounded transition-smooth disabled:opacity-50"
                        title="Delete"
                      >
                        {deleting === video.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredVideos.length === 0 && (
          <div className="p-8 text-center text-dark-400">
            {searchQuery ? "No videos match your search." : "No videos yet."}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-dark-950/80 backdrop-blur-sm"
            onClick={closeModal}
          />
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto card p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">
                {editingVideo ? "Edit Video" : "Add New Video"}
              </h2>
              <button
                onClick={closeModal}
                className="p-2 text-dark-400 hover:text-white rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="input-field min-h-[100px]"
                  rows={3}
                />
              </div>

              {/* Video Source Type Toggle */}
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Video Source
                </label>
                <div className="flex gap-2 p-1 bg-dark-800 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, source_type: "url" })}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md transition-smooth ${
                      formData.source_type === "url"
                        ? "bg-primary-600 text-white"
                        : "text-dark-400 hover:text-white"
                    }`}
                  >
                    <LinkIcon className="w-4 h-4" />
                    Direct URL
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, source_type: "embed" })}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md transition-smooth ${
                      formData.source_type === "embed"
                        ? "bg-primary-600 text-white"
                        : "text-dark-400 hover:text-white"
                    }`}
                  >
                    <Code className="w-4 h-4" />
                    Embed/Iframe
                  </button>
                </div>
              </div>

              {/* Direct URL Input */}
              {formData.source_type === "url" && (
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Video URL *
                  </label>
                  <input
                    type="url"
                    value={formData.url}
                    onChange={(e) =>
                      setFormData({ ...formData, url: e.target.value })
                    }
                    className="input-field"
                    placeholder="https://example.com/video.mp4"
                    required={formData.source_type === "url"}
                  />
                  <p className="text-dark-500 text-xs mt-1">
                    Direct link to video file (MP4, WebM) or streaming URL
                  </p>
                </div>
              )}

              {/* Embed URL Input */}
              {formData.source_type === "embed" && (
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Embed URL *
                  </label>
                  <input
                    type="url"
                    value={formData.embed_url}
                    onChange={(e) =>
                      setFormData({ ...formData, embed_url: e.target.value })
                    }
                    className="input-field"
                    placeholder="https://www.youtube.com/embed/VIDEO_ID"
                    required={formData.source_type === "embed"}
                  />
                  <p className="text-dark-500 text-xs mt-1">
                    Embed URL from YouTube, Vimeo, or other video platforms. Use the embed/iframe URL, not the regular watch URL.
                  </p>
                  <div className="mt-2 p-3 bg-dark-800/50 rounded-lg text-xs text-dark-400">
                    <p className="font-medium text-dark-300 mb-1">Examples:</p>
                    <p>YouTube: https://www.youtube.com/embed/VIDEO_ID</p>
                    <p>Vimeo: https://player.vimeo.com/video/VIDEO_ID</p>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Thumbnail URL *
                </label>
                <input
                  type="url"
                  value={formData.thumbnail_url}
                  onChange={(e) =>
                    setFormData({ ...formData, thumbnail_url: e.target.value })
                  }
                  className="input-field"
                  placeholder="https://..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Blurred Thumbnail URL (for premium)
                </label>
                <input
                  type="url"
                  value={formData.blurred_thumbnail_url}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      blurred_thumbnail_url: e.target.value,
                    })
                  }
                  className="input-field"
                  placeholder="https://..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Duration (seconds)
                  </label>
                  <input
                    type="number"
                    value={formData.duration || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        duration: parseInt(e.target.value) || 0,
                      })
                    }
                    className="input-field"
                    min="0"
                  />
                </div>

                <div className="flex items-end">
                  <label className="flex items-center gap-3 p-3 bg-dark-800 rounded-lg cursor-pointer w-full">
                    <input
                      type="checkbox"
                      checked={formData.is_premium}
                      onChange={(e) =>
                        setFormData({ ...formData, is_premium: e.target.checked })
                      }
                      className="w-5 h-5 rounded border-dark-600 text-primary-500 focus:ring-primary-500 focus:ring-offset-dark-800"
                    />
                    <div className="flex items-center gap-2">
                      <Crown className="w-4 h-4 text-primary-500" />
                      <span>Premium Content</span>
                    </div>
                  </label>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Saving...
                    </>
                  ) : editingVideo ? (
                    "Update Video"
                  ) : (
                    "Add Video"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
