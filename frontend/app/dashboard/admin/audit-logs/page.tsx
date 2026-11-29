"use client";

import { useEffect, useState } from "react";
import { getAuditLogs } from "@/features/admin/api.client";

interface AuditLog {
  _id: string;
  action: string;
  targetType: string;
  targetId: string;
  actorId: string;
  timestamp: string;
}

export default function AuditLogsPage() {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
    async function fetchLogs() {
      try {
        const data = await getAuditLogs();
        console.log("AUDIT LOGS RESPONSE:", data); // <--- ADD THIS
        setLogs(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchLogs();
  }, []);

  if (loading) return <div className="p-10 text-center text-brand-steel">Loading logs...</div>;

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-brand-navy mb-8">Audit Logs</h1>

      {logs.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-brand-steel/30 rounded-lg bg-background">
          <p className="text-brand-steel text-lg">No admin actions have been logged yet.</p>
        </div>
      ) : (
        <div className="bg-background border border-brand-steel/30 rounded-lg overflow-hidden shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-brand-tan/30 text-brand-navy border-b border-brand-steel/30">
                <th className="p-4 font-semibold">Action</th>
                <th className="p-4 font-semibold">Target</th>
                <th className="p-4 font-semibold">Admin ID</th>
                <th className="p-4 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log._id} className="border-b border-brand-steel/20 hover:bg-brand-tan/10 transition-colors">
                  <td className="p-4 text-brand-maroon font-bold text-sm">{log.action}</td>
                  <td className="p-4 text-brand-navy text-sm font-medium">
                    {log.targetType} <br/>
                    <span className="text-xs text-brand-steel">{log.targetId}</span>
                  </td>
                  <td className="p-4 text-brand-coffee text-sm">{log.actorId}</td>
                  <td className="p-4 text-brand-steel text-sm">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}