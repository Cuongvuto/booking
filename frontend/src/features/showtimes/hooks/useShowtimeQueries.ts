import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getShowtimes,
  getShowtimeById,
  createShowtime,
  updateShowtime,
  deleteShowtime,
} from '../../../api/showtimeApi';
import type { CreateShowtimePayload } from '../../../types/showtime';

export const SHOWTIMES_QUERY_KEY = ['showtimes'];
export const SHOWTIME_DETAIL_KEY = (id: string) => ['showtimes', id];

export function useShowtimes(movieId?: string) {
  return useQuery({
    queryKey: movieId ? ['showtimes', { movieId }] : SHOWTIMES_QUERY_KEY,
    queryFn: () => getShowtimes(movieId),
  });
}

export function useShowtime(id: string) {
  return useQuery({
    queryKey: SHOWTIME_DETAIL_KEY(id),
    queryFn: () => getShowtimeById(id),
    enabled: !!id,
  });
}

export function useCreateShowtime() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateShowtimePayload) => createShowtime(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SHOWTIMES_QUERY_KEY });
    },
  });
}

export function useUpdateShowtime() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateShowtimePayload> }) =>
      updateShowtime(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: SHOWTIMES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: SHOWTIME_DETAIL_KEY(variables.id) });
    },
  });
}

export function useDeleteShowtime() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteShowtime(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SHOWTIMES_QUERY_KEY });
    },
  });
}
