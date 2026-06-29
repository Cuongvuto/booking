import axiosClient from './axiosClient';
import type { Showtime, CreateShowtimePayload } from '../types/showtime';

/** GET /showtimes — fetch all showtimes, optionally filtered by movie ID */
export const getShowtimes = async (movieId?: string): Promise<Showtime[]> => {
  const url = movieId ? `/showtimes?movieId=${movieId}` : '/showtimes';
  const res = await axiosClient.get<Showtime[]>(url);
  return res.data;
};

/** GET /showtimes/:id — fetch showtime details with seat layout */
export const getShowtimeById = async (id: string): Promise<Showtime> => {
  const res = await axiosClient.get<Showtime>(`/showtimes/${id}`);
  return res.data;
};

/** POST /showtimes — create a new showtime (Admin/Staff only) */
export const createShowtime = async (payload: CreateShowtimePayload): Promise<Showtime> => {
  const res = await axiosClient.post<Showtime>('/showtimes', payload);
  return res.data;
};

/** PATCH /showtimes/:id — update showtime details (Admin/Staff only) */
export const updateShowtime = async (id: string, payload: Partial<CreateShowtimePayload>): Promise<Showtime> => {
  const res = await axiosClient.patch<Showtime>(`/showtimes/${id}`, payload);
  return res.data;
};

/** DELETE /showtimes/:id — delete showtime (Admin only) */
export const deleteShowtime = async (id: string): Promise<void> => {
  await axiosClient.delete(`/showtimes/${id}`);
};
