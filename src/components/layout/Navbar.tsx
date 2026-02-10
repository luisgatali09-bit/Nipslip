"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { Play, Crown, User, LogOut, Menu, X, Search, Shield, ImageIcon } from "lucide-react";
import { useState, FormEvent } from "react";

export function Navbar() {
  const { user, profile, signOut, loading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const pathname = usePathname();

  // Determine if we're on the images page
  const isImagesPage = pathname.startsWith("/images") || pathname.startsWith("/view");

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const searchPath = isImagesPage
        ? `/images/search?q=${encodeURIComponent(searchQuery.trim())}`
        : `/search?q=${encodeURIComponent(searchQuery.trim())}`;
      router.push(searchPath);
      setSearchQuery("");
    }
  };

  const searchPlaceholder = isImagesPage ? "Search images..." : "Search videos...";

  return (
    <nav className="sticky top-0 z-50 bg-dark-950/80 backdrop-blur-xl border-b border-dark-800">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group flex-shrink-0">
            <div className="w-10 h-10 rounded-lg bg-gradient-premium flex items-center justify-center group-hover:scale-105 transition-smooth">
              <Play className="w-5 h-5 text-white fill-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary-500 to-primary-300 bg-clip-text text-transparent hidden sm:block">
              Nipslip
            </span>
          </Link>

          {/* Search Bar - Desktop */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-10 pr-4 py-2.5 bg-dark-800/50 border border-dark-700 rounded-full text-white placeholder-dark-500 focus:outline-none focus:border-primary-500/50 focus:bg-dark-800 transition-smooth"
              />
            </div>
          </form>

          {/* Right Section */}
          <div className="flex items-center gap-3">
            {/* Images Link - Desktop (for everyone) */}
            <Link
              href="/images"
              className="hidden md:flex text-dark-300 hover:text-white transition-smooth items-center gap-1"
            >
              <ImageIcon className="w-4 h-4 text-primary-400" />
              Images
            </Link>

            {/* Admin Link - Desktop */}
            {profile?.is_admin && (
              <Link
                href="/admin"
                className="hidden md:flex text-dark-300 hover:text-white transition-smooth items-center gap-1"
              >
                <Shield className="w-4 h-4 text-yellow-500" />
                Admin
              </Link>
            )}

            {/* Premium Link - Desktop */}
            {profile?.is_premium && (
              <Link
                href="/premium"
                className="hidden md:flex text-dark-300 hover:text-white transition-smooth items-center gap-1"
              >
                <Crown className="w-4 h-4 text-primary-500" />
                Premium
              </Link>
            )}

            {/* Auth Section - Desktop */}
            <div className="hidden md:flex items-center gap-3">
              {loading ? (
                <div className="w-8 h-8 rounded-full bg-dark-700 animate-pulse" />
              ) : user ? (
                <div className="flex items-center gap-3">
                  {!profile?.is_premium && (
                    <Link
                      href="/upgrade"
                      className="btn-primary flex items-center gap-2 premium-glow"
                    >
                      <Crown className="w-4 h-4" />
                      Upgrade
                    </Link>
                  )}
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-premium flex items-center justify-center">
                        <User className="w-4 h-4 text-white" />
                      </div>
                      <div className="text-sm">
                        <p className="text-white font-medium">
                          {user.email?.split("@")[0]}
                        </p>
                        {profile?.is_premium && (
                          <p className="text-primary-500 text-xs flex items-center gap-1">
                            <Crown className="w-3 h-3" /> Premium
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={signOut}
                      className="p-2 text-dark-400 hover:text-white transition-smooth"
                      title="Sign out"
                    >
                      <LogOut className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link href="/login" className="btn-secondary">
                    Sign In
                  </Link>
                  <Link href="/signup" className="btn-primary">
                    Get Started
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 text-dark-300 hover:text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-dark-800">
            <div className="flex flex-col gap-4">
              {/* Search Bar - Mobile */}
              <form onSubmit={(e) => { handleSearch(e); setMobileMenuOpen(false); }}>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={searchPlaceholder}
                    className="w-full pl-10 pr-4 py-2.5 bg-dark-800 border border-dark-700 rounded-lg text-white placeholder-dark-500 focus:outline-none focus:border-primary-500/50 transition-smooth"
                  />
                </div>
              </form>

              {/* Images Link - Mobile (for everyone) */}
              <Link
                href="/images"
                className="text-dark-300 hover:text-white transition-smooth flex items-center gap-1"
                onClick={() => setMobileMenuOpen(false)}
              >
                <ImageIcon className="w-4 h-4 text-primary-400" />
                Images
              </Link>

              {profile?.is_admin && (
                <Link
                  href="/admin"
                  className="text-dark-300 hover:text-white transition-smooth flex items-center gap-1"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Shield className="w-4 h-4 text-yellow-500" />
                  Admin Panel
                </Link>
              )}

              {profile?.is_premium && (
                <Link
                  href="/premium"
                  className="text-dark-300 hover:text-white transition-smooth flex items-center gap-1"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Crown className="w-4 h-4 text-primary-500" />
                  Premium
                </Link>
              )}
              <div className="border-t border-dark-800 pt-4">
                {user ? (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-premium flex items-center justify-center">
                        <User className="w-4 h-4 text-white" />
                      </div>
                      <div className="text-sm">
                        <p className="text-white font-medium">
                          {user.email?.split("@")[0]}
                        </p>
                        {profile?.is_premium && (
                          <p className="text-primary-500 text-xs">Premium</p>
                        )}
                      </div>
                    </div>
                    {!profile?.is_premium && (
                      <Link
                        href="/upgrade"
                        className="btn-primary flex items-center justify-center gap-2"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <Crown className="w-4 h-4" />
                        Upgrade to Premium
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        signOut();
                        setMobileMenuOpen(false);
                      }}
                      className="btn-secondary flex items-center justify-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <Link
                      href="/login"
                      className="btn-secondary text-center"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/signup"
                      className="btn-primary text-center"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Get Started
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
