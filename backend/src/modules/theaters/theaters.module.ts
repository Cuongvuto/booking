import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TheatersService } from './theaters.service';
import { TheatersController } from './theaters.controller';
import { Theater } from './entities/theater.entity';
import { Room } from './entities/room.entity';
import { Seat } from '../bookings/entities/seat.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Theater, Room, Seat])],
  controllers: [TheatersController],
  providers: [TheatersService],
  exports: [TheatersService], // Export để ShowtimesModule dùng sau này
})
export class TheatersModule {}
