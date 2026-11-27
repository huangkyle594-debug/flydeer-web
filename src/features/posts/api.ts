import { apiGet } from '@/lib/http.ts'

export interface Post {
  id: number
  title: string
  body: string
  userId: number
}

export function fetchPosts() {
  return apiGet<Post[]>('/posts')
}

export function fetchPost(postId: string) {
  return apiGet<Post>(`/posts/${postId}`)
}