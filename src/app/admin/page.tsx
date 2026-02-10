"use client";

import { createClient } from "@/lib/supabase/client";
import { Video, Users, Crown, Eye, Loader2, ImageIcon } from "lucide-react";
import { useEffect, useState } from "react";

interface Stats {
  totalVideos: number;
  premiumVideos: number;
  freeVideos: number;
  totalImages: number;
  premiumImages: number;
  freeImages: number;
  totalUsers: number;
  premiumUsers: number;
  bannedUsers: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      const supabase = createClient();

      // Fetch video stats
      const { data: videos } = await supabase.from("videos").select("is_premium");
      const totalVideos = videos?.length || 0;
      const premiumVideos = videos?.filter((v) => v.is_premium).length || 0;
      const freeVideos = totalVideos - premiumVideos;

      // Fetch image stats
      const { data: images } = await supabase.from("images").select("is_premium");
      const totalImages = images?.length || 0;
      const premiumImages = images?.filter((i) => i.is_premium).length || 0;
      const freeImages = totalImages - premiumImages;

      // Fetch user stats
      const { data: users } = await supabase
        .from("profiles")
        .select("is_premium, is_banned");
      const totalUsers = users?.length || 0;
      const premiumUsers = users?.filter((u) => u.is_premium).length || 0;
      const bannedUsers = users?.filter((u) => u.is_banned).length || 0;

      setStats({
        totalVideos,
        premiumVideos,
        freeVideos,
        totalImages,
        premiumImages,
        freeImages,
        totalUsers,
        premiumUsers,
        bannedUsers,
      });
      setLoading(false);
    }

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Videos",
      value: stats?.totalVideos || 0,
      icon: Video,
      color: "bg-blue-500/20 text-blue-500",
    },
    {
      label: "Premium Videos",
      value: stats?.premiumVideos || 0,
      icon: Crown,
      color: "bg-primary-500/20 text-primary-500",
    },
    {
      label: "Total Images",
      value: stats?.totalImages || 0,
      icon: ImageIcon,
      color: "bg-cyan-500/20 text-cyan-500",
    },
    {
      label: "Premium Images",
      value: stats?.premiumImages || 0,
      icon: Crown,
      color: "bg-pink-500/20 text-pink-500",
    },
    {
      label: "Total Users",
      value: stats?.totalUsers || 0,
      icon: Users,
      color: "bg-purple-500/20 text-purple-500",
    },
    {
      label: "Premium Users",
      value: stats?.premiumUsers || 0,
      icon: Crown,
      color: "bg-yellow-500/20 text-yellow-500",
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-dark-400">Overview of your platform statistics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className="card p-6 flex items-center gap-4"
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-dark-400 text-sm">{stat.label}</p>
              <p className="text-2xl font-bold">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/admin/videos"
            className="card p-4 hover:border-primary-500/50 transition-smooth flex items-center gap-3"
          >
            <Video className="w-5 h-5 text-primary-500" />
            <span>Manage Videos</span>
          </a>
          <a
            href="/admin/images"
            className="card p-4 hover:border-primary-500/50 transition-smooth flex items-center gap-3"
          >
            <ImageIcon className="w-5 h-5 text-primary-500" />
            <span>Manage Images</span>
          </a>
          <a
            href="/admin/users"
            className="card p-4 hover:border-primary-500/50 transition-smooth flex items-center gap-3"
          >
            <Users className="w-5 h-5 text-primary-500" />
            <span>Manage Users</span>
          </a>
        </div>
      </div>
    </div>
  );
}
