"use client";

import { createClient } from "@/lib/supabase/client";
import {
  Search,
  Loader2,
  Crown,
  Ban,
  CheckCircle,
  XCircle,
  UserCog,
  X,
  Shield,
} from "lucide-react";
import { useEffect, useState } from "react";

interface User {
  id: string;
  email: string;
  is_premium: boolean;
  is_admin: boolean;
  is_banned: boolean;
  created_at: string;
  updated_at: string;
}

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "premium" | "banned">("all");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const supabase = createClient();

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching users:", error);
    } else {
      setUsers(data || []);
    }
    setLoading(false);
  }

  const filteredUsers = users.filter((user) => {
    const matchesSearch = user.email
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    if (filter === "premium") return matchesSearch && user.is_premium;
    if (filter === "banned") return matchesSearch && user.is_banned;
    return matchesSearch;
  });

  async function togglePremium(user: User) {
    setActionLoading(user.id);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ is_premium: !user.is_premium })
        .eq("id", user.id);

      if (error) throw error;
      await fetchUsers();
    } catch (error) {
      console.error("Error updating premium status:", error);
      alert("Failed to update premium status.");
    } finally {
      setActionLoading(null);
    }
  }

  async function toggleBan(user: User) {
    const action = user.is_banned ? "unban" : "ban";
    if (!confirm(`Are you sure you want to ${action} ${user.email}?`)) return;

    setActionLoading(user.id);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ is_banned: !user.is_banned })
        .eq("id", user.id);

      if (error) throw error;
      await fetchUsers();
    } catch (error) {
      console.error("Error updating ban status:", error);
      alert("Failed to update ban status.");
    } finally {
      setActionLoading(null);
    }
  }

  async function toggleAdmin(user: User) {
    const action = user.is_admin ? "remove admin from" : "make admin";
    if (!confirm(`Are you sure you want to ${action} ${user.email}?`)) return;

    setActionLoading(user.id);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ is_admin: !user.is_admin })
        .eq("id", user.id);

      if (error) throw error;
      await fetchUsers();
    } catch (error) {
      console.error("Error updating admin status:", error);
      alert("Failed to update admin status.");
    } finally {
      setActionLoading(null);
    }
  }

  function openUserModal(user: User) {
    setSelectedUser(user);
    setShowModal(true);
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
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Users</h1>
        <p className="text-dark-400">Manage user accounts and permissions</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by email..."
            className="w-full pl-10 pr-4 py-2.5 bg-dark-800 border border-dark-700 rounded-lg text-white placeholder-dark-500 focus:outline-none focus:border-primary-500/50"
          />
        </div>
        <div className="flex gap-2">
          {(["all", "premium", "banned"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2.5 rounded-lg font-medium transition-smooth capitalize ${
                filter === f
                  ? "bg-primary-600 text-white"
                  : "bg-dark-800 text-dark-400 hover:text-white"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {filteredUsers.map((user) => (
          <div
            key={user.id}
            className={`card p-4 ${user.is_banned ? "opacity-60" : ""}`}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-premium flex items-center justify-center text-white font-medium flex-shrink-0">
                {user.email[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-white truncate">{user.email}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {user.is_banned ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-500/20 text-red-500 rounded text-xs font-medium">
                      <Ban className="w-3 h-3" />
                      Banned
                    </span>
                  ) : user.is_premium ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary-500/20 text-primary-500 rounded text-xs font-medium">
                      <Crown className="w-3 h-3" />
                      Premium
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-dark-700 text-dark-400 rounded text-xs font-medium">
                      Free
                    </span>
                  )}
                  {user.is_admin && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-yellow-500/20 text-yellow-500 rounded text-xs font-medium">
                      <Shield className="w-3 h-3" />
                      Admin
                    </span>
                  )}
                </div>
                <p className="text-dark-500 text-xs mt-2">
                  Joined {new Date(user.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-dark-800">
              <button
                onClick={() => openUserModal(user)}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-dark-400 hover:text-white hover:bg-dark-700 rounded transition-smooth text-sm"
              >
                <UserCog className="w-4 h-4" />
                Manage
              </button>
              <button
                onClick={() => togglePremium(user)}
                disabled={actionLoading === user.id}
                className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded transition-smooth text-sm ${
                  user.is_premium
                    ? "text-primary-500 bg-primary-500/10"
                    : "text-dark-400 hover:text-primary-500 hover:bg-primary-500/10"
                }`}
              >
                {actionLoading === user.id ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Crown className="w-4 h-4" />
                )}
                {user.is_premium ? "Premium" : "Free"}
              </button>
              <button
                onClick={() => toggleBan(user)}
                disabled={actionLoading === user.id}
                className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded transition-smooth text-sm ${
                  user.is_banned
                    ? "text-green-500 bg-green-500/10"
                    : "text-dark-400 hover:text-red-500 hover:bg-red-500/10"
                }`}
              >
                {actionLoading === user.id ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : user.is_banned ? (
                  <CheckCircle className="w-4 h-4" />
                ) : (
                  <Ban className="w-4 h-4" />
                )}
                {user.is_banned ? "Unban" : "Ban"}
              </button>
            </div>
          </div>
        ))}
        {filteredUsers.length === 0 && (
          <div className="p-8 text-center text-dark-400">
            {searchQuery ? "No users match your search." : "No users yet."}
          </div>
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-dark-900 border-b border-dark-700">
              <tr>
                <th className="text-left p-4 text-dark-400 font-medium">User</th>
                <th className="text-left p-4 text-dark-400 font-medium">Status</th>
                <th className="text-left p-4 text-dark-400 font-medium">Role</th>
                <th className="text-left p-4 text-dark-400 font-medium">Joined</th>
                <th className="text-right p-4 text-dark-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-800">
              {filteredUsers.map((user) => (
                <tr
                  key={user.id}
                  className={`hover:bg-dark-800/50 ${
                    user.is_banned ? "opacity-60" : ""
                  }`}
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-premium flex items-center justify-center text-white font-medium">
                        {user.email[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-white">{user.email}</p>
                        <p className="text-dark-500 text-sm truncate max-w-xs">
                          {user.id}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-2">
                      {user.is_banned ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-500/20 text-red-500 rounded text-xs font-medium">
                          <Ban className="w-3 h-3" />
                          Banned
                        </span>
                      ) : user.is_premium ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary-500/20 text-primary-500 rounded text-xs font-medium">
                          <Crown className="w-3 h-3" />
                          Premium
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-dark-700 text-dark-400 rounded text-xs font-medium">
                          Free
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    {user.is_admin ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-500/20 text-yellow-500 rounded text-xs font-medium">
                        <Shield className="w-3 h-3" />
                        Admin
                      </span>
                    ) : (
                      <span className="text-dark-500 text-sm">User</span>
                    )}
                  </td>
                  <td className="p-4 text-dark-400">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openUserModal(user)}
                        className="p-2 text-dark-400 hover:text-white hover:bg-dark-700 rounded transition-smooth"
                        title="Manage User"
                      >
                        <UserCog className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => togglePremium(user)}
                        disabled={actionLoading === user.id}
                        className={`p-2 rounded transition-smooth ${
                          user.is_premium
                            ? "text-primary-500 hover:bg-primary-500/10"
                            : "text-dark-400 hover:text-primary-500 hover:bg-primary-500/10"
                        }`}
                        title={user.is_premium ? "Remove Premium" : "Grant Premium"}
                      >
                        {actionLoading === user.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Crown className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => toggleBan(user)}
                        disabled={actionLoading === user.id}
                        className={`p-2 rounded transition-smooth ${
                          user.is_banned
                            ? "text-green-500 hover:bg-green-500/10"
                            : "text-dark-400 hover:text-red-500 hover:bg-red-500/10"
                        }`}
                        title={user.is_banned ? "Unban User" : "Ban User"}
                      >
                        {actionLoading === user.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : user.is_banned ? (
                          <CheckCircle className="w-4 h-4" />
                        ) : (
                          <Ban className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="p-8 text-center text-dark-400">
            {searchQuery ? "No users match your search." : "No users yet."}
          </div>
        )}
      </div>

      {/* User Detail Modal */}
      {showModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-dark-950/80 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />
          <div className="relative w-full max-w-md card p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Manage User</h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 text-dark-400 hover:text-white rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* User Info */}
            <div className="flex items-center gap-3 mb-6 p-4 bg-dark-900 rounded-lg">
              <div className="w-12 h-12 rounded-full bg-gradient-premium flex items-center justify-center text-white font-bold text-lg">
                {selectedUser.email[0].toUpperCase()}
              </div>
              <div>
                <p className="font-medium text-white">{selectedUser.email}</p>
                <p className="text-dark-500 text-sm">
                  Joined {new Date(selectedUser.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <button
                onClick={() => {
                  togglePremium(selectedUser);
                  setShowModal(false);
                }}
                className={`w-full p-3 rounded-lg flex items-center gap-3 transition-smooth ${
                  selectedUser.is_premium
                    ? "bg-primary-500/20 text-primary-500 hover:bg-primary-500/30"
                    : "bg-dark-800 text-dark-300 hover:bg-dark-700"
                }`}
              >
                <Crown className="w-5 h-5" />
                {selectedUser.is_premium ? "Remove Premium" : "Grant Premium"}
              </button>

              <button
                onClick={() => {
                  toggleAdmin(selectedUser);
                  setShowModal(false);
                }}
                className={`w-full p-3 rounded-lg flex items-center gap-3 transition-smooth ${
                  selectedUser.is_admin
                    ? "bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30"
                    : "bg-dark-800 text-dark-300 hover:bg-dark-700"
                }`}
              >
                <Shield className="w-5 h-5" />
                {selectedUser.is_admin ? "Remove Admin" : "Make Admin"}
              </button>

              <button
                onClick={() => {
                  toggleBan(selectedUser);
                  setShowModal(false);
                }}
                className={`w-full p-3 rounded-lg flex items-center gap-3 transition-smooth ${
                  selectedUser.is_banned
                    ? "bg-green-500/20 text-green-500 hover:bg-green-500/30"
                    : "bg-red-500/20 text-red-500 hover:bg-red-500/30"
                }`}
              >
                {selectedUser.is_banned ? (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    Unban User
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5" />
                    Ban User
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
