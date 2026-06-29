import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

// Kích hoạt đọc file .env
dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT|| '5432', 10),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE, // 👈 Đã đồng bộ với cấu hình của bạn
  synchronize: false,                // CLI chạy migration bắt buộc phải bằng false
  logging: true,
  entities: ['dist/**/*.entity{.js,.ts}'],
  migrations: ['src/database/migrations/*{.ts,.js}'],
});