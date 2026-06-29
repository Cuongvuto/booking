import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
  ParseUUIDPipe,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('bookings')
@UseGuards(JwtAuthGuard) // Tất cả routes đều yêu cầu đăng nhập
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  /**
   * POST /bookings
   * Đặt vé — giữ ghế 10 phút, tạo booking PENDING
   */
  @Post()
  create(@Body() dto: CreateBookingDto, @Req() req: any) {
    const userId = (req.user as any).id;
    return this.bookingsService.create(dto, userId);
  }

  /**
   * POST /bookings/calculate-price
   * Tính toán chi tiết giá vé động (Seat base, reservation, F&B, coupon, total)
   */
  @Post('calculate-price')
  calculatePrice(@Body() dto: CreateBookingDto) {
    return this.bookingsService.calculatePrice(dto);
  }

  /**
   * GET /bookings/me
   * Lịch sử đặt vé của user hiện tại
   */
  @Get('me')
  findMyBookings(@Req() req: any) {
    const userId = (req.user as any).id;
    return this.bookingsService.findMyBookings(userId);
  }

  /**
   * GET /bookings/coupons/validate/:code
   * Kiểm tra mã giảm giá
   */
  @Get('coupons/validate/:code')
  validateCoupon(@Param('code') code: string) {
    return this.bookingsService.validateCoupon(code);
  }

  /**
   * GET /bookings — Admin only
   * Xem tất cả booking trong hệ thống
   */
  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll() {
    return this.bookingsService.findAll();
  }

  @Get('food-beverages')
  findAllFoodBeverages(@Query('includeInactive') includeInactive?: string) {
    return this.bookingsService.findAllFoodBeverages(includeInactive === 'true');
  }

  /**
   * GET /bookings/:id
   * Xem chi tiết một booking
   */
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.bookingsService.findOne(id);
  }

  /**
   * PATCH /bookings/:id/confirm
   * Xác nhận booking PENDING → CONFIRMED (chủ booking thực hiện)
   */
  @Patch(':id/confirm')
  confirm(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    const user = req.user;
    return this.bookingsService.confirm(id, user);
  }

  /**
   * PATCH /bookings/:id/cancel
   * Huỷ booking (chủ booking hoặc Admin)
   */
  @Patch(':id/cancel')
  cancel(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    const user = req.user;
    return this.bookingsService.cancel(id, user);
  }

  // ─── ADMIN: COUPON CRUD ───────────────────────────────────────────────────────

  @Get('coupons/admin')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  findAllCouponsAdmin() {
    return this.bookingsService.findAllCouponsAdmin();
  }

  @Post('coupons')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  createCoupon(@Body() dto: any) {
    return this.bookingsService.createCoupon(dto);
  }

  @Patch('coupons/:id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  updateCoupon(@Param('id') id: string, @Body() dto: any) {
    return this.bookingsService.updateCoupon(id, dto);
  }

  @Delete('coupons/:id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  deleteCoupon(@Param('id') id: string) {
    return this.bookingsService.deleteCoupon(id);
  }

  // ─── FOOD & BEVERAGES ─────────────────────────────────────────────────────────



  @Post('food-beverages')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('image'))
  async createFoodBeverage(@Body() dto: any, @UploadedFile() file?: Express.Multer.File) {
    if (file && !file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
      throw new BadRequestException('Chỉ chấp nhận định dạng ảnh!');
    }
    return this.bookingsService.createFoodBeverage(dto, file);
  }

  @Patch('food-beverages/:id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('image'))
  async updateFoodBeverage(
    @Param('id') id: string,
    @Body() dto: any,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file && !file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
      throw new BadRequestException('Chỉ chấp nhận định dạng ảnh!');
    }
    return this.bookingsService.updateFoodBeverage(id, dto, file);
  }

  @Delete('food-beverages/:id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  deleteFoodBeverage(@Param('id') id: string) {
    return this.bookingsService.deleteFoodBeverage(id);
  }
}
