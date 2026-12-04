import { serverGet } from '@/lib/api.server';
import { PaginatedPosts, SinglePost, Post } from './types';

// Helper interface for the raw backend response
interface BackendPaginatedResponse<T> {
  data: T[];
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
  };
}

export async function getPublicPosts(params: { page?: number; tag?: string; q?: string }) {
  // Cast the response to the correct type
  const response = await serverGet<BackendPaginatedResponse<Post>>('/api/posts', { 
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
  return serverGet<{
    author: {
      _id: string;
      name: string;
      joinDate: string;
      [key: string]: unknown;
    };
    posts: {
      data: Post[];
      meta?: {
        total?: number;
        page?: number;
        limit?: number;
      };
    };
  }>(`/api/authors/${id}`, { params: { page }, auth: false });
}

export async function getPostsByTag(tag: string, page: number = 1) {
  return serverGet<BackendPaginatedResponse<Post>>(`/api/tags/${tag}/posts`, {
    params: { page },
    auth: false,
  });
}
//The PDF says the Published Blog Post Detail page must be ISR (Incremental Static Regeneration).
//But the Blog List page (which you are building) is Dynamic SSR (it changes based on the ?q= search query and page number).
//  //So fetching without caching is perfectly correct here.