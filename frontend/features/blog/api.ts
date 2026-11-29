import { serverGet } from '@/lib/api.server';
import { PaginatedPosts, Post } from './types';
import { SinglePost } from './types';

export async function getPublicPosts(params: { page?: number; tag?: string; q?: string }) {
  const response = await serverGet<any>('/api/posts', { 
    params, 
    auth: false, 
  });

  return {
    items: response.data || [],
    total: response.meta?.total || 0,
    page: response.meta?.page || 1,
    limit: response.meta?.limit || 10,
  } as PaginatedPosts;
}

export async function getPostById(id: string) {
  return serverGet<SinglePost>(`/api/posts/${id}`, { auth: false });
}
export async function getAuthorProfile(id: string, page: number = 1) {
  return serverGet<any>(`/api/authors/${id}`, {
    params: { page },
    auth: false,
  });
}

export async function getPostsByTag(tag: string, page: number = 1) {
  return serverGet<any>(`/api/tags/${tag}/posts`, {
    params: { page },
    auth: false,
  });
}



//The PDF says the Published Blog Post Detail page must be ISR (Incremental Static Regeneration).
//But the Blog List page (which you are building) is Dynamic SSR (it changes based on the ?q= search query and page number).
//  //So fetching without caching is perfectly correct here.