import axiosClient from './axiosClient';

export interface ChatMessage {
  id: number;
  content: string;
  created_at: string;
  sender: {
    id: string;
    email: string;
    role: string;
  };
}

export interface ChatRoom {
  id: string;
  status: 'open' | 'closed';
  created_at: string;
  updated_at: string;
  client: {
    id: string;
    email: string;
  };
}

/** GET /chat/rooms/active — Fetch or create client's active room */
export const getActiveRoom = async (): Promise<ChatRoom> => {
  const res = await axiosClient.get<ChatRoom>('/chat/rooms/active');
  return res.data;
};

/** GET /chat/rooms/:id/messages — Fetch message logs for a room */
export const getRoomMessages = async (roomId: string): Promise<ChatMessage[]> => {
  const res = await axiosClient.get<ChatMessage[]>(`/chat/rooms/${roomId}/messages`);
  return res.data;
};

/** GET /chat/rooms — List all support rooms (Admin/Staff only) */
export const getAllRooms = async (): Promise<ChatRoom[]> => {
  const res = await axiosClient.get<ChatRoom[]>('/chat/rooms');
  return res.data;
};

/** PATCH /chat/rooms/:id/close — Close a room (Resolve ticket) */
export const closeRoom = async (roomId: string): Promise<ChatRoom> => {
  const res = await axiosClient.patch<ChatRoom>(`/chat/rooms/${roomId}/close`);
  return res.data;
};
