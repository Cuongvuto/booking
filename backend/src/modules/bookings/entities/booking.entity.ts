// src/modules/bookings/entities/booking.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Showtime } from '../../showtimes/entities/showtime.entity';
import { ShowtimeSeat } from './showtime-seat.entity';

export enum BookingStatus { PENDING = 'pending', CONFIRMED = 'confirmed', CANCELLED = 'cancelled' }

@Entity('bookings')
export class Booking {
  @PrimaryGeneratedColumn('uuid') id: string;
  @ManyToOne(() => User, (user) => user.bookings)
  @JoinColumn({ name: 'user_id' }) user: User;
  @ManyToOne(() => Showtime)
  @JoinColumn({ name: 'showtime_id' }) showtime: Showtime;
  @Column('int') total_price: number;
  @Column({ type: 'enum', enum: BookingStatus, default: BookingStatus.PENDING }) status: BookingStatus;

  @Column({ type: 'jsonb', nullable: true })
  items: { name: string; price: number; quantity: number }[] | null;

  @Column({ type: 'varchar', nullable: true })
  couponCode: string | null;

  @Column({ type: 'int', default: 0 })
  discountAmount: number;

  @OneToMany(() => ShowtimeSeat, (showtimeSeat) => showtimeSeat.booking)
  showtime_seats: ShowtimeSeat[];

  @CreateDateColumn() created_at: Date;
}