import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Showtime } from '../../showtimes/entities/showtime.entity';
import { Seat } from './seat.entity';
import { Booking } from './booking.entity';

export enum SeatStatus { AVAILABLE = 'available', HOLDING = 'holding', BOOKED = 'booked' }

@Entity('showtime_seats')
export class ShowtimeSeat {
  @PrimaryGeneratedColumn('uuid') id: string;
  @ManyToOne(() => Showtime, (showtime) => showtime.showtime_seats, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'showtime_id' }) showtime: Showtime;
  @ManyToOne(() => Seat)
  @JoinColumn({ name: 'seat_id' }) seat: Seat;
  @Column({ type: 'enum', enum: SeatStatus, default: SeatStatus.AVAILABLE }) status: SeatStatus;
  @Column({ type: 'timestamp', nullable: true }) hold_expires_at: Date | null;

  @ManyToOne(() => Booking, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'booking_id' })
  booking: Booking | null;
}