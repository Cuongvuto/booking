import { IsString, IsNotEmpty, IsOptional, IsInt, Min, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateRoomDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  totalSeats: number;

  @IsOptional()
  @IsString()
  @IsIn(['2D', '3D', 'IMAX', '4DX'])
  roomType?: string;
}
