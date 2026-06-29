import axiosClient from './axiosClient';
import type { Booking, CreateBookingPayload } from '../types/booking';

/** POST /bookings — create a pending booking (holds seats) */
export const createBooking = async (payload: CreateBookingPayload): Promise<Booking> => {
  const res = await axiosClient.post<Booking>('/bookings', payload);
  return res.data;
};

/** POST /bookings/calculate-price — calculate booking price details */
export const calculateBookingPrice = async (payload: CreateBookingPayload): Promise<any> => {
  const res = await axiosClient.post<any>('/bookings/calculate-price', payload);
  return res.data;
};

/** GET /bookings/me — fetch bookings of the logged in user */
export const getMyBookings = async (): Promise<Booking[]> => {
  const res = await axiosClient.get<Booking[]>('/bookings/me');
  return res.data;
};

/** GET /bookings — fetch all bookings (Admin only) */
export const getAllBookings = async (): Promise<Booking[]> => {
  const res = await axiosClient.get<Booking[]>('/bookings');
  return res.data;
};

/** GET /bookings/:id — fetch single booking details */
export const getBookingById = async (id: string): Promise<Booking> => {
  const res = await axiosClient.get<Booking>(`/bookings/${id}`);
  return res.data;
};

/** PATCH /bookings/:id/confirm — confirm booking and seats (paid) */
export const confirmBooking = async (id: string): Promise<Booking> => {
  const res = await axiosClient.patch<Booking>(`/bookings/${id}/confirm`);
  return res.data;
};

/** PATCH /bookings/:id/cancel — cancel booking and release seats */
export const cancelBooking = async (id: string): Promise<Booking> => {
  const res = await axiosClient.patch<Booking>(`/bookings/${id}/cancel`);
  return res.data;
};

/** GET /bookings/coupons/validate/:code — validate coupon code */
export const validateCoupon = async (code: string): Promise<any> => {
  const res = await axiosClient.get<any>(`/bookings/coupons/validate/${code}`);
  return res.data;
};

/** GET /bookings/coupons/admin — fetch all coupons (Admin) */
export const getAllCouponsAdmin = async (): Promise<any[]> => {
  const res = await axiosClient.get<any[]>('/bookings/coupons/admin');
  return res.data;
};

/** POST /bookings/coupons — create a coupon (Admin) */
export const createCoupon = async (payload: any): Promise<any> => {
  const res = await axiosClient.post<any>('/bookings/coupons', payload);
  return res.data;
};

/** PATCH /bookings/coupons/:id — update a coupon (Admin) */
export const updateCoupon = async (id: string, payload: any): Promise<any> => {
  const res = await axiosClient.patch<any>(`/bookings/coupons/${id}`, payload);
  return res.data;
};

/** DELETE /bookings/coupons/:id — delete a coupon (Admin) */
export const deleteCoupon = async (id: string): Promise<void> => {
  await axiosClient.delete(`/bookings/coupons/${id}`);
};

/** GET /bookings/food-beverages — fetch food and beverages */
export const getFoodBeverages = async (includeInactive = false): Promise<any[]> => {
  const res = await axiosClient.get<any[]>(`/bookings/food-beverages?includeInactive=${includeInactive}`);
  return res.data;
};

/** POST /bookings/food-beverages — create F&B item (Admin, multipart/form-data) */
export const createFoodBeverage = async (formData: FormData): Promise<any> => {
  const res = await axiosClient.post<any>('/bookings/food-beverages', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};

/** PATCH /bookings/food-beverages/:id — update F&B item (Admin, multipart/form-data) */
export const updateFoodBeverage = async (id: string, formData: FormData): Promise<any> => {
  const res = await axiosClient.patch<any>(`/bookings/food-beverages/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};

/** DELETE /bookings/food-beverages/:id — delete F&B item (Admin) */
export const deleteFoodBeverage = async (id: string): Promise<void> => {
  await axiosClient.delete(`/bookings/food-beverages/${id}`);
};
