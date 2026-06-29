import { IsInt, Min, Max, IsNotEmpty, IsString } from 'class-validator';

export class CreateReviewDto {
  @IsInt({ message: 'Điểm đánh giá phải là số nguyên' })
  @Min(1, { message: 'Điểm đánh giá tối thiểu là 1 sao' })
  @Max(5, { message: 'Điểm đánh giá tối đa là 5 sao' })
  rating: number;

  @IsString({ message: 'Nội dung nhận xét phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'Vui lòng điền nội dung nhận xét' })
  comment: string;
}
