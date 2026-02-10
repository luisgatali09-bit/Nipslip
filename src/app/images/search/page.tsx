"use client";

import { ImageCard } from "@/components/image/ImageCard";
import { Image as ImageType } from "@/types/database";
import { Loader2, Search, X, ImageIcon } from "lucide-react";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { createClient } from "@/lib/supabase/client";

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") || "";
  const [images, setImages] = useState<ImageType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function searchImages() {
      if (!query.trim()) {
        setImages([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      const supabase = createClient();

      const { data, error } = await supabase
        .from("images")
        .select("*")
        .or(`title.ilike.%${query}%,description.ilike.%${query}%`)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Search error:", error);
        setImages([]);
      } else {
        setImages(data || []);
      }

      setLoading(false);
    }

    searchImages();
  }, [query]);

  if (!query) {
    return (
      <div className="min-h-screen py-20 px-4">
        <div className="container mx-auto max-w-2xl text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-dark-800 flex items-center justify-center">
            <ImageIcon className="w-10 h-10 text-dark-500" />
          </div>
          <h1 className="text-2xl font-bold mb-4">Search Images</h1>
          <p className="text-dark-400">
            Enter a search term in the search bar above to find images.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto">
        {/* Search Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold">Search Results</h1>
            <button
              onClick={() => router.push("/images")}
              className="p-1.5 text-dark-400 hover:text-white hover:bg-dark-800 rounded-full transition-smooth"
              title="Clear search"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <p className="text-dark-400">
            {loading ? (
              "Searching..."
            ) : (
              <>
                Found <span className="text-white font-medium">{images.length}</span>{" "}
                {images.length === 1 ? "result" : "results"} for{" "}
                <span className="text-primary-500">&quot;{query}&quot;</span>
              </>
            )}
          </p>
        </div>

        {/* Results */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-10 h-10 text-primary-500 animate-spin" />
              <p className="text-dark-400">Searching images...</p>
            </div>
          </div>
        ) : images.length === 0 ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-dark-800 flex items-center justify-center">
                <Search className="w-8 h-8 text-dark-500" />
              </div>
              <p className="text-dark-400 mb-2">
                No images found for &quot;{query}&quot;
              </p>
              <p className="text-dark-500 text-sm">
                Try different keywords or check your spelling
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {images.map((image) => (
              <ImageCard key={image.id} image={image} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ImagesSearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-10 h-10 text-primary-500 animate-spin" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
