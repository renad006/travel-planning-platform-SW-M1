import { api } from '@/lib/api';

export async function getMyPosts(page: number = 1) {
  return api.get<any>('/api/posts/mine', { params: { page } });
}