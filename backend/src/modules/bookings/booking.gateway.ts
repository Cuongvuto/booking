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
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class BookingGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(BookingGateway.name);

  handleConnection(client: Socket) {
    this.logger.log(`Client connected to booking gateway: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected from booking gateway: ${client.id}`);
  }

  @SubscribeMessage('join_showtime')
  handleJoinShowtime(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { showtimeId: string },
  ) {
    client.join(`showtime_${data.showtimeId}`);
    this.logger.log(`Client ${client.id} joined room showtime_${data.showtimeId}`);
  }

  @SubscribeMessage('leave_showtime')
  handleLeaveShowtime(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { showtimeId: string },
  ) {
    client.leave(`showtime_${data.showtimeId}`);
    this.logger.log(`Client ${client.id} left room showtime_${data.showtimeId}`);
  }

  broadcastSeatUpdate(
    showtimeId: string,
    event: 'seats_held' | 'seats_booked' | 'seats_released',
    seatIds: string[],
  ) {
    this.server.to(`showtime_${showtimeId}`).emit('seat_update', {
      event,
      seatIds,
    });
    this.logger.log(`Broadcasted seat update to showtime_${showtimeId}: ${event} [${seatIds.join(', ')}]`);
  }
}
