import { IsString, IsNotEmpty, IsOptional, Length } from 'class-validator';

export class CreateTheaterDto {
  @IsString()
  @IsNotEmpty()
  @Length(1, 255)
  name: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsOptional()
  @IsString()
  hotline?: string;

  @IsOptional()
  pricing?: any;
}
