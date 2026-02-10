"use client";

import { createClient } from "@/lib/supabase/client";
import { Image as ImageType } from "@/types/database";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Crown,
  Search,
  X,
  Upload,
  Link as LinkIcon,
  ImageIcon,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useState, useRef } from "react";

interface ImageFormData {
  title: string;
  description: string;
  url: string;
  thumbnail_url: string;
  blurred_thumbnail_url: string;
  is_premium: boolean;
}

const defaultFormData: ImageFormData = {
  title: "",
  description: "",
  url: "",
  thumbnail_url: "",
  blurred_thumbnail_url: "",
  is_premium: false,
};

export default function AdminImages() {
  const [images, setImages] = useState<ImageType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingImage, setEditingImage] = useState<ImageType | null>(null);
  const [formData, setFormData] = useState<ImageFormData>(defaultFormData);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [uploadMode, setUploadMode] = useState<"file" | "url">("file");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string>("");
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const supabase = createClient();

  useEffect(() => {
    fetchImages();
  }, []);

  async function fetchImages() {
    const { data, error } = await supabase
      .from("images")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching images:", error);
    } else {
      setImages(data || []);
    }
    setLoading(false);
  }

  const filteredImages = images.filter(
    (image) =>
      image.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      image.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  function openAddModal() {
    setEditingImage(null);
    setFormData(defaultFormData);
    setPreviewUrl("");
    setUploadMode("file");
    setShowModal(true);
  }

  function openEditModal(image: ImageType) {
    setEditingImage(image);
    setFormData({
      title: image.title,
      description: image.description || "",
      url: image.url,
      thumbnail_url: image.thumbnail_url,
      blurred_thumbnail_url: image.blurred_thumbnail_url || "",
      is_premium: image.is_premium,
    });
    setPreviewUrl(image.thumbnail_url);
    setUploadMode("url");
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setEditingImage(null);
    setFormData(defaultFormData);
    setPreviewUrl("");
    setUploadProgress("");
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert("File size must be less than 10MB");
      return;
    }

    setUploading(true);
    setUploadProgress("Uploading...");

    try {
      // Generate unique filename
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `uploads/${fileName}`;

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from("images")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (error) throw error;

      // Get public URL
      const { data: publicUrlData } = supabase.storage
        .from("images")
        .getPublicUrl(filePath);

      const imageUrl = publicUrlData.publicUrl;

      // Set both URL and thumbnail URL to the same (you can create thumbnails separately if needed)
      setFormData({
        ...formData,
        url: imageUrl,
        thumbnail_url: imageUrl,
      });
      setPreviewUrl(imageUrl);
      setUploadProgress("Upload complete!");

      // Auto-fill title from filename if empty
      if (!formData.title) {
        const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
        setFormData((prev) => ({
          ...prev,
          title: nameWithoutExt,
          url: imageUrl,
          thumbnail_url: imageUrl,
        }));
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      setUploadProgress("Upload failed. Please try again.");
      alert("Failed to upload image. Make sure the storage bucket is set up correctly.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    try {
      if (editingImage) {
        // Update existing image
        const { error } = await supabase
          .from("images")
          .update({
            title: formData.title,
            description: formData.description || null,
            url: formData.url,
            thumbnail_url: formData.thumbnail_url,
            blurred_thumbnail_url: formData.blurred_thumbnail_url || null,
            is_premium: formData.is_premium,
          })
          .eq("id", editingImage.id);

        if (error) throw error;
      } else {
        // Create new image
        const { error } = await supabase.from("images").insert({
          title: formData.title,
          description: formData.description || null,
          url: formData.url,
          thumbnail_url: formData.thumbnail_url,
          blurred_thumbnail_url: formData.blurred_thumbnail_url || null,
          is_premium: formData.is_premium,
        });

        if (error) throw error;
      }

      await fetchImages();
      closeModal();
    } catch (error) {
      console.error("Error saving image:", error);
      alert("Failed to save image. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(imageId: string) {
    if (!confirm("Are you sure you want to delete this image?")) return;

    setDeleting(imageId);
    try {
      const { error } = await supabase
        .from("images")
        .delete()
        .eq("id", imageId);

      if (error) throw error;
      await fetchImages();
    } catch (error) {
      console.error("Error deleting image:", error);
      alert("Failed to delete image. Please try again.");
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
          <h1 className="text-3xl font-bold mb-2">Images</h1>
          <p className="text-dark-400">Manage your image content</p>
        </div>
        <button onClick={openAddModal} className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Add Image
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search images..."
          className="w-full pl-10 pr-4 py-2.5 bg-dark-800 border border-dark-700 rounded-lg text-white placeholder-dark-500 focus:outline-none focus:border-primary-500/50"
        />
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {filteredImages.map((image) => (
          <div key={image.id} className="card p-4">
            <div className="flex gap-3">
              <div className="relative w-24 h-20 rounded overflow-hidden flex-shrink-0">
                <Image
                  src={image.thumbnail_url}
                  alt={image.title}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-white truncate">{image.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  {image.is_premium ? (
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
                    {image.views?.toLocaleString() || 0} views
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-dark-800">
              <button
                onClick={() => openEditModal(image)}
                className="flex items-center gap-2 px-3 py-1.5 text-dark-400 hover:text-white hover:bg-dark-700 rounded transition-smooth text-sm"
              >
                <Pencil className="w-4 h-4" />
                Edit
              </button>
              <button
                onClick={() => handleDelete(image.id)}
                disabled={deleting === image.id}
                className="flex items-center gap-2 px-3 py-1.5 text-dark-400 hover:text-red-500 hover:bg-red-500/10 rounded transition-smooth disabled:opacity-50 text-sm"
              >
                {deleting === image.id ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                Delete
              </button>
            </div>
          </div>
        ))}
        {filteredImages.length === 0 && (
          <div className="p-8 text-center text-dark-400">
            {searchQuery ? "No images match your search." : "No images yet."}
          </div>
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-dark-900 border-b border-dark-700">
              <tr>
                <th className="text-left p-4 text-dark-400 font-medium">Image</th>
                <th className="text-left p-4 text-dark-400 font-medium">Type</th>
                <th className="text-left p-4 text-dark-400 font-medium">Views</th>
                <th className="text-left p-4 text-dark-400 font-medium">Created</th>
                <th className="text-right p-4 text-dark-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-800">
              {filteredImages.map((image) => (
                <tr key={image.id} className="hover:bg-dark-800/50">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="relative w-20 h-14 rounded overflow-hidden flex-shrink-0">
                        <Image
                          src={image.thumbnail_url}
                          alt={image.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-white truncate max-w-xs">
                          {image.title}
                        </p>
                        <p className="text-dark-500 text-sm truncate max-w-xs">
                          {image.description || "No description"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    {image.is_premium ? (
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
                    {image.views?.toLocaleString() || 0}
                  </td>
                  <td className="p-4 text-dark-400">
                    {new Date(image.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEditModal(image)}
                        className="p-2 text-dark-400 hover:text-white hover:bg-dark-700 rounded transition-smooth"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(image.id)}
                        disabled={deleting === image.id}
                        className="p-2 text-dark-400 hover:text-red-500 hover:bg-red-500/10 rounded transition-smooth disabled:opacity-50"
                        title="Delete"
                      >
                        {deleting === image.id ? (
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

        {filteredImages.length === 0 && (
          <div className="p-8 text-center text-dark-400">
            {searchQuery ? "No images match your search." : "No images yet."}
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
                {editingImage ? "Edit Image" : "Add New Image"}
              </h2>
              <button
                onClick={closeModal}
                className="p-2 text-dark-400 hover:text-white rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Upload Mode Toggle */}
              {!editingImage && (
                <div className="flex gap-2 p-1 bg-dark-800 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setUploadMode("file")}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md transition-smooth ${
                      uploadMode === "file"
                        ? "bg-primary-600 text-white"
                        : "text-dark-400 hover:text-white"
                    }`}
                  >
                    <Upload className="w-4 h-4" />
                    Upload File
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadMode("url")}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md transition-smooth ${
                      uploadMode === "url"
                        ? "bg-primary-600 text-white"
                        : "text-dark-400 hover:text-white"
                    }`}
                  >
                    <LinkIcon className="w-4 h-4" />
                    Use URL
                  </button>
                </div>
              )}

              {/* File Upload Section */}
              {uploadMode === "file" && !editingImage && (
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Upload Image *
                  </label>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-smooth ${
                      previewUrl
                        ? "border-primary-500/50 bg-primary-500/5"
                        : "border-dark-700 hover:border-dark-600"
                    }`}
                  >
                    {previewUrl ? (
                      <div className="space-y-3">
                        <div className="relative w-full max-w-xs mx-auto aspect-video rounded-lg overflow-hidden">
                          <Image
                            src={previewUrl}
                            alt="Preview"
                            fill
                            className="object-cover"
                          />
                        </div>
                        <p className="text-sm text-primary-400">{uploadProgress || "Click to change image"}</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {uploading ? (
                          <>
                            <Loader2 className="w-10 h-10 mx-auto text-primary-500 animate-spin" />
                            <p className="text-dark-400">{uploadProgress}</p>
                          </>
                        ) : (
                          <>
                            <ImageIcon className="w-10 h-10 mx-auto text-dark-500" />
                            <p className="text-dark-400">
                              Click to upload or drag and drop
                            </p>
                            <p className="text-dark-500 text-sm">
                              PNG, JPG, GIF, WebP up to 10MB
                            </p>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
              )}

              {/* URL Input Section */}
              {(uploadMode === "url" || editingImage) && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-dark-300 mb-2">
                      Full Image URL *
                    </label>
                    <input
                      type="url"
                      value={formData.url}
                      onChange={(e) => {
                        setFormData({ ...formData, url: e.target.value });
                        setPreviewUrl(e.target.value);
                      }}
                      className="input-field"
                      placeholder="https://..."
                      required
                    />
                  </div>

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
                </>
              )}

              {/* Preview (for URL mode) */}
              {uploadMode === "url" && previewUrl && !editingImage && (
                <div className="relative w-full max-w-xs aspect-video rounded-lg overflow-hidden border border-dark-700">
                  <Image
                    src={previewUrl}
                    alt="Preview"
                    fill
                    className="object-cover"
                    onError={() => setPreviewUrl("")}
                  />
                </div>
              )}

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

              <div>
                <label className="flex items-center gap-3 p-3 bg-dark-800 rounded-lg cursor-pointer">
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
                  disabled={saving || uploading || (!formData.url && uploadMode === "file")}
                  className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Saving...
                    </>
                  ) : editingImage ? (
                    "Update Image"
                  ) : (
                    "Add Image"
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
