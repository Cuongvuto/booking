// src/modules/theaters/entities/room.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, OneToMany } from 'typeorm';
import { Theater } from './theater.entity';
import { Seat } from '../../bookings/entities/seat.entity';         
import { Showtime } from '../../showtimes/entities/showtime.entity'; 

@Entity('rooms')
export class Room {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string; 

  @Column({ type: 'int', default: 0 })
  totalSeats: number; 

  @Column({ default: '2D' })
  roomType: string; 

  @ManyToOne(() => Theater, (theater) => theater.rooms, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'theater_id' })
  theater: Theater;

 
  @OneToMany(() => Seat, (seat) => seat.room)
  seats: Seat[];

  @OneToMany(() => Showtime, (showtime) => showtime.room)
  showtimes: Showtime[];

  @CreateDateColumn()
  createdAt: Date;
}