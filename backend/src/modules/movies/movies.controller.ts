import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFile, BadRequestException, UseGuards, Req } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

// Import các Guard và Decorator bạn vừa tạo
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard'; 
import { RolesGuard } from '../../common/guards/roles.guard';      
import { Roles } from '../../common/decorators/roles.decorator';    
import { UserRole } from '../users/entities/user.entity';            

import { MoviesService } from './movies.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { CreateReviewDto } from './dto/create-review.dto';

@Controller('movies')
export class MoviesController {
  constructor(private readonly moviesService: MoviesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard) // 
  @Roles(UserRole.ADMIN, UserRole.STAFF) // 
  @UseInterceptors(FileInterceptor('poster')) 
  async create(
    @Body() createMovieDto: CreateMovieDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Vui lòng upload ảnh poster!');
    }
    // Chặn file không phải ảnh (Bảo mật)
    if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
      throw new BadRequestException('Chỉ chấp nhận định dạng ảnh!');
    }
    return this.moviesService.create(createMovieDto, file);
  }

  // ... (Các hàm findAll, findOne, remove giữ nguyên)
  @Get()
  findAll() {
    return this.moviesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.moviesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @UseInterceptors(FileInterceptor('poster'))
  async update(
    @Param('id') id: string,
    @Body() updateMovieDto: any,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file && !file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
      throw new BadRequestException('Chỉ chấp nhận định dạng ảnh!');
    }
    return this.moviesService.update(id, updateMovieDto, file);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.moviesService.remove(id);
  }

  // ─── REVIEWS ENDPOINTS ───────────────────────────────────────────────────────

  @Get(':id/reviews')
  getReviews(@Param('id') id: string) {
    return this.moviesService.getReviews(id);
  }

  @Post(':id/reviews')
  @UseGuards(JwtAuthGuard)
  createReview(
    @Param('id') id: string,
    @Body() dto: CreateReviewDto,
    @Req() req: any,
  ) {
    const userId = req.user.id;
    return this.moviesService.createReview(id, userId, dto);
  }

  @Delete('reviews/:reviewId')
  @UseGuards(JwtAuthGuard)
  deleteReview(
    @Param('reviewId') reviewId: string,
    @Req() req: any,
  ) {
    const userId = req.user.id;
    const userRole = req.user.role;
    return this.moviesService.deleteReview(reviewId, userId, userRole);
  }
}