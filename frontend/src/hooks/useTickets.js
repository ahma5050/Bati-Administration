import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export function useTicketsQuery(filters = {}) {
  const params = new URLSearchParams();
  if (filters.status && filters.status !== 'ALL') params.set('status', filters.status);
  if (filters.priority && filters.priority !== 'ALL') params.set('priority', filters.priority);
  const queryString = params.toString();

  return useQuery({
    queryKey: ['tickets', filters],
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const res = await fetch(`/api/tickets${queryString ? `?${queryString}` : ''}`, {
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to load civic tickets.');
      return data.tickets || [];
    },
  });
}

export function useCreateTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload) => {
      const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData;
      const res = await fetch('/api/tickets', {
        method: 'POST',
        ...(isFormData ? {} : { headers: { 'Content-Type': 'application/json' } }),
        credentials: 'include',
        body: isFormData ? payload : JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to submit ticket.');
      return data.ticket;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
    },
  });
}

export function useUpdateTicketStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status, priority, resolutionNote }) => {
      const res = await fetch(`/api/tickets/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status, priority, resolutionNote }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update ticket.');
      return data.ticket;
    },
    // Optimistic UI update with automatic rollback on failure
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ['tickets'] });
      const previousQueries = queryClient.getQueriesData({ queryKey: ['tickets'] });

      queryClient.setQueriesData({ queryKey: ['tickets'] }, (old) => {
        if (!Array.isArray(old)) return old;
        return old.map((ticket) =>
          ticket.ticketID === variables.id || ticket._id === variables.id
            ? {
                ...ticket,
                status: variables.status || ticket.status,
                priority: variables.priority || ticket.priority,
                resolutionNote:
                  variables.resolutionNote !== undefined
                    ? variables.resolutionNote
                    : ticket.resolutionNote,
              }
            : ticket
        );
      });

      return { previousQueries };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousQueries) {
        context.previousQueries.forEach(([key, data]) => {
          queryClient.setQueryData(key, data);
        });
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
    },
  });
}

export const useResolveTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, resolutionNote }) => {
      const res = await fetch(`/api/tickets/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: 'Resolved', resolutionNote }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to resolve ticket.');
      return data.ticket;
    },
    onMutate: async ({ id, resolutionNote }) => {
      await queryClient.cancelQueries({ queryKey: ['tickets'] });
      const previousQueries = queryClient.getQueriesData({ queryKey: ['tickets'] });

      queryClient.setQueriesData({ queryKey: ['tickets'] }, (old) => {
        if (!Array.isArray(old)) return old;
        return old.map((ticket) =>
          ticket.ticketID === id || ticket._id === id
            ? { ...ticket, status: 'Resolved', resolutionNote }
            : ticket
        );
      });

      return { previousQueries };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousQueries) {
        context.previousQueries.forEach(([key, data]) => {
          queryClient.setQueryData(key, data);
        });
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
    },
  });
};
