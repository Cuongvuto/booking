import { Controller, Get, Patch, Param, UseGuards, Req } from '@nestjs/common';
import { ChatService } from './chat.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { ChatGateway } from './chat.gateway';

@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(
    private readonly chatService: ChatService,
    private readonly chatGateway: ChatGateway,
  ) {}

  // Admin/Staff endpoint to view all rooms
  @Get('rooms')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  findAllRooms() {
    return this.chatService.findAllRooms();
  }

  // Client endpoint to get or create their own active chat room
  @Get('rooms/active')
  findActiveRoom(@Req() req: any) {
    return this.chatService.findOrCreateActiveRoom(req.user.id);
  }

  // Get messages of a specific room
  @Get('rooms/:id/messages')
  getMessages(@Param('id') id: string) {
    return this.chatService.getMessages(id);
  }

  // Close a support room
  @Patch('rooms/:id/close')
  async closeRoom(@Param('id') id: string) {
    const room = await this.chatService.closeRoom(id);
    this.chatGateway.emitRoomClosed(id);
    return room;
  }
}
