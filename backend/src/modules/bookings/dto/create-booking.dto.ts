import { IsString, IsNotEmpty, IsArray, ArrayMinSize, IsUUID, IsOptional } from 'class-validator';

export class CreateBookingDto {
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  showtimeId: string;

  /**
   * Danh sách ID của các ShowtimeSeat (không phải Seat) mà user muốn đặt.
   * Frontend sẽ gửi ID từ danh sách ghế trả về bởi GET /showtimes/:id
   */
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('all', { each: true })
  showtimeSeatIds: string[];

  @IsOptional()
  @IsArray()
  items?: { name: string; price: number; quantity: number }[];

  @IsOptional()
  @IsString()
  couponCode?: string;
}
