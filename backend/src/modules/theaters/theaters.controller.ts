import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { TheatersService } from './theaters.service';
import { CreateTheaterDto } from './dto/create-theater.dto';
import { UpdateTheaterDto } from './dto/update-theater.dto';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('theaters')
export class TheatersController {
  constructor(private readonly theatersService: TheatersService) {}

  // ─── THEATERS ──────────────────────────────────────────────────────────────

  /** POST /theaters — Tạo cụm rạp mới (Admin only) */
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  createTheater(@Body() dto: CreateTheaterDto) {
    return this.theatersService.createTheater(dto);
  }

  /** GET /theaters — Lấy danh sách tất cả rạp (public) */
  @Get()
  findAllTheaters() {
    return this.theatersService.findAllTheaters();
  }

  /** GET /theaters/:id — Lấy chi tiết rạp kèm danh sách phòng (public) */
  @Get(':id')
  findOneTheater(@Param('id', ParseUUIDPipe) id: string) {
    return this.theatersService.findOneTheater(id);
  }

  /** PATCH /theaters/:id — Cập nhật thông tin rạp (Admin only) */
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  updateTheater(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTheaterDto,
  ) {
    return this.theatersService.updateTheater(id, dto);
  }

  /** DELETE /theaters/:id — Xoá rạp (Admin only) */
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  removeTheater(@Param('id', ParseUUIDPipe) id: string) {
    return this.theatersService.removeTheater(id);
  }

  // ─── ROOMS (nested under theaters) ────────────────────────────────────────

  /** POST /theaters/:id/rooms — Thêm phòng chiếu vào rạp (Admin only) */
  @Post(':id/rooms')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  createRoom(
    @Param('id', ParseUUIDPipe) theaterId: string,
    @Body() dto: CreateRoomDto,
  ) {
    return this.theatersService.createRoom(theaterId, dto);
  }

  /** GET /theaters/:id/rooms — Lấy danh sách phòng trong rạp (public) */
  @Get(':id/rooms')
  findRoomsByTheater(@Param('id', ParseUUIDPipe) theaterId: string) {
    return this.theatersService.findRoomsByTheater(theaterId);
  }

  /** GET /theaters/rooms/:roomId — Lấy chi tiết một phòng (public) */
  @Get('rooms/:roomId')
  findOneRoom(@Param('roomId', ParseUUIDPipe) roomId: string) {
    return this.theatersService.findOneRoom(roomId);
  }

  /** PATCH /theaters/rooms/:roomId — Cập nhật phòng (Admin only) */
  @Patch('rooms/:roomId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  updateRoom(
    @Param('roomId', ParseUUIDPipe) roomId: string,
    @Body() dto: UpdateRoomDto,
  ) {
    return this.theatersService.updateRoom(roomId, dto);
  }

  /** DELETE /theaters/rooms/:roomId — Xoá phòng (Admin only) */
  @Delete('rooms/:roomId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  removeRoom(@Param('roomId', ParseUUIDPipe) roomId: string) {
    return this.theatersService.removeRoom(roomId);
  }
}
