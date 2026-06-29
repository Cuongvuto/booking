import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Theater } from './entities/theater.entity';
import { Room } from './entities/room.entity';
import { Seat, SeatType } from '../bookings/entities/seat.entity';
import { CreateTheaterDto } from './dto/create-theater.dto';
import { UpdateTheaterDto } from './dto/update-theater.dto';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';

@Injectable()
export class TheatersService {
  constructor(
    @InjectRepository(Theater)
    private readonly theaterRepository: Repository<Theater>,
    @InjectRepository(Room)
    private readonly roomRepository: Repository<Room>,
    @InjectRepository(Seat)
    private readonly seatRepository: Repository<Seat>,
  ) {}

  // ─── THEATERS ────────────────────────────────────────────────────────────────

  /** Tạo cụm rạp mới */
  async createTheater(dto: CreateTheaterDto): Promise<Theater> {
    const existing = await this.theaterRepository.findOneBy({ name: dto.name });
    if (existing) {
      throw new ConflictException(`Rạp "${dto.name}" đã tồn tại.`);
    }
    const theater = this.theaterRepository.create(dto);
    return this.theaterRepository.save(theater);
  }

  /** Lấy tất cả rạp, kèm danh sách phòng */
  findAllTheaters(): Promise<Theater[]> {
    return this.theaterRepository.find({
      relations: { rooms: true },
      order: { createdAt: 'DESC' },
    });
  }

  /** Lấy chi tiết một rạp theo ID */
  async findOneTheater(id: string): Promise<Theater> {
    const theater = await this.theaterRepository.findOne({
      where: { id },
      relations: { rooms: true },
    });
    if (!theater) {
      throw new NotFoundException(`Không tìm thấy rạp có ID: ${id}`);
    }
    return theater;
  }

  /** Cập nhật thông tin rạp */
  async updateTheater(id: string, dto: UpdateTheaterDto): Promise<Theater> {
    const theater = await this.findOneTheater(id);

    // Kiểm tra trùng tên nếu có đổi tên
    if (dto.name && dto.name !== theater.name) {
      const existing = await this.theaterRepository.findOneBy({
        name: dto.name,
      });
      if (existing) {
        throw new ConflictException(`Rạp "${dto.name}" đã tồn tại.`);
      }
    }

    Object.assign(theater, dto);
    return this.theaterRepository.save(theater);
  }

  /** Xoá rạp (cascade xoá tất cả phòng bên trong) */
  async removeTheater(id: string): Promise<{ message: string }> {
    const theater = await this.findOneTheater(id);
    await this.theaterRepository.remove(theater);
    return { message: `Đã xoá rạp "${theater.name}" thành công.` };
  }

  // ─── ROOMS ───────────────────────────────────────────────────────────────────

  /** Thêm phòng chiếu vào một rạp và tự động tạo ghế */
  async createRoom(theaterId: string, dto: CreateRoomDto): Promise<Room> {
    const theater = await this.findOneTheater(theaterId);

    // Tên phòng phải duy nhất trong cùng một rạp
    const existing = await this.roomRepository.findOne({
      where: { name: dto.name, theater: { id: theaterId } },
      relations: { theater: true },
    });
    if (existing) {
      throw new ConflictException(
        `Phòng "${dto.name}" đã tồn tại trong rạp này.`,
      );
    }

    const room = this.roomRepository.create({ ...dto, theater });
    const savedRoom = await this.roomRepository.save(room);

    // Tự động sinh danh sách ghế
    const seats: Seat[] = [];
    const seatsPerRow = 10;
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    for (let i = 0; i < dto.totalSeats; i++) {
      const rowIndex = Math.floor(i / seatsPerRow);
      const seatCol = (i % seatsPerRow) + 1;
      const rowLetter = alphabet[rowIndex] || `Row${rowIndex + 1}`;
      const seatNumber = `${rowLetter}${seatCol}`;

      // Hàng thứ 4, 5, 6 (D, E, F) sẽ là ghế VIP, hàng cuối cùng sẽ là COUPLE (Sweetbox), còn lại là NORMAL
      let type = SeatType.NORMAL;
      if (rowIndex >= 3 && rowIndex <= 5) {
        type = SeatType.VIP;
      }

      const totalRows = Math.ceil(dto.totalSeats / seatsPerRow);
      if (rowIndex === totalRows - 1 && totalRows > 1) {
        type = SeatType.COUPLE;
      }

      const seat = this.seatRepository.create({
        seat_number: seatNumber,
        type,
        room: savedRoom,
      });
      seats.push(seat);
    }
    await this.seatRepository.save(seats);

    return savedRoom;
  }

  /** Lấy tất cả phòng trong một rạp */
  findRoomsByTheater(theaterId: string): Promise<Room[]> {
    return this.roomRepository.find({
      where: { theater: { id: theaterId } },
      order: { name: 'ASC' },
    });
  }

  /** Lấy chi tiết một phòng */
  async findOneRoom(roomId: string): Promise<Room> {
    const room = await this.roomRepository.findOne({
      where: { id: roomId },
      relations: { theater: true },
    });
    if (!room) {
      throw new NotFoundException(`Không tìm thấy phòng có ID: ${roomId}`);
    }
    return room;
  }

  /** Cập nhật thông tin phòng */
  async updateRoom(roomId: string, dto: UpdateRoomDto): Promise<Room> {
    const room = await this.findOneRoom(roomId);
    Object.assign(room, dto);
    return this.roomRepository.save(room);
  }

  /** Xoá phòng chiếu */
  async removeRoom(roomId: string): Promise<{ message: string }> {
    const room = await this.findOneRoom(roomId);
    await this.roomRepository.remove(room);
    return { message: `Đã xoá phòng "${room.name}" thành công.` };
  }
}
