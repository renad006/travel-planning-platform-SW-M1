
import { api } from '@/lib/api';

export async function getOpenReports(page: number = 1) {
  return api.get<{
    data: {
      _id: string;
      targetType: string;
      targetId: string;
      reporterId: string;
      reason: string;
    }[];
  }>('/api/admin/reports', { params: { page } });
}

export async function resolveReport(
  reportId: string,
  action: 'dismiss' | 'hide' | 'delete',
  note?: string
) {
  return api.patch(`/api/admin/reports/${reportId}`, { action, note });
}


export type AuditLog = {
  _id: string;
  action: string;
  targetType: string;
  targetId: string;
  actorId: string;
  timestamp: string;
};

export type AuditLogFilters = { action?: string; targetType?: string; from?: string; to?: string };

export async function getAuditLogs(page: number = 1, filters: AuditLogFilters = {}) {
  return api.get<{ items: AuditLog[]; total: number; page: number; limit: number }>('/api/admin/audit-logs', {
    params: { page, ...filters },
  });
}

export async function adminHideContent(type: 'post' | 'comment' | 'review' | 'itinerary', id: string) {
  return api.patch(`/api/admin/content/${type}/${id}/hide`);
}

export async function adminDeleteContent(type: 'post' | 'comment' | 'review' | 'itinerary', id: string) {
  return api.delete(`/api/admin/content/${type}/${id}`);
}
