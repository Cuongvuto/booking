import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChatRoom, ChatRoomStatus } from './entities/chat-room.entity';
import { Message } from './entities/message.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ChatRoom)
    private readonly chatRoomRepository: Repository<ChatRoom>,
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
    private readonly usersService: UsersService,
  ) {}

  // Find or create an open room for a client
  async findOrCreateActiveRoom(clientId: string): Promise<ChatRoom> {
    let room = await this.chatRoomRepository.findOne({
      where: { client: { id: clientId }, status: ChatRoomStatus.OPEN },
      relations: { client: true },
    });

    if (!room) {
      const client = await this.usersService.findOne(clientId);
      if (!client) {
        throw new NotFoundException(`Khách hàng có ID ${clientId} không tồn tại`);
      }
      room = this.chatRoomRepository.create({
        client,
        status: ChatRoomStatus.OPEN,
      });
      room = await this.chatRoomRepository.save(room);
    }
    return room;
  }

  // Get message history for a room
  async getMessages(roomId: string): Promise<Message[]> {
    return this.messageRepository.find({
      where: { chat_room: { id: roomId } },
      relations: { sender: true },
      order: { created_at: 'ASC' },
    });
  }

  // Save a new message
  async saveMessage(roomId: string, senderId: string, content: string): Promise<Message> {
    const room = await this.chatRoomRepository.findOne({ where: { id: roomId } });
    if (!room) {
      throw new NotFoundException(`Phòng chat với ID ${roomId} không tồn tại`);
    }

    const sender = await this.usersService.findOne(senderId);
    if (!sender) {
      throw new NotFoundException(`Người gửi có ID ${senderId} không tồn tại`);
    }

    const newMessage = this.messageRepository.create({
      chat_room: room,
      sender,
      content,
    });

    // Touch the room's updated_at timestamp
    room.updated_at = new Date();
    await this.chatRoomRepository.save(room);

    return this.messageRepository.save(newMessage);
  }

  // List all rooms for Admin/Staff
  async findAllRooms(): Promise<ChatRoom[]> {
    return this.chatRoomRepository.find({
      relations: { client: true },
      order: { updated_at: 'DESC' },
    });
  }

  // Find a specific room
  async findRoomById(roomId: string): Promise<ChatRoom> {
    const room = await this.chatRoomRepository.findOne({
      where: { id: roomId },
      relations: { client: true },
    });
    if (!room) {
      throw new NotFoundException(`Phòng chat với ID ${roomId} không tồn tại`);
    }
    return room;
  }

  // Close/Resolve a support room
  async closeRoom(roomId: string): Promise<ChatRoom> {
    const room = await this.findRoomById(roomId);
    room.status = ChatRoomStatus.CLOSED;
    return this.chatRoomRepository.save(room);
  }
}
