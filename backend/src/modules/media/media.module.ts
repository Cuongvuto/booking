import { Module } from '@nestjs/common';
import { MediaService } from './media.service';
import { CloudinaryProvider } from './cloudinary.provider';

@Module({
  // Khai báo các class thuộc về module này
  providers: [MediaService, CloudinaryProvider],
  
  // Mở khóa cho các module khác (như Movies, Users) có thể gọi được MediaService
  exports: [MediaService, CloudinaryProvider], 
})
export class MediaModule {}