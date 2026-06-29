import { useState } from 'react';
import { Trash2, Pencil, ExternalLink, Clock, CalendarDays, Search } from 'lucide-react';
import { toast } from 'react-toastify';
import type { Movie } from '../../../types/movie';
import { useDeleteMovie } from '../hooks/useMovieQueries';

interface Props {
  movies: Movie[];
  isLoading: boolean;
  onEdit: (movie: Movie) => void;
}

export default function MovieTable({ movies, isLoading, onEdit }: Props) {
  const [search, setSearch] = useState('');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const deleteMovie = useDeleteMovie();

  const filtered = movies.filter((m) =>
    m.title.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    try {
      await deleteMovie.mutateAsync(id);
      toast.success('Xóa phim thành công!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xóa phim thất bại!');
    } finally {
      setConfirmId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm kiếm phim..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
        />
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-4xl mb-3">🎬</p>
          <p className="text-sm">{search ? 'Không tìm thấy phim phù hợp' : 'Chưa có phim nào. Hãy thêm phim đầu tiên!'}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/5">
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Phim</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Trạng Thái</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Ngày Chiếu</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Thời Lượng</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Trailer</th>
                <th className="text-right px-4 py-3 text-gray-400 font-medium">Hành Động</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((movie, idx) => (
                <tr
                  key={movie.id}
                  className={`border-b border-white/5 hover:bg-white/5 transition-colors ${idx % 2 === 0 ? '' : 'bg-white/[0.02]'}`}
                >
                  {/* Movie info */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={movie.posterUrl}
                        alt={movie.title}
                        className="w-10 h-14 object-cover rounded-lg flex-shrink-0 border border-white/10"
                      />
                      <div className="min-w-0">
                        <p className="text-white font-medium truncate max-w-[200px]">{movie.title}</p>
                        <p className="text-gray-500 text-xs truncate max-w-[200px] mt-0.5">{movie.description}</p>
                      </div>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    {movie.isShowing ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        Đang chiếu
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/15 text-amber-400 border border-amber-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        Sắp chiếu
                      </span>
                    )}
                  </td>

                  {/* Release Date */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 text-gray-300">
                      <CalendarDays className="w-3.5 h-3.5 text-gray-500" />
                      {new Date(movie.releaseDate).toLocaleDateString('vi-VN')}
                    </div>
                  </td>

                  {/* Duration */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 text-gray-300">
                      <Clock className="w-3.5 h-3.5 text-gray-500" />
                      {movie.duration} phút
                    </div>
                  </td>

                  {/* Trailer */}
                  <td className="px-4 py-3">
                    {movie.trailerUrl ? (
                      <a
                        href={movie.trailerUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-violet-400 hover:text-violet-300 text-xs transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Xem trailer
                      </a>
                    ) : (
                      <span className="text-gray-600 text-xs">—</span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3 text-right">
                    {confirmId === movie.id ? (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setConfirmId(null)}
                          className="px-2.5 py-1 text-xs rounded-lg border border-white/10 text-gray-400 hover:bg-white/5 transition-colors"
                        >
                          Huỷ
                        </button>
                        <button
                          onClick={() => handleDelete(movie.id)}
                          disabled={deleteMovie.isPending}
                          className="px-2.5 py-1 text-xs rounded-lg bg-red-600/80 hover:bg-red-600 text-white transition-colors disabled:opacity-50"
                        >
                          {deleteMovie.isPending ? '...' : 'Xác nhận'}
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onEdit(movie)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-violet-400 hover:bg-violet-500/10 transition-colors"
                          title="Sửa phim"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setConfirmId(movie.id)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          title="Xóa phim"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
