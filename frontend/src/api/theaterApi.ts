import axiosClient from './axiosClient';
import type { Theater, Room, CreateTheaterPayload, CreateRoomPayload } from '../types/theater';

/** GET /theaters — fetch all theaters */
export const getTheaters = async (): Promise<Theater[]> => {
  const res = await axiosClient.get<Theater[]>('/theaters');
  return res.data;
};

/** GET /theaters/:id — fetch single theater with rooms */
export const getTheaterById = async (id: string): Promise<Theater> => {
  const res = await axiosClient.get<Theater>(`/theaters/${id}`);
  return res.data;
};

/** POST /theaters — create a new theater */
export const createTheater = async (payload: CreateTheaterPayload): Promise<Theater> => {
  const res = await axiosClient.post<Theater>('/theaters', payload);
  return res.data;
};

/** PATCH /theaters/:id — update theater info */
export const updateTheater = async (id: string, payload: Partial<CreateTheaterPayload>): Promise<Theater> => {
  const res = await axiosClient.patch<Theater>(`/theaters/${id}`, payload);
  return res.data;
};

/** DELETE /theaters/:id — delete theater */
export const deleteTheater = async (id: string): Promise<void> => {
  await axiosClient.delete(`/theaters/${id}`);
};

/** POST /theaters/:id/rooms — create a new room */
export const createRoom = async (theaterId: string, payload: CreateRoomPayload): Promise<Room> => {
  const res = await axiosClient.post<Room>(`/theaters/${theaterId}/rooms`, payload);
  return res.data;
};

/** GET /theaters/:id/rooms — fetch rooms of a theater */
export const getRoomsByTheater = async (theaterId: string): Promise<Room[]> => {
  const res = await axiosClient.get<Room[]>(`/theaters/${theaterId}/rooms`);
  return res.data;
};

/** DELETE /theaters/rooms/:roomId — delete a room */
export const deleteRoom = async (roomId: string): Promise<void> => {
  await axiosClient.delete(`/theaters/rooms/${roomId}`);
};
