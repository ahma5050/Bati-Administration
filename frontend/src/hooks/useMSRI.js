import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export function useLeaderboardQuery() {
  return useQuery({
    queryKey: ['msri-leaderboard'],
    queryFn: async () => {
      const res = await fetch('/api/msri/leaderboard', { credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to load MSRI leaderboard.');
      return data;
    },
  });
}

export function useRatingsQuery() {
  return useQuery({
    queryKey: ['msri-ratings'],
    queryFn: async () => {
      const res = await fetch('/api/msri/ratings', { credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to load sector ratings.');
      return data.ratings || [];
    },
  });
}

export function useSubmitRating() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ ticketID, stars, comment }) => {
      const res = await fetch('/api/msri/rate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ ticketID, stars, comment }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to submit rating.');
      return data.rating;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['msri-leaderboard'] });
      queryClient.invalidateQueries({ queryKey: ['msri-ratings'] });
    },
  });
}

export function useMSRIConfigQuery(enabled = false) {
  return useQuery({
    queryKey: ['msri-config'],
    enabled,
    queryFn: async () => {
      const res = await fetch('/api/msri/config', { credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to load MSRI config.');
      return data;
    },
  });
}

export function useUpdateMSRIConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const res = await fetch('/api/msri/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update MSRI config.');
      return data.config;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['msri-config'] });
      queryClient.invalidateQueries({ queryKey: ['msri-leaderboard'] });
    },
  });
}

export function useModerateRating() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ ratingId, isExpunged, expungedReason }) => {
      const res = await fetch(`/api/msri/moderate/${ratingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isExpunged, expungedReason }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to moderate rating.');
      return data.rating;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['msri-ratings'] });
      queryClient.invalidateQueries({ queryKey: ['msri-leaderboard'] });
    },
  });
}
