// src/modules/chat/entities/chat-room.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Message } from './message.entity';

export enum ChatRoomStatus {
  OPEN = 'open',     // Đang cần hỗ trợ
  CLOSED = 'closed', // Đã giải quyết xong
}

@Entity('chat_rooms')
export class ChatRoom {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: ChatRoomStatus, default: ChatRoomStatus.OPEN })
  status: ChatRoomStatus;

  // Quan hệ N-1: Nhiều phòng chat (theo thời gian) có thể thuộc về 1 Khách hàng
  @ManyToOne(() => User)
  @JoinColumn({ name: 'client_id' })
  client: User;

  // Quan hệ 1-N: 1 Phòng chat thì có nhiều Tin nhắn bên trong
  @OneToMany(() => Message, (message) => message.chat_room)
  messages: Message[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}