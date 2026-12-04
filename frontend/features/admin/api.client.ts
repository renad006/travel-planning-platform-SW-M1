import { api } from '@/lib/api';

export async function getOpenReports(page: number = 1) {
  return api.get<{ data: { _id: string; targetType: string; targetId: string; reporterId: string; reason: string }[] }>('/api/admin/reports', { params: { page } });
}

export async function resolveReport(reportId: string, action: 'dismiss' | 'hide' | 'delete', note?: string) {
  return api.patch(`/api/admin/reports/${reportId}`, { action, note });
}

export async function getAuditLogs(page: number = 1) {
  const response = awaitapi.get<{ data: { _id: string; targetType: string; targetId: string; reporterId: string; reason: string }[] }>('/api/admin/audit-logs', { params: { page } });
  // Handle different possible shapes from the backend
  if (Array.isArray(response)) return response;
  if (response.data) return response.data;
  if (response.items) return response.items;
  return [];
}