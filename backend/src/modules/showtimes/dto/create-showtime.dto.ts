import {
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateShowtimeDto {
  @IsString()
  @IsNotEmpty()
  movieId: string;

  @IsString()
  @IsNotEmpty()
  roomId: string;

  @IsDateString()
  start_time: string;

  @IsDateString()
  end_time: string;
}
