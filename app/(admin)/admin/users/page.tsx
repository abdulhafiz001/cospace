"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  ShieldCheck,
  Trash2,
  Eye,
  X,
  Loader2,
  RefreshCw,
  AlertTriangle
} from "lucide-react";
import { formatNaira } from "@/lib/constants/abuja";

interface UserProfileData {
  primaryDistrict: string;
  preferredDistricts: string[];
  budgetMin: number;
  budgetMax: number;
  moveInTimeline: string;
  age?: number | null;
  gender: string;
  genderPreference: string;
  religion?: string;
  religiousPreference?: string;
  occupation: string;
  occupationTitle?: string | null;
  bio?: string | null;
  cleanliness: number;
  sleepSchedule: string;
  workFromHomeDays: number;
  guestPolicy: string;
  smokingHabit: string;
  drinkingHabit: string;
  noiseTolerance: number;
  hasPets: boolean;
  acceptsPets: boolean;
  hobbies: string[];
}

interface UserDirectoryItem {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  phone?: string | null;
  role: "USER" | "ADMIN";
  verificationStatus: "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED";
  onboardingCompleted: boolean;
  createdAt: string;
  profile?: UserProfileData | null;
  _count: {
    sentMessages: number;
    proposedMeetups: number;
    createdAgreements: number;
    partnerAgreements: number;
  };
}

export default function ManageUsersPage() {
  const [users, setUsers] = useState<UserDirectoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Slide-over details drawer
  const [selectedUser, setSelectedUser] = useState<UserDirectoryItem | null>(null);

  // Delete modal
  const [deletingUser, setDeletingUser] = useState<UserDirectoryItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (roleFilter !== "ALL") params.set("role", roleFilter);
      if (statusFilter !== "ALL") params.set("status", statusFilter);

      const res = await fetch(`/api/admin/users?${params.toString()}`);
      const json = await res.json();
      if (res.ok) {
        setUsers(json.users || []);
      }
    } catch (err) {
      console.error("Load users error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, roleFilter, statusFilter]);

  const handleDeleteUser = async () => {
    if (!deletingUser) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/users?userId=${deletingUser.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDeletingUser(null);
        if (selectedUser?.id === deletingUser.id) {
          setSelectedUser(null);
        }
        await loadUsers();
      } else {
        const json = await res.json();
        alert(json.error || "Failed to delete user");
      }
    } catch (err) {
      console.error("Delete user error:", err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-6 sm:p-8 lg:p-10 max-w-7xl mx-auto space-y-6 text-slate-100">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              User Directory &amp; Moderation
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold">
              {users.length} Registered
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Search, inspect comprehensive flatmate profile preferences via slide-over drawer, and moderate accounts.
          </p>
        </div>

        <button
          onClick={loadUsers}
          className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-white self-start sm:self-auto"
          title="Refresh User Directory"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by user name, email, or Abuja district..."
            className="w-full pl-9 pr-4 py-2 bg-slate-800/80 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
          >
            <option value="ALL">All Roles</option>
            <option value="USER">Standard Users</option>
            <option value="ADMIN">Administrators</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
          >
            <option value="ALL">All Verification Statuses</option>
            <option value="VERIFIED">Verified</option>
            <option value="PENDING">Pending Review</option>
            <option value="UNVERIFIED">Unverified</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/60 border-b border-slate-800 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              <tr>
                <th className="py-3.5 px-5">User</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Verification</th>
                <th className="py-3.5 px-4">Primary District</th>
                <th className="py-3.5 px-4">Annual Budget</th>
                <th className="py-3.5 px-4">Activity</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-400 mb-2" />
                    <span>Loading directory...</span>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No users matching criteria found.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                    {/* User */}
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-emerald-400 flex-shrink-0 overflow-hidden">
                          {u.image ? (
                            <img src={u.image} alt={u.name} className="w-full h-full object-cover" />
                          ) : (
                            u.name.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-white truncate">{u.name}</div>
                          <div className="text-[11px] text-slate-400 truncate">{u.email}</div>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="py-4 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.role === "ADMIN"
                            ? "bg-purple-950/60 text-purple-400 border border-purple-800/60"
                            : "bg-slate-800 text-slate-300"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>

                    {/* Verification Status */}
                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          u.verificationStatus === "VERIFIED"
                            ? "bg-emerald-950/60 text-emerald-400 border border-emerald-800/60"
                            : u.verificationStatus === "PENDING"
                            ? "bg-amber-950/60 text-amber-400 border border-amber-800/60"
                            : "bg-slate-800 text-slate-400 border border-slate-700"
                        }`}
                      >
                        {u.verificationStatus === "VERIFIED" && <ShieldCheck className="w-3 h-3" />}
                        <span>{u.verificationStatus}</span>
                      </span>
                    </td>

                    {/* District */}
                    <td className="py-4 px-4 text-slate-300">
                      {u.profile?.primaryDistrict || <span className="text-slate-500 italic">None</span>}
                    </td>

                    {/* Budget */}
                    <td className="py-4 px-4 font-semibold text-emerald-400">
                      {u.profile?.budgetMax ? formatNaira(u.profile.budgetMax) + "/yr" : "—"}
                    </td>

                    {/* Activity */}
                    <td className="py-4 px-4 text-slate-400 text-[11px]">
                      {u._count.sentMessages} msgs • {u._count.proposedMeetups} meetups
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedUser(u)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                          title="View Full Profile Details"
                        >
                          <Eye className="w-3.5 h-3.5 text-emerald-400" />
                          <span>View Details</span>
                        </button>

                        {u.role !== "ADMIN" && (
                          <button
                            type="button"
                            onClick={() => setDeletingUser(u)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-950/40 transition-colors"
                            title="Delete User Account"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-over User Details Drawer */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-xl bg-slate-900 border-l border-slate-800 h-full p-6 sm:p-8 overflow-y-auto space-y-6 shadow-2xl animate-in slide-in-from-right duration-200">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <h3 className="font-bold text-sm text-white">Full Flatmate Profile Dossier</h3>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* User Profile Card */}
            <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center font-black text-xl text-emerald-400 flex-shrink-0 overflow-hidden">
                {selectedUser.image ? (
                  <img src={selectedUser.image} alt={selectedUser.name} className="w-full h-full object-cover" />
                ) : (
                  selectedUser.name.charAt(0).toUpperCase()
                )}
              </div>
              <div>
                <div className="font-bold text-base text-white flex items-center gap-2">
                  <span>{selectedUser.name}</span>
                  {selectedUser.verificationStatus === "VERIFIED" && (
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  )}
                </div>
                <div className="text-xs text-slate-400">{selectedUser.email}</div>
                {selectedUser.phone && (
                  <div className="text-xs text-slate-400">{selectedUser.phone}</div>
                )}
                <div className="text-[10px] text-slate-500 mt-1">
                  Joined: {new Date(selectedUser.createdAt).toLocaleDateString([], { dateStyle: "long" })}
                </div>
              </div>
            </div>

            {/* Profile Preferences */}
            {selectedUser.profile ? (
              <div className="space-y-4 text-xs">
                {selectedUser.profile.bio && (
                  <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-800 italic text-slate-300">
                    &ldquo;{selectedUser.profile.bio}&rdquo;
                  </div>
                )}

                {/* Location & Budget */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Primary District</span>
                    <span className="font-bold text-white text-sm">{selectedUser.profile.primaryDistrict}</span>
                  </div>
                  <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Annual Budget</span>
                    <span className="font-bold text-emerald-400 text-sm">
                      {formatNaira(selectedUser.profile.budgetMin)} - {formatNaira(selectedUser.profile.budgetMax)}
                    </span>
                  </div>
                </div>

                {/* Living Habits Grid */}
                <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800 space-y-2">
                  <div className="font-bold text-xs uppercase tracking-wider text-slate-400">
                    Living Standards &amp; Rhythm
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-400">Cleanliness:</span>{" "}
                      <strong className="text-white">{selectedUser.profile.cleanliness} / 5</strong>
                    </div>
                    <div>
                      <span className="text-slate-400">Sleep Schedule:</span>{" "}
                      <strong className="text-white">{selectedUser.profile.sleepSchedule.replace("_", " ")}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400">WFH Days:</span>{" "}
                      <strong className="text-white">{selectedUser.profile.workFromHomeDays} days/wk</strong>
                    </div>
                    <div>
                      <span className="text-slate-400">Guest Policy:</span>{" "}
                      <strong className="text-white">{selectedUser.profile.guestPolicy.replace("_", " ")}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400">Smoking Habit:</span>{" "}
                      <strong className="text-white">{selectedUser.profile.smokingHabit.replace("_", " ")}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400">Drinking:</span>{" "}
                      <strong className="text-white">{selectedUser.profile.drinkingHabit}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400">Religion:</span>{" "}
                      <strong className="text-white">{selectedUser.profile.religion || "Unspecified"}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400">Faith Match:</span>{" "}
                      <strong className="text-white">{selectedUser.profile.religiousPreference || "Open"}</strong>
                    </div>
                  </div>
                </div>

                {/* Hobbies */}
                {selectedUser.profile.hobbies?.length > 0 && (
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400 mb-1.5">
                      Interests &amp; Hobbies
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedUser.profile.hobbies.map((h, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-[11px] text-emerald-400 font-semibold"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Platform Activity Stats */}
                <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800 space-y-2">
                  <div className="font-bold text-xs uppercase tracking-wider text-slate-400">
                    Platform Interaction History
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 bg-slate-800/60 rounded-xl">
                      <div className="text-base font-black text-white">{selectedUser._count.sentMessages}</div>
                      <div className="text-[10px] text-slate-400">Messages</div>
                    </div>
                    <div className="p-2 bg-slate-800/60 rounded-xl">
                      <div className="text-base font-black text-white">{selectedUser._count.proposedMeetups}</div>
                      <div className="text-[10px] text-slate-400">Meetups</div>
                    </div>
                    <div className="p-2 bg-slate-800/60 rounded-xl">
                      <div className="text-base font-black text-white">
                        {selectedUser._count.createdAgreements + selectedUser._count.partnerAgreements}
                      </div>
                      <div className="text-[10px] text-slate-400">Agreements</div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-slate-500 italic">
                User has not completed the 4-step compatibility onboarding survey yet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete User Confirmation Modal */}
      {deletingUser && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center gap-2.5 text-red-400 pb-2 border-b border-slate-800">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="font-bold text-sm text-white">Delete User Account</h3>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to permanently delete <strong>{deletingUser.name}</strong> ({deletingUser.email})?
              All associated matches, conversations, and co-living agreements will be permanently removed.
            </p>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setDeletingUser(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteUser}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold transition-all shadow-md disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Permanently Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
