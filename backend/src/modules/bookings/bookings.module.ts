import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { Booking } from './entities/booking.entity';
import { Seat } from './entities/seat.entity';
import { ShowtimeSeat } from './entities/showtime-seat.entity';
import { Showtime } from '../showtimes/entities/showtime.entity';
import { User } from '../users/entities/user.entity';
import { BookingGateway } from './booking.gateway';
import { Coupon } from './entities/coupon.entity';
import { FoodBeverage } from './entities/food-beverage.entity';
import { MediaModule } from '../media/media.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Booking, Seat, ShowtimeSeat, Showtime, User, Coupon, FoodBeverage]),
    ScheduleModule.forRoot(), // Kích hoạt cron job
    MediaModule,
  ],
  controllers: [BookingsController],
  providers: [BookingsService, BookingGateway],
})
export class BookingsModule {}