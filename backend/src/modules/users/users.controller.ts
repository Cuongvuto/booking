// src/modules/users/users.controller.ts
import { Controller, Get, Put, Body, UseGuards, Request, NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from './entities/user.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // 1. Xem thông tin cá nhân (Ai đăng nhập cũng xem được)
  @Get('profile')
  @UseGuards(JwtAuthGuard)
  async getProfile(@Request() req) {
    const user = await this.usersService.findOne(req.user.id);
    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng.');
    }
    // Loại bỏ trường mật khẩu trước khi trả về cho client
    const { password, ...result } = user;
    return result;
  }

  // 1.5 Cập nhật thông tin cá nhân
  @Put('profile')
  @UseGuards(JwtAuthGuard)
  async updateProfile(@Request() req, @Body() updateData: UpdateProfileDto) {
    const user = await this.usersService.updateProfile(req.user.id, updateData);
    const { password, ...result } = user;
    return result;
  }

  // 2. Lấy toàn bộ user hệ thống (CHỈ ADMIN MỚI ĐƯỢC PHÉP)
  @Get()
  @Roles(UserRole.ADMIN) // 👈 Nhãn phân quyền
  @UseGuards(JwtAuthGuard, RolesGuard) // 👈 Bật 2 lớp bảo vệ
  findAll() {
    return this.usersService.findAll();
  }
}