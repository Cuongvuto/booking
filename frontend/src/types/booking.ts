import type { Showtime } from './showtime';

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';

export interface Booking {
  id: string;
  user?: {
    id: string;
    email: string;
    fullName: string;
  };
  showtime: Showtime;
  total_price: number;
  status: BookingStatus;
  showtime_seats?: {
    id: string;
    seat?: {
      id: string;
      seat_number: string;
      type: string;
    };
    status: string;
  }[];
  items?: { name: string; price: number; quantity: number }[] | null;
  couponCode?: string | null;
  discountAmount?: number;
  created_at: string;
}

export interface CreateBookingPayload {
  showtimeId: string;
  showtimeSeatIds: string[];
  items?: { name: string; price: number; quantity: number }[];
  couponCode?: string;
}
