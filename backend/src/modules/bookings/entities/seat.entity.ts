// src/modules/bookings/entities/seat.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Room } from '../../theaters/entities/room.entity';
import { ShowtimeSeat } from './showtime-seat.entity';

export enum SeatType { NORMAL = 'normal', VIP = 'vip', COUPLE = 'couple' }

@Entity('seats')
export class Seat {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() seat_number: string;
  @Column({ type: 'enum', enum: SeatType, default: SeatType.NORMAL }) type: SeatType;
  @ManyToOne(() => Room, (room) => room.seats, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'room_id' }) room: Room;
  @OneToMany(() => ShowtimeSeat, (showtimeSeat) => showtimeSeat.seat) showtime_seats: ShowtimeSeat[];
}