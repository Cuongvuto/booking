import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getTheaters,
  getTheaterById,
  createTheater,
  updateTheater,
  deleteTheater,
  createRoom,
  deleteRoom,
} from '../../../api/theaterApi';
import type { CreateTheaterPayload, CreateRoomPayload } from '../../../types/theater';

export const THEATERS_QUERY_KEY = ['theaters'];
export const THEATER_DETAIL_KEY = (id: string) => ['theaters', id];

export function useTheaters() {
  return useQuery({
    queryKey: THEATERS_QUERY_KEY,
    queryFn: getTheaters,
  });
}

export function useTheater(id: string) {
  return useQuery({
    queryKey: THEATER_DETAIL_KEY(id),
    queryFn: () => getTheaterById(id),
    enabled: !!id,
  });
}

export function useCreateTheater() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTheaterPayload) => createTheater(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: THEATERS_QUERY_KEY });
    },
  });
}

export function useUpdateTheater() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateTheaterPayload> }) =>
      updateTheater(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: THEATERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: THEATER_DETAIL_KEY(variables.id) });
    },
  });
}

export function useDeleteTheater() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTheater(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: THEATERS_QUERY_KEY });
    },
  });
}

export function useCreateRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ theaterId, payload }: { theaterId: string; payload: CreateRoomPayload }) =>
      createRoom(theaterId, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: THEATERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: THEATER_DETAIL_KEY(variables.theaterId) });
    },
  });
}

export function useDeleteRoom({ theaterId }: { theaterId: string }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (roomId: string) => deleteRoom(roomId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: THEATERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: THEATER_DETAIL_KEY(theaterId) });
    },
  });
}
