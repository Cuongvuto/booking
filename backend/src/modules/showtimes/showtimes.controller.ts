import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ShowtimesService } from './showtimes.service';
import { CreateShowtimeDto } from './dto/create-showtime.dto';
import { UpdateShowtimeDto } from './dto/update-showtime.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('showtimes')
export class ShowtimesController {
  constructor(private readonly showtimesService: ShowtimesService) {}

  /**
   * POST /showtimes
   * Tạo suất chiếu mới — Admin/Staff only
   */
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  create(@Body() dto: CreateShowtimeDto) {
    return this.showtimesService.create(dto);
  }

  /**
   * GET /showtimes
   * GET /showtimes?movieId=<uuid>
   * Lấy danh sách suất chiếu, có thể lọc theo phim — Public
   */
  @Get()
  findAll(@Query('movieId') movieId?: string) {
    if (movieId) {
      return this.showtimesService.findByMovie(movieId);
    }
    return this.showtimesService.findAll();
  }

  /**
   * GET /showtimes/:id
   * Lấy chi tiết suất chiếu kèm danh sách ghế — Public
   */
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.showtimesService.findOne(id);
  }

  /**
   * PATCH /showtimes/:id
   * Cập nhật suất chiếu — Admin/Staff only
   */
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateShowtimeDto,
  ) {
    return this.showtimesService.update(id, dto);
  }

  /**
   * DELETE /showtimes/:id
   * Xoá suất chiếu — Admin only
   */
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.showtimesService.remove(id);
  }
}
