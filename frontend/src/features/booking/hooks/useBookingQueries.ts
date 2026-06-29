import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createBooking,
  getMyBookings,
  getAllBookings,
  getBookingById,
  confirmBooking,
  cancelBooking,
} from '../../../api/bookingApi';
import type { CreateBookingPayload } from '../../../types/booking';

export const BOOKINGS_QUERY_KEY = ['bookings'];
export const MY_BOOKINGS_QUERY_KEY = ['bookings', 'me'];
export const BOOKING_DETAIL_KEY = (id: string) => ['bookings', id];

export function useMyBookings() {
  return useQuery({
    queryKey: MY_BOOKINGS_QUERY_KEY,
    queryFn: getMyBookings,
  });
}

export function useAllBookings() {
  return useQuery({
    queryKey: BOOKINGS_QUERY_KEY,
    queryFn: getAllBookings,
  });
}

export function useBooking(id: string) {
  return useQuery({
    queryKey: BOOKING_DETAIL_KEY(id),
    queryFn: () => getBookingById(id),
    enabled: !!id,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBookingPayload) => createBooking(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MY_BOOKINGS_QUERY_KEY });
    },
  });
}

export function useConfirmBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => confirmBooking(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: MY_BOOKINGS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: BOOKINGS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: BOOKING_DETAIL_KEY(id) });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => cancelBooking(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: MY_BOOKINGS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: BOOKINGS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: BOOKING_DETAIL_KEY(id) });
    },
  });
}
