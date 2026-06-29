import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Showtime } from '../../showtimes/entities/showtime.entity';
import { MovieReview } from './movie-review.entity';

@Entity('movies')
export class Movie {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column()
  posterUrl: string; // URL lấy từ Cloudinary

  @Column({ nullable: true })
  trailerUrl: string;

  @Column({ type: 'date' })
  releaseDate: Date;

  @Column({ type: 'int', comment: 'Thời lượng phim tính bằng phút' })
  duration: number;

  @Column({ default: true, comment: 'Đang chiếu (true) hay Sắp chiếu (false)' })
  isShowing: boolean;

  @Column({ nullable: true })
  director: string;

  @Column({ nullable: true })
  author: string;

  @Column({ nullable: true })
  genre: string;

  @Column({ nullable: true })
  language: string;

  @Column({ nullable: true })
  ratingRestriction: string;

  @Column({ type: 'text', nullable: true })
  detailedInfo: string;

  @OneToMany(() => Showtime, (showtime) => showtime.movie)
  showtimes: Showtime[];

  @OneToMany(() => MovieReview, (review) => review.movie)
  reviews: MovieReview[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}