import type { Movie } from './movie';
import type { Room } from './theater';

export type SeatStatus = 'available' | 'holding' | 'booked';
export type SeatType = 'normal' | 'vip';

export interface Seat {
  id: string;
  seat_number: string;
  type: SeatType;
}

export interface ShowtimeSeat {
  id: string;
  status: SeatStatus;
  hold_expires_at: string | null;
  seat: Seat;
}

export interface Showtime {
  id: string;
  movie: Movie;
  room: Room;
  start_time: string;
  end_time: string;
  showtime_seats?: ShowtimeSeat[];
}

export interface CreateShowtimePayload {
  movieId: string;
  roomId: string;
  start_time: string;
  end_time: string;
}
