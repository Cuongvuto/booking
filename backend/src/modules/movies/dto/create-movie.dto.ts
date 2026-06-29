import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsDateString, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateMovieDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsOptional()
  @IsString()
  trailerUrl?: string;

  @IsDateString()
  releaseDate: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  duration: number;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isShowing?: boolean;

  @IsOptional()
  @IsString()
  director?: string;

  @IsOptional()
  @IsString()
  author?: string;

  @IsOptional()
  @IsString()
  genre?: string;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsString()
  ratingRestriction?: string;

  @IsOptional()
  @IsString()
  detailedInfo?: string;
}