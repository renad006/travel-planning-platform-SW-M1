"use client";

import { useEffect, useState, useCallback } from "react";
import { getOpenReports, resolveReport } from "@/features/admin/api.client";

interface Report {
  _id: string;
  targetType: string;
  targetId: string;
  reporterId: string;
  reason: string;
}

const ShieldIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500 mb-4">
    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>
    <path d="m9 12 2 2 4-4"/>
  </svg>
);

export default function AdminReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Modal state
  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [action, setAction] = useState<'dismiss' | 'hide' | 'delete' | null>(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Moved fetchReports up and wrapped it in useCallback
  const fetchReports = useCallback(async () => {
    try {
      const data = await getOpenReports();
      setReports(data.data || []);
    } catch (err) {
      setError("Failed to load reports.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Now useEffect can safely call it
  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  async function handleResolve() {
    if (!selectedReport || !action) return;
    setSubmitting(true);
    try {
      await resolveReport(selectedReport, action, note);
      // Remove the resolved report from the list
      setReports((prev) => prev.filter((r) => r._id !== selectedReport));
      setSelectedReport(null);
      setNote("");
      setAction(null);
    } catch (err) {
      alert("Failed to resolve report.");
    } finally {
      setSubmitting(false);
    }
  }

  function openModal(reportId: string, act: 'dismiss' | 'hide' | 'delete') {
    setSelectedReport(reportId);
    setAction(act);
    setNote("");
  }

  if (loading) return <div className="p-10 text-center text-brand-steel">Loading reports...</div>;

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-brand-navy mb-8">Moderation Reports</h1>
      {error && <div className="bg-brand-maroon/10 text-brand-maroon p-4 rounded-md mb-4">{error}</div>}

      {reports.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-brand-steel/30 rounded-lg bg-background flex flex-col items-center justify-center">
          <ShieldIcon />
          <p className="text-brand-steel text-lg">No open reports. The community is safe!</p>
        </div>
      ) : (
        <div className="bg-background border border-brand-steel/30 rounded-lg overflow-hidden shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-brand-tan/30 text-brand-navy border-b border-brand-steel/30">
                <th className="p-4 font-semibold">Target</th>
                <th className="p-4 font-semibold">Reason</th>
                <th className="p-4 font-semibold">Reporter ID</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => (
                <tr key={report._id} className="border-b border-brand-steel/20 hover:bg-brand-tan/10 transition-colors">
                  <td className="p-4 text-brand-coffee font-medium capitalize">
                    {report.targetType} <br/>
                    <span className="text-xs text-brand-steel">{report.targetId}</span>
                  </td>
                  <td className="p-4 text-brand-coffee">{report.reason}</td>
                  <td className="p-4 text-brand-steel text-sm">{report.reporterId}</td>
                  <td className="p-4 text-right space-x-3">
                    <button 
                      onClick={() => openModal(report._id, 'dismiss')}
                      className="text-brand-steel font-semibold text-sm hover:underline transition-colors hover:scale-105"
                    >
                      Dismiss
                    </button>
                    <button 
                      onClick={() => openModal(report._id, 'hide')}
                      className="text-brand-navy font-semibold text-sm hover:underline transition-colors hover:scale-105"
                    >
                      Hide
                    </button>
                    <button 
                      onClick={() => openModal(report._id, 'delete')}
                      className="text-brand-maroon font-semibold text-sm hover:underline transition-colors hover:scale-105"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal for Confirming Action */}
      {selectedReport && action && (
        <div className="fixed inset-0 bg-brand-navy/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-background border-2 border-brand-tan rounded-xl p-8 max-w-md w-full shadow-2xl">
            <h3 className="text-2xl font-bold text-brand-navy mb-2 capitalize">{action} Content</h3>
            <p className="text-brand-coffee mb-6">
              Are you sure you want to <strong>{action}</strong> this content? This action is logged and the author will be notified.
            </p>
            
            <label className="block text-sm font-semibold text-brand-navy mb-2">Admin Note (Optional)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full border border-brand-steel/40 rounded-md p-2 focus:ring-2 focus:ring-brand-navy outline-none transition-all mb-6"
              rows={3}
              placeholder="Reason for this action..."
            />

            <div className="flex justify-end gap-4">
              <button 
                onClick={() => setSelectedReport(null)}
                className="px-6 py-2 rounded-lg border-2 border-brand-navy text-brand-navy font-bold hover:bg-brand-navy hover:text-background transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleResolve}
                disabled={submitting}
                className={`border-2 px-6 py-2 rounded-lg font-bold transition-all hover:text-background
                  ${action === 'dismiss' ? 'border-brand-steel text-brand-steel hover:bg-brand-steel' : ''}
                  ${action === 'hide' ? 'border-brand-navy text-brand-navy hover:bg-brand-navy' : ''}
                  ${action === 'delete' ? 'border-brand-maroon text-brand-maroon hover:bg-brand-maroon' : ''}
                `}
              >
                {submitting ? "Processing..." : `Confirm ${action}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}