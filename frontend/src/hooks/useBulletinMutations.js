import { useMutation, useQueryClient } from '@tanstack/react-query';

/**
 * Optimistic UI mutations for bulletin like/dislike interactions with
 * automatic state rollback if the server request fails.
 */
export function useLikeBulletin({ userId, onOptimisticUpdate, onRollback }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ postId }) => {
      const res = await fetch(`/baseApi/PostRouter/like/${postId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to like bulletin.');
      return data;
    },
    onMutate: async ({ postId }) => {
      await queryClient.cancelQueries({ queryKey: ['bulletins'] });
      const prevCache = queryClient.getQueryData(['bulletins']);
      if (typeof onOptimisticUpdate === 'function') {
        onOptimisticUpdate(postId, 'like');
      }
      return { prevCache, postId };
    },
    onError: (_err, { postId }, context) => {
      if (context?.prevCache) {
        queryClient.setQueryData(['bulletins'], context.prevCache);
      }
      if (typeof onRollback === 'function') {
        onRollback(postId);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['bulletins'] });
    },
  });
}

export function useDislikeBulletin({ userId, onOptimisticUpdate, onRollback }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ postId }) => {
      const res = await fetch(`/baseApi/PostRouter/dislike/${postId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to dislike bulletin.');
      return data;
    },
    onMutate: async ({ postId }) => {
      await queryClient.cancelQueries({ queryKey: ['bulletins'] });
      const prevCache = queryClient.getQueryData(['bulletins']);
      if (typeof onOptimisticUpdate === 'function') {
        onOptimisticUpdate(postId, 'dislike');
      }
      return { prevCache, postId };
    },
    onError: (_err, { postId }, context) => {
      if (context?.prevCache) {
        queryClient.setQueryData(['bulletins'], context.prevCache);
      }
      if (typeof onRollback === 'function') {
        onRollback(postId);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['bulletins'] });
    },
  });
}
