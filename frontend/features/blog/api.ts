import { serverGet } from '@/lib/api.server';
import { PaginatedPosts, SinglePost, Post } from './types';
import { Itinerary } from '@/features/itineraries/api';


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

export async function getAuthorItineraries(id: string, authorName: string) {
  try {
    // 1. Fetch from the backend with the max allowed limit (50)
    const res = await serverGet<{
      items: Array<{
        id: string;
        title: string;
        countries: string[];
        startDate: string;
        daysCount: number;
        cities: string[];
        author: { name: string }; // <--- Matches backend exactly
        updatedAt: string;
      }>
    }>('/api/shared-itineraries', {
      params: { limit: 50 }, 
      auth: false,
    });
    
    const items = res.items || [];

    // 2. Filter by the nested author.name
    const filtered = items.filter(
      it => it.author && it.author.name.toLowerCase() === authorName.toLowerCase()
    );

    // 3. Map it to exactly what <ItineraryCard /> expects
    return filtered.map(it => ({
      id: it.id,
      title: it.title,
      countries: it.countries,
      startDate: it.startDate,
      daysCount: it.daysCount,
      visibility: 'public', // Since it comes from the public endpoint
      isHidden: false,
      createdAt: it.updatedAt,
      updatedAt: it.updatedAt,
    })) as Itinerary[];
    
  } catch (error) {
    console.error("Failed to fetch author itineraries:", error);
    return [];
  }
}
//The PDF says the Published Blog Post Detail page must be ISR (Incremental Static Regeneration).
//But the Blog List page (which you are building) is Dynamic SSR (it changes based on the ?q= search query and page number).
//  //So fetching without caching is perfectly correct here.