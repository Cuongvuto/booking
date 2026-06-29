import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import configuration from './config/configuration'; 

import { UsersModule } from './modules/users/users.module';
import { MoviesModule } from './modules/movies/movies.module';
import { ShowtimesModule } from './modules/showtimes/showtimes.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { ChatModule } from './modules/chat/chat.module';
import { AuthModule } from './modules/auth/auth.module';
import { MediaModule } from './modules/media/media.module';
import { TheatersModule } from './modules/theaters/theaters.module';

@Module({
  imports: [
    // 1. Nạp file cấu hình tập trung
    ConfigModule.forRoot({
      load: [configuration], 
      isGlobal: true,
    }),

    // 2. Kết nối Database bằng Object đã được phân loại
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('database.host'),       // 👈 Truy cập theo dạng đường dẫn dot-notation
        port: configService.get<number>('database.port'),
        username: configService.get<string>('database.username'),
        password: configService.get<string>('database.password'),
        database: configService.get<string>('database.database'),
        autoLoadEntities: true,
        synchronize: true, // Giữ nguyên true như bạn muốn khi đang dev, sau này chạy Migration ổn định thì sửa thành false
      }),
    }),

    // 3. Khai báo các module tính năng (Giữ nguyên của bạn)
    UsersModule,
    MoviesModule,
    ShowtimesModule,
    BookingsModule,
    ChatModule,
    AuthModule,
    MediaModule,
    TheatersModule,
  ],
})
export class AppModule {}