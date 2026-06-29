import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Showtime } from './entities/showtime.entity';
import { Movie } from '../movies/entities/movie.entity';
import { Room } from '../theaters/entities/room.entity';
import { Seat } from '../bookings/entities/seat.entity';
import { ShowtimeSeat, SeatStatus } from '../bookings/entities/showtime-seat.entity';
import { CreateShowtimeDto } from './dto/create-showtime.dto';
import { UpdateShowtimeDto } from './dto/update-showtime.dto';

@Injectable()
export class ShowtimesService {
  constructor(
    @InjectRepository(Showtime)
    private readonly showtimeRepository: Repository<Showtime>,
    @InjectRepository(Movie)
    private readonly movieRepository: Repository<Movie>,
    @InjectRepository(Room)
    private readonly roomRepository: Repository<Room>,
    @InjectRepository(Seat)
    private readonly seatRepository: Repository<Seat>,
    @InjectRepository(ShowtimeSeat)
    private readonly showtimeSeatRepository: Repository<ShowtimeSeat>,
  ) {}

  /**
   * Tạo suất chiếu mới.
   * Sau khi tạo showtime, tự động sinh hàng ShowtimeSeat cho từng ghế trong phòng.
   */
  async create(dto: CreateShowtimeDto): Promise<Showtime> {
    // 1. Validate movie
    const movie = await this.movieRepository.findOneBy({ id: dto.movieId });
    if (!movie) {
      throw new NotFoundException(`Không tìm thấy phim ID: ${dto.movieId}`);
    }

    // 2. Validate room
    const room = await this.roomRepository.findOne({
      where: { id: dto.roomId },
      relations: { seats: true },
    });
    if (!room) {
      throw new NotFoundException(`Không tìm thấy phòng ID: ${dto.roomId}`);
    }

    // 3. Validate time logic
    const startTime = new Date(dto.start_time);
    const endTime = new Date(dto.end_time);
    if (endTime <= startTime) {
      throw new BadRequestException('Thời gian kết thúc phải sau thời gian bắt đầu.');
    }

    // 4. Check room conflict — no overlapping showtimes in the same room
    const conflict = await this.showtimeRepository
      .createQueryBuilder('s')
      .where('s.room_id = :roomId', { roomId: dto.roomId })
      .andWhere('s.start_time < :end_time AND s.end_time > :start_time', {
        start_time: startTime,
        end_time: endTime,
      })
      .getOne();

    if (conflict) {
      throw new BadRequestException(
        `Phòng đã có suất chiếu trùng giờ (${conflict.start_time.toISOString()} – ${conflict.end_time.toISOString()}).`,
      );
    }

    // 5. Create & save showtime
    const showtime = this.showtimeRepository.create({
      movie,
      room,
      start_time: startTime,
      end_time: endTime,
    });
    const saved = await this.showtimeRepository.save(showtime);

    // 6. Auto-generate one ShowtimeSeat row per seat in the room
    if (room.seats && room.seats.length > 0) {
      const showtimeSeats = room.seats.map((seat) =>
        this.showtimeSeatRepository.create({
          showtime: saved,
          seat,
          status: SeatStatus.AVAILABLE,
        }),
      );
      await this.showtimeSeatRepository.save(showtimeSeats);
    }

    return this.findOne(saved.id);
  }

  /** Lấy tất cả suất chiếu, kèm thông tin phim và phòng */
  findAll(): Promise<Showtime[]> {
    return this.showtimeRepository.find({
      relations: { movie: true, room: { theater: true } },
      order: { start_time: 'ASC' },
    });
  }

  /** Lấy các suất chiếu theo movieId */
  findByMovie(movieId: string): Promise<Showtime[]> {
    return this.showtimeRepository.find({
      where: { movie: { id: movieId } },
      relations: { movie: true, room: { theater: true } },
      order: { start_time: 'ASC' },
    });
  }

  /** Lấy chi tiết một suất chiếu kèm danh sách ghế */
  async findOne(id: string): Promise<Showtime> {
    const showtime = await this.showtimeRepository.findOne({
      where: { id },
      relations: {
        movie: true,
        room: { theater: true },
        showtime_seats: { seat: true },
      },
    });
    if (!showtime) {
      throw new NotFoundException(`Không tìm thấy suất chiếu ID: ${id}`);
    }
    return showtime;
  }

  /** Cập nhật suất chiếu (giờ chiếu, giá vé) */
  async update(id: string, dto: UpdateShowtimeDto): Promise<Showtime> {
    const showtime = await this.findOne(id);

    if (dto.movieId) {
      const movie = await this.movieRepository.findOneBy({ id: dto.movieId });
      if (!movie) throw new NotFoundException(`Không tìm thấy phim ID: ${dto.movieId}`);
      showtime.movie = movie;
    }

    if (dto.roomId) {
      const room = await this.roomRepository.findOneBy({ id: dto.roomId });
      if (!room) throw new NotFoundException(`Không tìm thấy phòng ID: ${dto.roomId}`);
      showtime.room = room;
    }

    if (dto.start_time) showtime.start_time = new Date(dto.start_time);
    if (dto.end_time) showtime.end_time = new Date(dto.end_time);

    // Validate time after update
    if (showtime.end_time <= showtime.start_time) {
      throw new BadRequestException('Thời gian kết thúc phải sau thời gian bắt đầu.');
    }

    return this.showtimeRepository.save(showtime);
  }

  /** Xoá suất chiếu (cascade xoá ShowtimeSeat) */
  async remove(id: string): Promise<{ message: string }> {
    const showtime = await this.findOne(id);
    await this.showtimeRepository.remove(showtime);
    return { message: `Đã xoá suất chiếu ID: ${id} thành công.` };
  }
}
