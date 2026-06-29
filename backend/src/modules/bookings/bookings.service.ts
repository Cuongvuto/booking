import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, LessThan, DataSource } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';

import { Booking, BookingStatus } from './entities/booking.entity';
import { ShowtimeSeat, SeatStatus } from './entities/showtime-seat.entity';
import { Showtime } from '../showtimes/entities/showtime.entity';
import { User } from '../users/entities/user.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { BookingGateway } from './booking.gateway';
import { calculateSeatPrice, calculateSeatPriceBreakdown } from '../../common/utils/pricing.util';
import { Coupon, CouponType } from './entities/coupon.entity';
import { FoodBeverage } from './entities/food-beverage.entity';
import { MediaService } from '../media/media.service';

/** Ghế giữ chỗ trong bao nhiêu phút trước khi tự động nhả */
const HOLD_MINUTES = 10;

@Injectable()
export class BookingsService implements OnModuleInit {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
    @InjectRepository(ShowtimeSeat)
    private readonly showtimeSeatRepository: Repository<ShowtimeSeat>,
    @InjectRepository(Showtime)
    private readonly showtimeRepository: Repository<Showtime>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Coupon)
    private readonly couponRepository: Repository<Coupon>,
    @InjectRepository(FoodBeverage)
    private readonly foodBeverageRepository: Repository<FoodBeverage>,
    private readonly bookingGateway: BookingGateway,
    private readonly mediaService: MediaService,
    private readonly dataSource: DataSource,
  ) {}

  async onModuleInit() {
    // Tự động seed một số coupon nếu chưa có
    const count = await this.couponRepository.count();
    if (count === 0) {
      const defaultCoupons = [
        {
          code: 'CINEBOOK10',
          type: CouponType.PERCENTAGE,
          value: 10,
          expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
          isActive: true,
          usageLimit: 100,
          usedCount: 0,
        },
        {
          code: 'KM50K',
          type: CouponType.FIXED,
          value: 50000,
          expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          isActive: true,
          usageLimit: 50,
          usedCount: 0,
        }
      ];
      await this.couponRepository.save(defaultCoupons);
      console.log('Seeded default coupons: CINEBOOK10, KM50K');
    }

    // Tự động seed một số bắp nước nếu chưa có
    const fbCount = await this.foodBeverageRepository.count();
    if (fbCount === 0) {
      const defaultFb = [
        {
          name: 'Combo Single',
          description: '1 Bắp ngọt vừa + 1 Nước ngọt lớn',
          price: 80000,
          imageUrl: 'https://res.cloudinary.com/dlhaxzshx/image/upload/v1718742296/combo_single_aivdpx.png',
          isActive: true,
        },
        {
          name: 'Combo Double',
          description: '1 Bắp ngọt lớn + 2 Nước ngọt lớn',
          price: 120000,
          imageUrl: 'https://res.cloudinary.com/dlhaxzshx/image/upload/v1718742323/combo_double_eabpja.png',
          isActive: true,
        },
        {
          name: 'Combo Party',
          description: '2 Bắp ngọt lớn + 4 Nước ngọt lớn',
          price: 220000,
          imageUrl: 'https://res.cloudinary.com/dlhaxzshx/image/upload/v1718742352/combo_party_yq90cc.png',
          isActive: true,
        },
      ];
      await this.foodBeverageRepository.save(defaultFb);
      console.log('Seeded default food & beverages');
    }
  }

  async validateCoupon(code: string): Promise<Coupon> {
    const coupon = await this.couponRepository.findOne({
      where: { code: code.toUpperCase(), isActive: true }
    });
    if (!coupon || new Date() > coupon.expiryDate) {
      throw new BadRequestException('Mã giảm giá không hợp lệ hoặc đã hết hạn.');
    }
    if (coupon.usedCount >= coupon.usageLimit) {
      throw new BadRequestException('Mã giảm giá này đã vượt quá số lần sử dụng tối đa.');
    }
    return coupon;
  }

  // ─── CREATE BOOKING (HOLD SEATS) ─────────────────────────────────────────────

  /**
   * Đặt vé:
   * 1. Khởi động database transaction
   * 2. Kiểm tra các ghế có sẵn (AVAILABLE) không với lock mode pessimistic_write
   * 3. Giữ ghế (HOLDING) trong 10 phút
   * 4. Tạo Booking với trạng thái PENDING
   */
  async create(dto: CreateBookingDto, userId: string): Promise<Booking> {
    return this.dataSource.transaction(async (manager) => {
      // 1. Validate showtime
      const showtime = await manager.findOne(Showtime, {
        where: { id: dto.showtimeId },
        relations: { movie: true, room: { theater: true } },
      });
      if (!showtime) {
        throw new NotFoundException(`Không tìm thấy suất chiếu ID: ${dto.showtimeId}`);
      }

      // 2. Load the requested ShowtimeSeat rows with a pessimistic write lock (no relations to avoid LEFT JOIN FOR UPDATE errors in PostgreSQL)
      const lockedSeats = await manager.find(ShowtimeSeat, {
        where: {
          id: In(dto.showtimeSeatIds),
          showtime: { id: dto.showtimeId },
        },
        lock: { mode: 'pessimistic_write' },
      });

      if (lockedSeats.length !== dto.showtimeSeatIds.length) {
        throw new BadRequestException(
          'Một hoặc nhiều ghế không tồn tại trong suất chiếu này.',
        );
      }

      // Load relations for the locked seats in a separate query (safe since rows are locked)
      const seats = await manager.find(ShowtimeSeat, {
        where: {
          id: In(lockedSeats.map((s) => s.id)),
        },
        relations: { seat: true, showtime: true },
      });

      // 3. Check all seats are AVAILABLE
      const unavailable = seats.filter((s) => s.status !== SeatStatus.AVAILABLE);
      if (unavailable.length > 0) {
        const ids = unavailable.map((s) => s.seat.seat_number).join(', ');
        throw new BadRequestException(`Ghế [${ids}] đã được đặt hoặc đang được giữ.`);
      }

      // 4. Load user
      const user = await manager.findOneBy(User, { id: userId });
      if (!user) throw new NotFoundException('Không tìm thấy người dùng.');

      // Validate age restrictions
      if (showtime.movie?.ratingRestriction) {
        const reqAge = this.getRequiredAge(showtime.movie.ratingRestriction);
        if (reqAge > 0) {
          if (!user.birthDate) {
            throw new BadRequestException(
              'Tài khoản của bạn chưa cập nhật ngày sinh. Vui lòng cập nhật ngày sinh trong hồ sơ cá nhân để mua vé phim này.',
            );
          }
          const birthDate = new Date(user.birthDate);
          const today = new Date();
          let age = today.getFullYear() - birthDate.getFullYear();
          const m = today.getMonth() - birthDate.getMonth();
          if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
          }
          if (age < reqAge) {
            throw new BadRequestException(
              `Phim này yêu cầu độ tuổi tối thiểu là ${reqAge}. Bạn hiện tại ${age} tuổi, không đủ điều kiện mua vé xem phim này.`,
            );
          }
        }
      }

      // 5. Calculate total price dynamically based on the theater pricing matrix
      const pricing = showtime.room?.theater?.pricing;
      const roomType = showtime.room?.roomType || '2D';
      const startTime = showtime.start_time;

      let total_price = seats.reduce((sum, s) => sum + calculateSeatPrice(pricing, roomType, s.seat?.type, startTime), 0);

      // Add Food & Beverage combos price
      if (dto.items && dto.items.length > 0) {
        const itemNames = dto.items.map((i) => i.name);
        const fbItems = await manager.find(FoodBeverage, {
          where: { name: In(itemNames), isActive: true },
        });

        for (const item of dto.items) {
          const fbDbItem = fbItems.find((f) => f.name === item.name);
          if (!fbDbItem) {
            throw new BadRequestException(`Bắp nước [${item.name}] không khả dụng hoặc đã ngừng bán.`);
          }
          total_price += fbDbItem.price * item.quantity;
          item.price = fbDbItem.price; // Overwrite client price with DB price
        }
      }

      // Validate and apply coupon discount
      let discountAmount = 0;
      let couponCode: string | null = null;
      if (dto.couponCode) {
        try {
          const coupon = await this.validateCoupon(dto.couponCode);
          couponCode = coupon.code;
          if (coupon.type === CouponType.PERCENTAGE) {
            discountAmount = Math.floor((total_price * coupon.value) / 100);
          } else {
            discountAmount = coupon.value;
          }
          total_price = Math.max(0, total_price - discountAmount);
        } catch (e) {
          throw e;
        }
      }

      // 6. Hold the seats
      const holdExpiresAt = new Date(Date.now() + HOLD_MINUTES * 60 * 1000);

      // 7. Create PENDING booking first to get its ID
      const booking = manager.create(Booking, {
        user,
        showtime,
        total_price,
        items: dto.items || null,
        couponCode,
        discountAmount,
        status: BookingStatus.PENDING,
      });
      const savedBooking = await manager.save(Booking, booking);

      // 8. Hold the seats and link to this booking
      await manager.save(
        ShowtimeSeat,
        seats.map((s) => ({
          ...s,
          status: SeatStatus.HOLDING,
          hold_expires_at: holdExpiresAt,
          booking: savedBooking,
        })),
      );

      // Broadcast hold seats update
      this.bookingGateway.broadcastSeatUpdate(
        showtime.id,
        'seats_held',
        dto.showtimeSeatIds,
      );

      return savedBooking;
    });
  }

  // ─── CONFIRM BOOKING ──────────────────────────────────────────────────────────

  /**
   * Xác nhận đặt vé: PENDING → CONFIRMED, đổi ghế từ HOLDING → BOOKED
   */
  async confirm(bookingId: string, user: { id: string; role: string }): Promise<Booking> {
    const booking = await this.findOne(bookingId);
    this.assertOwnerOrAdmin(booking, user);

    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException('Chỉ có thể xác nhận booking đang PENDING.');
    }

    // Mark seats as BOOKED (only the ones belonging to this booking)
    const seats = await this.showtimeSeatRepository.find({
      where: { booking: { id: booking.id } },
    });
    await this.showtimeSeatRepository.save(
      seats.map((s) => ({ ...s, status: SeatStatus.BOOKED, hold_expires_at: null })),
    );

    booking.status = BookingStatus.CONFIRMED;
    const savedBooking = await this.bookingRepository.save(booking);

    if (booking.couponCode) {
      const coupon = await this.couponRepository.findOneBy({ code: booking.couponCode });
      if (coupon) {
        coupon.usedCount++;
        await this.couponRepository.save(coupon);
      }
    }

    if (booking.showtime?.id) {
      this.bookingGateway.broadcastSeatUpdate(
        booking.showtime.id,
        'seats_booked',
        seats.map((s) => s.id),
      );
    }

    // Print simulated email notification to the console logs
    const ticketSeats = seats.map((s) => s.seat?.seat_number).join(', ');
    const fbDetails = booking.items && booking.items.length > 0
      ? booking.items.map((i) => `${i.name} x${i.quantity}`).join(', ')
      : 'Không có';
    console.log(`
      ========================================================
      📧 EMAIL SENT TO: ${booking.user?.email}
      ========================================================
      Xin chào ${booking.user?.email ? booking.user.email.split('@')[0] : 'khách hàng'},
      CineBook xác nhận đặt vé thành công!
      
      Mã vé (Booking ID): ${booking.id}
      Phim: ${booking.showtime?.movie?.title}
      Suất chiếu: ${new Date(booking.showtime?.start_time).toLocaleString('vi-VN')}
      Phòng: ${booking.showtime?.room?.name} (${booking.showtime?.room?.theater?.name})
      Ghế: ${ticketSeats}
      Đồ ăn thức uống (F&B): ${fbDetails}
      
      Mã giảm giá đã áp dụng: ${booking.couponCode || 'Không'}
      Số tiền giảm giá: ${booking.discountAmount.toLocaleString('vi-VN')} đ
      Tổng tiền thanh toán: ${booking.total_price.toLocaleString('vi-VN')} đ
      
      Vui lòng quét mã QR tại quầy để in vé giấy:
      https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${booking.id}
      ========================================================
    `);

    return savedBooking;
  }

  // ─── CANCEL BOOKING ───────────────────────────────────────────────────────────

  /**
   * Huỷ đặt vé: PENDING/CONFIRMED → CANCELLED, nhả ghế về AVAILABLE
   */
  async cancel(bookingId: string, user: { id: string; role: string }): Promise<Booking> {
    const booking = await this.findOne(bookingId);
    this.assertOwnerOrAdmin(booking, user);

    if (booking.status === BookingStatus.CANCELLED) {
      throw new BadRequestException('Booking này đã bị huỷ rồi.');
    }

    // Release seats back to AVAILABLE (only the ones belonging to this booking)
    const seats = await this.showtimeSeatRepository.find({
      where: { booking: { id: booking.id } },
    });
    await this.showtimeSeatRepository.save(
      seats.map((s) => ({ ...s, status: SeatStatus.AVAILABLE, hold_expires_at: null, booking: null })),
    );

    booking.status = BookingStatus.CANCELLED;
    const savedBooking = await this.bookingRepository.save(booking);

    if (booking.showtime?.id) {
      this.bookingGateway.broadcastSeatUpdate(
        booking.showtime.id,
        'seats_released',
        seats.map((s) => s.id),
      );
    }

    return savedBooking;
  }

  // ─── QUERIES ─────────────────────────────────────────────────────────────────

  /** Lấy tất cả booking của user hiện tại */
  findMyBookings(userId: string): Promise<Booking[]> {
    return this.bookingRepository.find({
      where: { user: { id: userId } },
      relations: { showtime: { movie: true, room: { theater: true } }, showtime_seats: { seat: true } },
      order: { created_at: 'DESC' },
    });
  }

  /** Lấy tất cả booking (Admin) */
  findAll(): Promise<Booking[]> {
    return this.bookingRepository.find({
      relations: { user: true, showtime: { movie: true, room: { theater: true } }, showtime_seats: { seat: true } },
      order: { created_at: 'DESC' },
    });
  }

  /** Lấy chi tiết một booking */
  async findOne(id: string): Promise<Booking> {
    const booking = await this.bookingRepository.findOne({
      where: { id },
      relations: { user: true, showtime: { movie: true, room: { theater: true } }, showtime_seats: { seat: true } },
    });
    if (!booking) throw new NotFoundException(`Không tìm thấy booking ID: ${id}`);
    return booking;
  }

  // ─── CRON: RELEASE EXPIRED HOLDS ─────────────────────────────────────────────

  /**
   * Chạy mỗi phút — tự động nhả ghế bị giữ quá hạn,
   * và huỷ booking PENDING tương ứng.
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async releaseExpiredHolds(): Promise<void> {
    const now = new Date();

    // Find expired HOLDING seats
    const expiredSeats = await this.showtimeSeatRepository.find({
      where: {
        status: SeatStatus.HOLDING,
        hold_expires_at: LessThan(now),
      },
      relations: { booking: true, showtime: true },
    });

    if (expiredSeats.length === 0) return;

    // Group by showtime ID for broadcasting
    const showtimeGroups: { [showtimeId: string]: string[] } = {};
    for (const seat of expiredSeats) {
      if (seat.showtime?.id) {
        if (!showtimeGroups[seat.showtime.id]) {
          showtimeGroups[seat.showtime.id] = [];
        }
        showtimeGroups[seat.showtime.id].push(seat.id);
      }
    }

    // Release them
    await this.showtimeSeatRepository.save(
      expiredSeats.map((s) => ({
        ...s,
        status: SeatStatus.AVAILABLE,
        hold_expires_at: null,
        booking: null,
      })),
    );

    // Cancel associated PENDING bookings that had expired holds
    const bookingIds = [...new Set(expiredSeats.map((s) => s.booking?.id).filter(Boolean))];
    if (bookingIds.length > 0) {
      await this.bookingRepository
        .createQueryBuilder()
        .update(Booking)
        .set({ status: BookingStatus.CANCELLED })
        .where('id IN (:...ids) AND status = :status', {
          ids: bookingIds,
          status: BookingStatus.PENDING,
        })
        .execute();
    }

    // Broadcast the releases
    for (const showtimeId of Object.keys(showtimeGroups)) {
      this.bookingGateway.broadcastSeatUpdate(
        showtimeId,
        'seats_released',
        showtimeGroups[showtimeId],
      );
    }
  }

  // ─── HELPERS ─────────────────────────────────────────────────────────────────

  private getRequiredAge(rating: string): number {
    return parseInt(rating?.match(/\d+/)?.[0] || (rating === 'C' ? '18' : '0'), 10);
  }

  private assertOwnerOrAdmin(booking: Booking, user: { id: string; role: string }): void {
    if (user.role !== 'admin' && user.role !== 'staff' && booking.user?.id !== user.id) {
      throw new ForbiddenException('Bạn không có quyền thao tác trên booking này.');
    }
  }

  // ─── ADMIN: COUPON CRUD ───────────────────────────────────────────────────────

  async findAllCouponsAdmin(): Promise<Coupon[]> {
    return this.couponRepository.find({ order: { created_at: 'DESC' } });
  }

  async createCoupon(data: Partial<Coupon>): Promise<Coupon> {
    const coupon = this.couponRepository.create({
      ...data,
      code: data.code?.toUpperCase(),
    });
    return this.couponRepository.save(coupon);
  }

  async updateCoupon(id: string, data: Partial<Coupon>): Promise<Coupon> {
    const coupon = await this.couponRepository.findOneBy({ id });
    if (!coupon) throw new NotFoundException('Không tìm thấy coupon.');
    if (data.code) data.code = data.code.toUpperCase();
    Object.assign(coupon, data);
    return this.couponRepository.save(coupon);
  }

  async deleteCoupon(id: string): Promise<void> {
    const res = await this.couponRepository.delete({ id });
    if (res.affected === 0) throw new NotFoundException('Không tìm thấy coupon.');
  }

  // ─── FOOD & BEVERAGE CRUD ─────────────────────────────────────────────────────

  async findAllFoodBeverages(includeInactive = false): Promise<FoodBeverage[]> {
    const where = includeInactive ? {} : { isActive: true };
    return this.foodBeverageRepository.find({ where, order: { createdAt: 'DESC' } });
  }

  async findOneFoodBeverage(id: string): Promise<FoodBeverage> {
    const fb = await this.foodBeverageRepository.findOneBy({ id });
    if (!fb) throw new NotFoundException('Không tìm thấy bắp nước.');
    return fb;
  }

  async createFoodBeverage(data: any, file?: Express.Multer.File): Promise<FoodBeverage> {
    let imageUrl = data.imageUrl || null;
    if (file) {
      const uploadResult = await this.mediaService.uploadImage(file);
      imageUrl = uploadResult.secure_url;
    }
    const fb = this.foodBeverageRepository.create({
      name: data.name,
      description: data.description || null,
      price: parseInt(data.price, 10) || 0,
      imageUrl,
      isActive: data.isActive === 'true' || data.isActive === true || data.isActive === '1' || data.isActive === 1,
    });
    return this.foodBeverageRepository.save(fb);
  }

  async updateFoodBeverage(id: string, data: any, file?: Express.Multer.File): Promise<FoodBeverage> {
    const fb = await this.findOneFoodBeverage(id);
    let imageUrl = fb.imageUrl;
    if (file) {
      const uploadResult = await this.mediaService.uploadImage(file);
      imageUrl = uploadResult.secure_url;
    } else if (data.imageUrl) {
      imageUrl = data.imageUrl;
    }
    Object.assign(fb, {
      name: data.name ?? fb.name,
      description: data.description ?? fb.description,
      price: data.price !== undefined ? parseInt(data.price, 10) : fb.price,
      imageUrl,
      isActive: data.isActive !== undefined ? (data.isActive === 'true' || data.isActive === true || data.isActive === '1' || data.isActive === 1) : fb.isActive,
    });
    return this.foodBeverageRepository.save(fb);
  }

  async deleteFoodBeverage(id: string): Promise<void> {
    const res = await this.foodBeverageRepository.delete({ id });
    if (res.affected === 0) throw new NotFoundException('Không tìm thấy bắp nước.');
  }

  // ─── CALCULATE PRICING BREAKDOWN ──────────────────────────────────────────────
  async calculatePrice(dto: CreateBookingDto): Promise<any> {
    const showtime = await this.showtimeRepository.findOne({
      where: { id: dto.showtimeId },
      relations: { room: { theater: true } },
    });
    if (!showtime) {
      throw new NotFoundException(`Không tìm thấy suất chiếu ID: ${dto.showtimeId}`);
    }

    const seats = await this.showtimeSeatRepository.find({
      where: {
        id: In(dto.showtimeSeatIds),
        showtime: { id: dto.showtimeId },
      },
      relations: { seat: true },
    });

    if (seats.length !== dto.showtimeSeatIds.length) {
      throw new BadRequestException('Một hoặc nhiều ghế không tồn tại trong suất chiếu này.');
    }

    const pricing = showtime.room?.theater?.pricing;
    const roomType = showtime.room?.roomType || '2D';
    const startTime = showtime.start_time;

    let basePriceTotal = 0;
    let reservationFeeTotal = 0;

    for (const s of seats) {
      const breakdown = calculateSeatPriceBreakdown(pricing, roomType, s.seat?.type, startTime);
      basePriceTotal += breakdown.basePrice;
      reservationFeeTotal += breakdown.reservationFee;
    }

    const seatsTotal = basePriceTotal + reservationFeeTotal;

    let foodBeveragesTotal = 0;
    if (dto.items && dto.items.length > 0) {
      const itemNames = dto.items.map((i) => i.name);
      const fbItems = await this.foodBeverageRepository.find({
        where: { name: In(itemNames), isActive: true },
      });

      for (const item of dto.items) {
        const fbDbItem = fbItems.find((f) => f.name === item.name);
        if (!fbDbItem) {
          throw new BadRequestException(`Bắp nước [${item.name}] không khả dụng hoặc đã ngừng bán.`);
        }
        foodBeveragesTotal += fbDbItem.price * item.quantity;
      }
    }

    const subtotal = seatsTotal + foodBeveragesTotal;

    let discount = 0;
    if (dto.couponCode) {
      try {
        const coupon = await this.validateCoupon(dto.couponCode);
        if (coupon.type === CouponType.PERCENTAGE) {
          discount = Math.floor((subtotal * coupon.value) / 100);
        } else {
          discount = coupon.value;
        }
      } catch (e) {
        throw e;
      }
    }

    const total = Math.max(0, subtotal - discount);

    return {
      basePriceTotal,
      reservationFeeTotal,
      seatsTotal,
      foodBeveragesTotal,
      subtotal,
      discount,
      total,
      seats: seats.map((s) => ({
        id: s.id,
        price: calculateSeatPrice(pricing, roomType, s.seat?.type, startTime),
      })),
    };
  }
}
