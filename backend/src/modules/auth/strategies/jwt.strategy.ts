// src/modules/auth/strategies/jwt.strategy.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      // Lấy token từ Header của Request (chuẩn Bearer Token)
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      // Dùng lại chìa khóa bí mật trong file .env để giải mã
      secretOrKey: configService.get<string>('JWT_SECRET'), 
    });
  }

  // Nếu Token hợp lệ, kiểm tra trạng thái và role trong database
  async validate(payload: any) {
    const user = await this.usersService.findOne(payload.sub);
    if (!user) {
      throw new UnauthorizedException('Tài khoản không tồn tại hoặc đã bị khoá.');
    }
    // Trả về thông tin cập nhật từ DB, tự động gắn vào req.user
    return { id: user.id, email: user.email, role: user.role };
  }
}