import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShowtimesService } from './showtimes.service';
import { ShowtimesController } from './showtimes.controller';
import { Showtime } from './entities/showtime.entity';
import { Movie } from '../movies/entities/movie.entity';
import { Room } from '../theaters/entities/room.entity';
import { Seat } from '../bookings/entities/seat.entity';
import { ShowtimeSeat } from '../bookings/entities/showtime-seat.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Showtime, Movie, Room, Seat, ShowtimeSeat]),
  ],
  controllers: [ShowtimesController],
  providers: [ShowtimesService],
  exports: [ShowtimesService], // Export để BookingsModule dùng sau này
})
export class ShowtimesModule {}