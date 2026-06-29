import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ChatService } from './chat.service';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ChatGateway.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly chatService: ChatService,
  ) {}

  // Authenticate socket on connection
  async handleConnection(client: Socket) {
    try {
      const authHeader = client.handshake.auth?.token || client.handshake.query?.token;
      if (!authHeader) {
        this.logger.warn(`Connection rejected: No token provided.`);
        client.disconnect();
        return;
      }

      // Handle Bearer prefix if exists
      const token = authHeader.startsWith('Bearer ') ? authHeader.substring(7) : authHeader;
      const payload = await this.jwtService.verifyAsync(token);
      client.data.user = {
        id: payload.sub,
        email: payload.email,
        role: payload.role,
      };
      
      // If user is admin/staff, join the general admins room to track active sessions
      if (client.data.user.role === 'admin' || client.data.user.role === 'staff') {
        client.join('admin_rooms_tracker');
      }

      this.logger.log(`Client authenticated: ${payload.email} (${client.id})`);
    } catch (err) {
      this.logger.error(`Connection rejected: JWT validation failed. Error: ${err.message}`);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  // Join a specific support chat room
  @SubscribeMessage('join_room')
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string },
  ) {
    const user = client.data.user;
    if (!user) {
      client.disconnect();
      return;
    }

    const roomId = data.roomId;
    
    // Safety check: ensure room exists
    try {
      const room = await this.chatService.findRoomById(roomId);
      
      // Validate client belongs to the room (admins/staff can join any room)
      if (user.role !== 'admin' && user.role !== 'staff' && room.client.id !== user.id) {
        this.logger.warn(`Unauthorized join request to room ${roomId} by client ${user.email}`);
        client.emit('error', { message: 'Không có quyền truy cập phòng chat này' });
        return;
      }

      client.join(`chat_room_${roomId}`);
      this.logger.log(`User ${user.email} joined socket room chat_room_${roomId}`);
      client.emit('joined_room', { roomId });
    } catch (err) {
      client.emit('error', { message: 'Phòng chat không tồn tại' });
    }
  }

  // Send message and broadcast it to the room
  @SubscribeMessage('send_message')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string; content: string },
  ) {
    const user = client.data.user;
    if (!user) {
      client.disconnect();
      return;
    }

    const { roomId, content } = data;
    if (!content || content.trim() === '') return;

    try {
      // Save message to database
      const savedMessage = await this.chatService.saveMessage(roomId, user.id, content);

      // Broadcast the message to all clients in the room
      this.server.to(`chat_room_${roomId}`).emit('new_message', savedMessage);

      // Broadcast an update notice to all admins tracking support rooms
      this.server.to('admin_rooms_tracker').emit('room_updated', {
        roomId,
        lastMessage: content,
        updatedAt: new Date().toISOString(),
      });
      
      this.logger.log(`Message in room ${roomId} by ${user.email}: ${content}`);
    } catch (err) {
      this.logger.error(`Error saving message: ${err.message}`);
      client.emit('error', { message: 'Gửi tin nhắn thất bại' });
    }
  }

  // Broadcast to the room that the chat has been closed/resolved
  emitRoomClosed(roomId: string) {
    this.server.to(`chat_room_${roomId}`).emit('room_closed', { roomId });
    // Notify admin tracker that the room state is closed
    this.server.to('admin_rooms_tracker').emit('room_updated', {
      roomId,
      status: 'closed',
      updatedAt: new Date().toISOString(),
    });
  }
}
