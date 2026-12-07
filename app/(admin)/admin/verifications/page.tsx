"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  Check,
  X,
  Eye,
  AlertTriangle,
  Loader2,
  RefreshCw,
  ExternalLink
} from "lucide-react";

interface VerificationItem {
  id: string;
  userId: string;
  idType: string;
  idNumberLast4: string;
  documentUrl?: string | null;
  status: "PENDING" | "VERIFIED" | "REJECTED";
  submittedAt: string;
  reviewerNote?: string | null;
  user: {
    id: string;
    name: string;
    email: string;
    createdAt: string;
    profile?: {
      age?: number | null;
      gender: string;
      primaryDistrict: string;
    } | null;
  };
}

export default function IdentityVerificationsPage() {
  const [requests, setRequests] = useState<VerificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"PENDING" | "VERIFIED" | "REJECTED" | "ALL">("PENDING");
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Document Preview Modal
  const [previewDoc, setPreviewDoc] = useState<{ url: string; user: string; idType: string } | null>(null);

  // Rejection Modal
  const [rejectingItem, setRejectingItem] = useState<VerificationItem | null>(null);
  const [rejectionPreset, setRejectionPreset] = useState("Name on document does not match registration name");
  const [customNote, setCustomNote] = useState("");

  const loadVerifications = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/analytics");
      const json = await res.json();
      if (res.ok) {
        setRequests(json.pendingRequests || []);
      }
    } catch (err) {
      console.error("Failed to load verifications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    async function fetchVerifications() {
      try {
        const res = await fetch("/api/admin/analytics");
        const json = await res.json();
        if (mounted && res.ok) {
          setRequests(json.pendingRequests || []);
        }
      } catch (err) {
        console.error("Failed to load verifications:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    fetchVerifications();
    return () => {
      mounted = false;
    };
  }, []);

  const handleApprove = async (id: string) => {
    setProcessingId(id);
    try {
      const res = await fetch(`/api/admin/verifications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "APPROVE" }),
      });
      if (res.ok) {
        await loadVerifications();
      } else {
        const json = await res.json();
        alert(json.error || "Approval failed");
      }
    } catch (err) {
      console.error("Approve error:", err);
    } finally {
      setProcessingId(null);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectingItem) return;
    const finalReason = rejectionPreset === "OTHER" ? customNote : rejectionPreset;
    if (!finalReason.trim()) {
      alert("Please provide a reason for rejecting this verification.");
      return;
    }

    setProcessingId(rejectingItem.id);
    try {
      const res = await fetch(`/api/admin/verifications/${rejectingItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REJECT",
          reviewerNote: finalReason,
        }),
      });

      if (res.ok) {
        setRejectingItem(null);
        setCustomNote("");
        await loadVerifications();
      } else {
        const json = await res.json();
        alert(json.error || "Rejection failed");
      }
    } catch (err) {
      console.error("Reject error:", err);
    } finally {
      setProcessingId(null);
    }
  };

  const filteredRequests = requests.filter((r) => {
    if (filter === "ALL") return true;
    return r.status === filter;
  });

  return (
    <div className="p-6 sm:p-8 lg:p-10 max-w-7xl mx-auto space-y-6 text-slate-100">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Identity Verification Review Queue
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold">
              Trust &amp; Safety
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Review government-issued NIN slips, Driver&apos;s Licenses, and Passports. Approved users unlock chat permissions and receive email confirmation.
          </p>
        </div>

        <button
          onClick={loadVerifications}
          className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-white self-start sm:self-auto"
          title="Refresh Queue"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 text-xs font-semibold">
        {[
          { id: "PENDING" as const, label: "Pending Review" },
          { id: "ALL" as const, label: "All Submissions" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl border transition-all ${
              filter === tab.id
                ? "bg-emerald-600/20 text-emerald-400 border-emerald-500/40"
                : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Queue List */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading verification queue...</div>
        ) : filteredRequests.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <ShieldCheck className="w-10 h-10 text-emerald-400 mx-auto" />
            <h3 className="font-bold text-sm text-white">Verification Queue Clear</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              There are currently no identity documents awaiting moderation. All submitted credentials have been audited.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {filteredRequests.map((req) => (
              <div
                key={req.id}
                className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:bg-slate-800/40 transition-colors"
              >
                {/* User & Document Metadata */}
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-sm text-emerald-400 flex-shrink-0">
                      {req.user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-white flex items-center gap-2">
                        <span>{req.user.name}</span>
                        <span className="text-[11px] text-slate-400 font-normal">({req.user.email})</span>
                      </div>
                      <div className="text-xs text-slate-400">
                        Submitted: {new Date(req.submittedAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-1">
                    <div className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700">
                      <span className="text-slate-400">ID Type:</span>{" "}
                      <strong className="text-white">{req.idType}</strong>
                    </div>
                    <div className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700">
                      <span className="text-slate-400">Number:</span>{" "}
                      <strong>•••• •••• {req.idNumberLast4}</strong>
                    </div>
                    {req.user.profile?.age && (
                      <div className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700">
                        <span className="text-slate-400">Profile Age:</span>{" "}
                        <strong className="text-white">{req.user.profile.age} yrs</strong>
                      </div>
                    )}
                    {req.user.profile?.primaryDistrict && (
                      <div className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700">
                        <span className="text-slate-400">District:</span>{" "}
                        <strong className="text-emerald-400">{req.user.profile.primaryDistrict}</strong>
                      </div>
                    )}
                  </div>
                </div>

                {/* Document Preview & Actions */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  {req.documentUrl ? (
                    <button
                      type="button"
                      onClick={() => setPreviewDoc({ url: req.documentUrl!, user: req.user.name, idType: req.idType })}
                      className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Inspect Document</span>
                    </button>
                  ) : (
                    <span className="text-xs text-slate-500 italic">No document image attached</span>
                  )}

                  {req.status === "PENDING" && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleApprove(req.id)}
                        disabled={processingId === req.id}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-900/30 transition-all disabled:opacity-50"
                      >
                        {processingId === req.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Check className="w-3.5 h-3.5" />
                        )}
                        <span>Approve &amp; Notify</span>
                      </button>

                      <button
                        onClick={() => setRejectingItem(req)}
                        disabled={processingId === req.id}
                        className="px-3.5 py-2 rounded-xl bg-slate-800 border border-red-900/60 hover:bg-red-950/40 text-xs font-semibold text-red-400 flex items-center gap-1.5 transition-colors disabled:opacity-50"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Document Inspection Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="font-bold text-sm text-white">
                  Document Inspection: {previewDoc.user}
                </h3>
                <p className="text-xs text-emerald-400">{previewDoc.idType} Verification Slip</p>
              </div>
              <button
                onClick={() => setPreviewDoc(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-950 rounded-2xl p-2 max-h-[60vh] overflow-auto flex items-center justify-center border border-slate-800">
              {previewDoc.url.toLowerCase().endsWith(".pdf") ? (
                <iframe src={previewDoc.url} className="w-full h-96 rounded-xl" title="PDF Document" />
              ) : (
                <img
                  src={previewDoc.url}
                  alt="Identity Document"
                  className="max-h-[55vh] max-w-full rounded-xl object-contain"
                />
              )}
            </div>

            <div className="flex items-center justify-between pt-2 text-xs text-slate-400">
              <a
                href={previewDoc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:underline flex items-center gap-1 font-semibold"
              >
                <span>Open full size in new tab</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                onClick={() => setPreviewDoc(null)}
                className="px-4 py-1.5 rounded-xl bg-slate-800 text-white font-semibold hover:bg-slate-700"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal with Preset Reasons */}
      {rejectingItem && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-sm text-white">
                  Reject Verification: {rejectingItem.user.name}
                </h3>
              </div>
              <button
                onClick={() => setRejectingItem(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <p className="text-slate-300">
                Select the discrepancy found so the user receives a specific explanation via email and can correct their submission in Settings:
              </p>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Reason for Rejection
                </label>
                <select
                  value={rejectionPreset}
                  onChange={(e) => setRejectionPreset(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                >
                  <option value="Name on document does not match registration name">
                    Name on document does not match registration name
                  </option>
                  <option value="Date of birth / age does not match profile information">
                    Date of birth / age does not match profile information
                  </option>
                  <option value="NIN / ID number does not match document photo">
                    NIN / ID number does not match document photo
                  </option>
                  <option value="Uploaded document photo is blurry or unreadable">
                    Uploaded document photo is blurry or unreadable
                  </option>
                  <option value="Government document has expired or is invalid">
                    Government document has expired or is invalid
                  </option>
                  <option value="OTHER">Other / Custom explanation</option>
                </select>
              </div>

              {rejectionPreset === "OTHER" && (
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Custom Explanation Note
                  </label>
                  <textarea
                    rows={3}
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    placeholder="Describe what needs to be corrected..."
                    className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setRejectingItem(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReject}
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold transition-all shadow-md"
                >
                  Confirm Rejection &amp; Send Email
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
