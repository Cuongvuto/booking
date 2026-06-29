// src/modules/chat/entities/message.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ChatRoom } from './chat-room.entity';
import { User } from '../../users/entities/user.entity';

@Entity('messages')
export class Message {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  content: string; // Nội dung tin nhắn chat

  // Quan hệ N-1: Nhiều tin nhắn nằm trong 1 Phòng chat (Xóa phòng chat thì xóa hết tin nhắn)
  @ManyToOne(() => ChatRoom, (chatRoom) => chatRoom.messages, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'chat_room_id' })
  chat_room: ChatRoom;

  // Quan hệ N-1: Nhiều tin nhắn có thể được gửi từ 1 Người dùng (Khách hoặc Nhân viên)
  @ManyToOne(() => User)
  @JoinColumn({ name: 'sender_id' })
  sender: User;

  @CreateDateColumn()
  created_at: Date;
}