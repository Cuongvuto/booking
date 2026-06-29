import { useState } from 'react';
import { Calendar, Plus, Trash2, Clock, DollarSign, X } from 'lucide-react';
import {
  useShowtimes,
  useCreateShowtime,
  useDeleteShowtime,
} from '../../../features/showtimes/hooks/useShowtimeQueries';
import { useMovies } from '../../../features/movies/hooks/useMovieQueries';
import { useTheaters } from '../../../features/theaters/hooks/useTheaterQueries';
import { toast } from 'react-toastify';

export default function ShowtimesPage() {
  const { data: showtimes = [], isLoading: isLoadingShowtimes, isError: isErrorShowtimes } = useShowtimes();
  const { data: movies = [] } = useMovies();
  const { data: theaters = [] } = useTheaters();

  const createShowtimeMutation = useCreateShowtime();
  const deleteShowtimeMutation = useDeleteShowtime();

  // Modal and Form state
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMovieId, setSelectedMovieId] = useState('');
  const [selectedTheaterId, setSelectedTheaterId] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  // Get rooms for selected theater
  const activeTheater = theaters.find((t) => t.id === selectedTheaterId);
  const rooms = activeTheater?.rooms || [];

  const handleTheaterChange = (theaterId: string) => {
    setSelectedTheaterId(theaterId);
    setSelectedRoomId(''); // Reset room selection
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xoá suất chiếu này? Tất cả dữ liệu ghế đặt và booking liên quan sẽ bị xoá.')) {
      try {
        await deleteShowtimeMutation.mutateAsync(id);
        toast.success('Xoá suất chiếu thành công!');
      } catch (err: any) {
        toast.error(err?.response?.data?.message || 'Không thể xoá suất chiếu.');
      }
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMovieId || !selectedRoomId || !startTime || !endTime) {
      toast.warn('Vui lòng điền đầy đủ thông tin suất chiếu.');
      return;
    }

    if (new Date(endTime) <= new Date(startTime)) {
      toast.error('Thời gian kết thúc phải sau thời gian bắt đầu.');
      return;
    }

    try {
      await createShowtimeMutation.mutateAsync({
        movieId: selectedMovieId,
        roomId: selectedRoomId,
        start_time: new Date(startTime).toISOString(),
        end_time: new Date(endTime).toISOString(),
      });

      toast.success('Lên lịch suất chiếu mới thành công!');
      setIsOpen(false);
      setSelectedMovieId('');
      setSelectedTheaterId('');
      setSelectedRoomId('');
      setStartTime('');
      setEndTime('');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Có lỗi xảy ra (trùng lịch phòng...).');
    }
  };

  // Helper formatting function
  const formatDateTime = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleString('vi-VN', {
      weekday: 'short',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Calendar className="w-6 h-6 text-violet-400" />
            Lịch Chiếu Phim
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Quản lý giờ chiếu và phòng chiếu cho từng bộ phim
          </p>
        </div>
        <button
          onClick={() => setIsOpen(true)}
          id="btn-add-showtime"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium transition-all duration-150 shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Tạo Suất Chiếu
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#1a1d2e] border border-white/10 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Tổng Suất Chiếu</p>
            <p className="text-3xl font-bold text-white mt-1">{showtimes.length}</p>
          </div>
          <Clock className="w-8 h-8 text-violet-400/20" />
        </div>
        <div className="p-4 rounded-xl bg-[#1a1d2e] border border-white/10 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Phòng Chiếu Hoạt Động</p>
            <p className="text-3xl font-bold text-emerald-400 mt-1">
              {[...new Set(showtimes.map((s) => s.room?.id))].length}
            </p>
          </div>
          <Calendar className="w-8 h-8 text-emerald-400/20" />
        </div>
        <div className="p-4 rounded-xl bg-[#1a1d2e] border border-white/10 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Tổng Số Phim Lên Lịch</p>
            <p className="text-3xl font-bold text-amber-400 mt-1">
              {[...new Set(showtimes.map((s) => s.movie?.id))].length}
            </p>
          </div>
          <Calendar className="w-8 h-8 text-amber-400/20" />
        </div>
      </div>

      {isLoadingShowtimes && (
        <div className="text-center py-10 text-gray-400">
          ⏳ Đang tải danh sách suất chiếu...
        </div>
      )}

      {isErrorShowtimes && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          ⚠️ Lỗi tải dữ liệu. Hãy chắc chắn rằng API Backend đang chạy.
        </div>
      )}

      {!isLoadingShowtimes && showtimes.length === 0 && (
        <div className="text-center py-12 rounded-2xl bg-[#1a1d2e] border border-white/10 text-gray-400">
          📭 Chưa có suất chiếu nào được tạo. Nhấn "Tạo Suất Chiếu" để bắt đầu lên lịch.
        </div>
      )}

      {showtimes.length > 0 && (
        <div className="rounded-2xl bg-[#1a1d2e] border border-white/10 overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  <th className="px-6 py-4">Phim</th>
                  <th className="px-6 py-4">Rạp & Phòng Chiếu</th>
                  <th className="px-6 py-4">Thời Gian Bắt Đầu</th>
                  <th className="px-6 py-4">Thời Gian Kết Thúc</th>
                  <th className="px-6 py-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm text-gray-300">
                {showtimes.map((showtime) => (
                  <tr key={showtime.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={showtime.movie?.posterUrl || 'https://placehold.co/100x150?text=Poster'}
                          alt={showtime.movie?.title}
                          className="w-10 h-14 object-cover rounded-lg border border-white/10 shadow-md flex-shrink-0"
                        />
                        <div>
                          <p className="font-bold text-white leading-tight">{showtime.movie?.title}</p>
                          <p className="text-xs text-gray-500 mt-1">{showtime.movie?.duration} phút</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-white">{showtime.room?.theater?.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {showtime.room?.name} ({showtime.room?.roomType})
                      </p>
                    </td>
                    <td className="px-6 py-4 font-semibold text-violet-400">
                      {formatDateTime(showtime.start_time)}
                    </td>
                    <td className="px-6 py-4 text-gray-400">
                      {formatDateTime(showtime.end_time)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(showtime.id)}
                        className="p-2 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-all active:scale-95"
                        title="Xoá suất chiếu"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Showtime Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-[#1a1d2e] border border-white/10 overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-violet-400" />
                Tạo Suất Chiếu Mới
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded hover:bg-white/5 text-gray-400 hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              {/* Select Movie */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">Chọn Phim *</label>
                <select
                  required
                  value={selectedMovieId}
                  onChange={(e) => setSelectedMovieId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#121420] border border-white/10 text-white text-sm focus:border-violet-500 focus:outline-none transition-all"
                >
                  <option value="">-- Click để chọn phim --</option>
                  {movies.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title} ({m.duration} phút)
                    </option>
                  ))}
                </select>
              </div>

              {/* Select Theater and Room */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-400">Chọn Cụm Rạp *</label>
                  <select
                    required
                    value={selectedTheaterId}
                    onChange={(e) => handleTheaterChange(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#121420] border border-white/10 text-white text-sm focus:border-violet-500 focus:outline-none transition-all"
                  >
                    <option value="">-- Chọn rạp --</option>
                    {theaters.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-400">Chọn Phòng Chiếu *</label>
                  <select
                    required
                    disabled={!selectedTheaterId}
                    value={selectedRoomId}
                    onChange={(e) => setSelectedRoomId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#121420] border border-white/10 text-white text-sm focus:border-violet-500 focus:outline-none transition-all disabled:opacity-50"
                  >
                    <option value="">-- Chọn phòng --</option>
                    {rooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.roomType} - {r.totalSeats} ghế)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Start Time & End Time */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-400">Bắt Đầu *</label>
                  <input
                    type="datetime-local"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#121420] border border-white/10 text-white text-sm focus:border-violet-500 focus:outline-none transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-400">Kết Thúc *</label>
                  <input
                    type="datetime-local"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#121420] border border-white/10 text-white text-sm focus:border-violet-500 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={createShowtimeMutation.isPending}
                className="w-full mt-2 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-all duration-150 flex items-center justify-center gap-2"
              >
                {createShowtimeMutation.isPending ? 'Đang xếp lịch...' : 'Xếp Lịch Chiếu'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
