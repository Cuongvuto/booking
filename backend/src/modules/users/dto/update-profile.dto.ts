import { IsOptional, IsString, IsDateString } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsDateString({}, { message: 'Ngày sinh không đúng định dạng' })
  birthDate?: string;

  @IsOptional()
  @IsString()
  avatar_url?: string;
}
