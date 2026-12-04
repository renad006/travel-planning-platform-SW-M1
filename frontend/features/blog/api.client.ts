import { api } from '@/lib/api';
import { Post } from './types';

export async function submitReport(data: { targetType: 'post' | 'comment' | 'review' | 'itinerary', targetId: string, reason: string }) {
  return api.post('/api/reports', data);
}

export async function getMyPosts(page: number = 1) {
  return api.get<{ data: Post[]; meta: { total: number; page: number; limit: number } }>('/api/posts/mine', { params: { page } });
}

export async function deleteMyPost(postId: string) {
  return api.delete(`/api/posts/${postId}`);
}

export async function updatePost(postId: string, data: { title?: string; body?: string; tags?: string[]; status?: string }) {
  return api.patch(`/api/posts/${postId}`, data);
}

export async function getMyPostById(postId: string) {
  return api.get<Post>(`/api/posts/${postId}`);
}

export async function uploadPostImage(postId: string, file: File) {
  const formData = new FormData();
  formData.append('file', file);
  
  return api.post(`/api/posts/${postId}/images`, formData);
}

export async function attachItineraryToPost(postId: string, itineraryId: string) {
  return api.patch(`/api/posts/${postId}/itinerary`, { itineraryId });
}

export async function getMyItineraries() {
  return api.get<{ data: { _id: string; title: string; countries: string[] }[] }>('/api/itineraries?limit=50');
}