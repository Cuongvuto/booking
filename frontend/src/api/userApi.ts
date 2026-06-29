import axiosClient from './axiosClient';
import type { User } from '../types/user';

/** GET /users — fetch all users (Admin only) */
export const getUsers = async (): Promise<User[]> => {
  const res = await axiosClient.get<User[]>('/users');
  return res.data;
};
