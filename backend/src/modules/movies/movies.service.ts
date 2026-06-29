import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Movie } from './entities/movie.entity';
import { MovieReview } from './entities/movie-review.entity';
import { User } from '../users/entities/user.entity';
import { CreateMovieDto } from './dto/create-movie.dto';
import { CreateReviewDto } from './dto/create-review.dto';
import { MediaService } from '../media/media.service';

@Injectable()
export class MoviesService {
  constructor(
    @InjectRepository(Movie)
    private readonly movieRepository: Repository<Movie>,
    @InjectRepository(MovieReview)
    private readonly movieReviewRepository: Repository<MovieReview>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly mediaService: MediaService,
  ) {}

  async create(createMovieDto: CreateMovieDto, file: Express.Multer.File) {
    // 1. Upload ảnh lên Cloudinary
    const uploadResult = await this.mediaService.uploadImage(file);

    // Coerce values
    const data: any = { ...createMovieDto };
    if (data.duration !== undefined) data.duration = Number(data.duration);
    if (data.isShowing !== undefined) data.isShowing = String(data.isShowing) === 'true';

    // 2. Tạo object Movie mới kèm URL ảnh trả về từ Cloud
    const newMovie = this.movieRepository.create({
      ...data,
      posterUrl: uploadResult.secure_url, // Lấy link HTTPS từ Cloudinary
    });

    // 3. Lưu vào DB
    return this.movieRepository.save(newMovie);
  }

  private formatMovieWithRating(movie: Movie) {
    const totalReviews = movie.reviews?.length || 0;
    const sum = movie.reviews?.reduce((acc, r) => acc + r.rating, 0) || 0;
    const averageRating = totalReviews > 0 ? Number((sum / totalReviews).toFixed(1)) : 0;

    const m = { ...movie, averageRating, totalReviews } as any;
    delete m.reviews;
    return m;
  }

  async findAll() {
    const movies = await this.movieRepository.find({
      relations: { reviews: true },
      order: { createdAt: 'DESC' } // Luôn hiển thị phim mới thêm lên đầu
    });

    return movies.map((movie) => this.formatMovieWithRating(movie));
  }

  async findOne(id: string) {
    const movie = await this.movieRepository.findOne({
      where: { id },
      relations: { reviews: true },
    });
    if (!movie) throw new NotFoundException(`Không tìm thấy phim có ID: ${id}`);

    return this.formatMovieWithRating(movie);
  }

  async update(id: string, updateMovieDto: any, file?: Express.Multer.File) {
    const movie = await this.movieRepository.findOneBy({ id });
    if (!movie) throw new NotFoundException(`Không tìm thấy phim có ID: ${id}`);

    // 1. Nếu có file upload, đổi poster
    if (file) {
      const uploadResult = await this.mediaService.uploadImage(file);
      movie.posterUrl = uploadResult.secure_url;
    }

    // Coerce values
    const data: any = { ...updateMovieDto };
    if (data.duration !== undefined) data.duration = Number(data.duration);
    if (data.isShowing !== undefined) data.isShowing = String(data.isShowing) === 'true';

    Object.assign(movie, data);
    return this.movieRepository.save(movie);
  }

  async remove(id: string) {
    const movie = await this.movieRepository.findOneBy({ id });
    if (!movie) throw new NotFoundException(`Không tìm thấy phim có ID: ${id}`);
    return this.movieRepository.remove(movie);
  }

  // ─── REVIEWS ACTIONS ─────────────────────────────────────────────────────────

  async createReview(movieId: string, userId: string, dto: CreateReviewDto) {
    const movie = await this.movieRepository.findOneBy({ id: movieId });
    if (!movie) throw new NotFoundException(`Không tìm thấy phim ID: ${movieId}`);

    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) throw new NotFoundException(`Không tìm thấy người dùng ID: ${userId}`);

    const review = this.movieReviewRepository.create({
      rating: dto.rating,
      comment: dto.comment,
      movie,
      user,
    });

    const saved = await this.movieReviewRepository.save(review);
    return this.movieReviewRepository.findOne({
      where: { id: saved.id },
      relations: { user: true },
      select: {
        id: true,
        rating: true,
        comment: true,
        createdAt: true,
        user: {
          id: true,
          email: true,
          avatar_url: true,
        },
      },
    });
  }

  async getReviews(movieId: string) {
    const movie = await this.movieRepository.findOneBy({ id: movieId });
    if (!movie) throw new NotFoundException(`Không tìm thấy phim ID: ${movieId}`);

    return this.movieReviewRepository.find({
      where: { movie: { id: movieId } },
      relations: { user: true },
      select: {
        id: true,
        rating: true,
        comment: true,
        createdAt: true,
        user: {
          id: true,
          email: true,
          avatar_url: true,
        },
      },
      order: { createdAt: 'DESC' },
    });
  }

  async deleteReview(reviewId: string, userId: string, userRole: string) {
    const review = await this.movieReviewRepository.findOne({
      where: { id: reviewId },
      relations: { user: true },
    });
    if (!review) throw new NotFoundException(`Không tìm thấy đánh giá ID: ${reviewId}`);

    if (review.user?.id !== userId && userRole !== 'admin' && userRole !== 'staff') {
      throw new ForbiddenException('Bạn không có quyền xoá đánh giá này.');
    }

    await this.movieReviewRepository.remove(review);
    return { success: true };
  }
}