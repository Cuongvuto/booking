import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Room } from './room.entity';

@Entity('theaters')
export class Theater {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  name: string; // VD: CGV Vincom Bà Triệu

  @Column({ type: 'text' })
  address: string; // Địa chỉ cụ thể

  @Column({ nullable: true })
  hotline: string;

  @Column({ type: 'jsonb', nullable: true })
  pricing: any;

  // Một cụm rạp có nhiều phòng chiếu
  @OneToMany(() => Room, (room) => room.theater)
  rooms: Room[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}