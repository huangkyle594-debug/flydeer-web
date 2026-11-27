import { queryOptions } from '@tanstack/react-query'
import { fetchPost, fetchPosts } from '@/features/posts/api.ts'

export const postsQueryOptions = queryOptions({
    queryKey: ['posts'],
    queryFn: fetchPosts,
})

export function postQueryOptions(postId: string) {
    return queryOptions({
        queryKey: ['posts', postId],
        queryFn: () => fetchPost(postId),
    })
}