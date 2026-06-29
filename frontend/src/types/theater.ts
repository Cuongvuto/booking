export interface Room {
  id: string;
  name: string;
  totalSeats: number;
  roomType: string;
  createdAt: string;
  theater?: Theater;
}

export interface Theater {
  id: string;
  name: string;
  address: string;
  hotline?: string;
  pricing?: any;
  rooms?: Room[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTheaterPayload {
  name: string;
  address: string;
  hotline?: string;
  pricing?: any;
}

export interface CreateRoomPayload {
  name: string;
  totalSeats: number;
  roomType: string;
}
