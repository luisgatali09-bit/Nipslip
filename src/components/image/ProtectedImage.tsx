"use client";

import Image from "next/image";
import { useEffect } from "react";

interface ProtectedImageProps {
  src: string;
  alt: string;
  isPremiumUser: boolean;
}

export function ProtectedImage({ src, alt, isPremiumUser }: ProtectedImageProps) {
  useEffect(() => {
    // Disable right-click on the entire page when viewing protected content
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };

    // Disable keyboard shortcuts for screenshots and saving
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent PrintScreen
      if (e.key === "PrintScreen") {
        e.preventDefault();
        return false;
      }
      // Prevent Ctrl+S (Save), Ctrl+Shift+S, Ctrl+P (Print)
      if (e.ctrlKey && (e.key === "s" || e.key === "S" || e.key === "p" || e.key === "P")) {
        e.preventDefault();
        return false;
      }
      // Prevent Ctrl+Shift+I (DevTools), F12
      if ((e.ctrlKey && e.shiftKey && e.key === "I") || e.key === "F12") {
        e.preventDefault();
        return false;
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div
      className="relative bg-dark-900 select-none"
      onDragStart={(e) => e.preventDefault()}
    >
      {/* Invisible overlay to prevent direct image interaction */}
      <div className="absolute inset-0 z-10" />

      <Image
        src={src}
        alt={alt}
        width={1920}
        height={1080}
        className="w-full h-auto max-h-[80vh] object-contain pointer-events-none"
        priority
        draggable={false}
        onContextMenu={(e) => e.preventDefault()}
      />

      {/* Watermark for non-premium users viewing free content */}
      {!isPremiumUser && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
          <div className="text-white/10 text-6xl font-bold rotate-[-30deg] select-none">
            NIPSLIP
          </div>
        </div>
      )}
    </div>
  );
}
