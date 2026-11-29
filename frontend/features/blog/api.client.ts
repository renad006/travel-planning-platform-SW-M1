import { api } from '@/lib/api';
export async function submitReport(data: { targetType: 'post' | 'comment' | 'review' | 'itinerary', targetId: string, reason: string }) {
  return api.post('/api/reports', data);
}

export async function getMyPosts(page: number = 1) {
  return api.get<any>('/api/posts/mine', { params: { page } });
}

export async function deleteMyPost(postId: string) {
  return api.delete(`/api/posts/${postId}`);
}

export async function updatePost(postId: string, data: any) {
  return api.patch(`/api/posts/${postId}`, data);
}

// We also need a way to fetch a single post for the edit form (client-side)
export async function getMyPostById(postId: string) {
  return api.get<any>(`/api/posts/${postId}`);
}