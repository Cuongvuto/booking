
// src/modules/showtimes/entities/showtime.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Movie } from '../../movies/entities/movie.entity';
import { Room } from '../../theaters/entities/room.entity';
import { ShowtimeSeat } from '../../bookings/entities/showtime-seat.entity';

@Entity('showtimes')
export class Showtime {
  @PrimaryGeneratedColumn('uuid') id: string;
  @ManyToOne(() => Movie, (movie) => movie.showtimes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'movie_id' }) movie: Movie;
  @ManyToOne(() => Room, (room) => room.showtimes)
  @JoinColumn({ name: 'room_id' }) room: Room;
  @Column({ type: 'timestamp' }) start_time: Date;
  @Column({ type: 'timestamp' }) end_time: Date;
  @OneToMany(() => ShowtimeSeat, (showtimeSeat) => showtimeSeat.showtime) showtime_seats: ShowtimeSeat[];
}