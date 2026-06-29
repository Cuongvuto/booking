// src/modules/users/users.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  // Tìm User bằng Email (Dùng cho đăng nhập)
  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  // Tạo User mới có mã hóa mật khẩu (Dùng cho đăng ký)
  async create(createData: any): Promise<User> {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(String(createData.password), salt);

    // 1. Khởi tạo 1 entity User rỗng (Cách này ép TypeScript hiểu 100% là 1 object đơn)
    const newUser = this.usersRepository.create();

    // 2. Đổ toàn bộ dữ liệu từ Client gửi lên vào object này
    Object.assign(newUser, createData);

    // 3. Ghi đè mật khẩu đã mã hóa
    newUser.password = hashedPassword;

    // 4. Lưu xuống DB
    return this.usersRepository.save(newUser);
  }

  // Lấy toàn bộ danh sách User hệ thống (cho Admin)
  async findAll(): Promise<User[]> {
    return this.usersRepository.find({
      select: {
        id: true,
        email: true,
        role: true,
        created_at: true,
      },
      order: { created_at: 'DESC' },
    });
  }

  // Tìm User bằng ID
  async findOne(id: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  // Cập nhật thông tin cá nhân
  async updateProfile(id: string, updateData: UpdateProfileDto): Promise<User> {
    const user = await this.findOne(id);
    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng.');
    }

    // Nếu người dùng đã thiết lập ngày sinh, không cho phép thay đổi
    if (user.birthDate && updateData.birthDate) {
      const dbDate = new Date(user.birthDate).toDateString();
      const inputDate = new Date(updateData.birthDate).toDateString();
      if (dbDate !== inputDate) {
        throw new BadRequestException('Không thể thay đổi ngày sinh sau khi đã thiết lập.');
      }
    }

    Object.assign(user, updateData);
    return this.usersRepository.save(user);
  }
}