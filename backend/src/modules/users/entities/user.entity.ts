// src/modules/users/entities/user.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Booking } from '../../bookings/entities/booking.entity';

export enum UserRole { CLIENT = 'client', STAFF = 'staff', ADMIN = 'admin' }

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ unique: true }) email: string;
  @Column() password: string;
  @Column({ type: 'enum', enum: UserRole, default: UserRole.CLIENT }) role: UserRole;
  @Column({ nullable: true }) avatar_url: string;

  @Column({ type: 'date', nullable: true })
  birthDate: Date | null;

  @OneToMany(() => Booking, (booking) => booking.user) bookings: Booking[];
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
}