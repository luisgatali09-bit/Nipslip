"use client";

import { useState, useRef } from "react";
import ReactPlayer from "react-player";
import { Play, Pause, Volume2, VolumeX, Maximize, Loader2 } from "lucide-react";

interface VideoPlayerProps {
  url: string;
  embedUrl?: string;
  poster?: string;
  title?: string;
}

export function VideoPlayer({ url, embedUrl, poster, title }: VideoPlayerProps) {
  // If we have an embed URL, render an iframe instead
  if (embedUrl) {
    return (
      <div className="relative aspect-video bg-black">
        <iframe
          src={embedUrl}
          title={title || "Video"}
          className="absolute inset-0 w-full h-full"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    );
  }
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [played, setPlayed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showControls, setShowControls] = useState(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handlePlayPause = () => {
    setPlaying(!playing);
  };

  const handleProgress = (state: { played: number }) => {
    setPlayed(state.played);
  };

  const handleDuration = (dur: number) => {
    setDuration(dur);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const seekTo = parseFloat(e.target.value);
    setPlayed(seekTo);
    playerRef.current?.seekTo(seekTo);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    setMuted(newVolume === 0);
  };

  const toggleMute = () => {
    setMuted(!muted);
  };

  const handleFullscreen = () => {
    if (containerRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        containerRef.current.requestFullscreen();
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    if (playing) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
  };

  const handleReady = () => {
    setLoading(false);
  };

  const handleBuffer = () => {
    setLoading(true);
  };

  const handleBufferEnd = () => {
    setLoading(false);
  };

  return (
    <div
      ref={containerRef}
      className="relative aspect-video bg-black group"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => playing && setShowControls(false)}
    >
      {/* React Player - props cast needed due to react-player v3 type mismatches */}
      <ReactPlayer
        {...{
          ref: playerRef,
          url,
          width: "100%",
          height: "100%",
          playing,
          muted,
          volume,
          onProgress: handleProgress,
          onDuration: handleDuration,
          onReady: handleReady,
          onBuffer: handleBuffer,
          onBufferEnd: handleBufferEnd,
          onEnded: () => setPlaying(false),
          config: {
            file: {
              attributes: {
                poster,
                crossOrigin: "anonymous",
              },
            },
          },
          style: { position: "absolute", top: 0, left: 0 },
        } as unknown as React.ComponentProps<typeof ReactPlayer>}
      />

      {/* Loading Spinner */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
          <Loader2 className="w-12 h-12 text-primary-500 animate-spin" />
        </div>
      )}

      {/* Play Button Overlay (when paused) */}
      {!playing && !loading && (
        <button
          onClick={handlePlayPause}
          className="absolute inset-0 flex items-center justify-center bg-black/30 z-10 transition-opacity"
        >
          <div className="w-20 h-20 rounded-full bg-primary-600/90 flex items-center justify-center hover:bg-primary-500 transition-colors">
            <Play className="w-10 h-10 text-white fill-white ml-1" />
          </div>
        </button>
      )}

      {/* Custom Controls */}
      <div
        className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4 pt-16 z-20 transition-opacity duration-300 ${
          showControls || !playing ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* Progress Bar */}
        <div className="mb-3">
          <input
            type="range"
            min={0}
            max={0.999999}
            step="any"
            value={played}
            onChange={handleSeek}
            className="w-full h-1.5 bg-dark-700 rounded-full appearance-none cursor-pointer
              [&::-webkit-slider-thumb]:appearance-none
              [&::-webkit-slider-thumb]:w-4
              [&::-webkit-slider-thumb]:h-4
              [&::-webkit-slider-thumb]:rounded-full
              [&::-webkit-slider-thumb]:bg-primary-500
              [&::-webkit-slider-thumb]:cursor-pointer
              [&::-webkit-slider-thumb]:hover:bg-primary-400
              [&::-webkit-slider-runnable-track]:bg-dark-600
              [&::-webkit-slider-runnable-track]:rounded-full"
            style={{
              background: `linear-gradient(to right, #dc2626 ${played * 100}%, #374151 ${played * 100}%)`,
            }}
          />
        </div>

        {/* Controls Row */}
        <div className="flex items-center gap-4">
          {/* Play/Pause */}
          <button
            onClick={handlePlayPause}
            className="text-white hover:text-primary-400 transition-colors"
          >
            {playing ? (
              <Pause className="w-6 h-6" />
            ) : (
              <Play className="w-6 h-6 fill-white" />
            )}
          </button>

          {/* Volume */}
          <div className="flex items-center gap-2 group/volume">
            <button
              onClick={toggleMute}
              className="text-white hover:text-primary-400 transition-colors"
            >
              {muted || volume === 0 ? (
                <VolumeX className="w-6 h-6" />
              ) : (
                <Volume2 className="w-6 h-6" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={muted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-0 group-hover/volume:w-20 transition-all duration-200 h-1 bg-dark-600 rounded-full appearance-none cursor-pointer
                [&::-webkit-slider-thumb]:appearance-none
                [&::-webkit-slider-thumb]:w-3
                [&::-webkit-slider-thumb]:h-3
                [&::-webkit-slider-thumb]:rounded-full
                [&::-webkit-slider-thumb]:bg-white
                [&::-webkit-slider-thumb]:cursor-pointer"
            />
          </div>

          {/* Time */}
          <div className="text-white text-sm font-medium">
            {formatTime(played * duration)} / {formatTime(duration)}
          </div>

          {/* Title (if provided) */}
          {title && (
            <div className="flex-1 text-white text-sm truncate hidden sm:block">
              {title}
            </div>
          )}

          {/* Spacer */}
          <div className="flex-1" />

          {/* Fullscreen */}
          <button
            onClick={handleFullscreen}
            className="text-white hover:text-primary-400 transition-colors"
          >
            <Maximize className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Click to play/pause */}
      {playing && (
        <div
          className="absolute inset-0 z-5 cursor-pointer"
          onClick={handlePlayPause}
        />
      )}
    </div>
  );
}
