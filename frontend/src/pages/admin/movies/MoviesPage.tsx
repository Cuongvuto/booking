import { useState } from 'react';
import { Plus, Film } from 'lucide-react';
import { useMovies } from '../../../features/movies/hooks/useMovieQueries';
import MovieTable from '../../../features/movies/components/MovieTable';
import AddMovieModal from '../../../features/movies/components/AddMovieModal';
import EditMovieModal from '../../../features/movies/components/EditMovieModal';
import type { Movie } from '../../../types/movie';

export default function MoviesPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);

  const { data: movies = [], isLoading, isError } = useMovies();

  const showingCount = movies.filter((m) => m.isShowing).length;
  const upcomingCount = movies.filter((m) => !m.isShowing).length;

  const handleEditClick = (movie: Movie) => {
    setEditingMovie(movie);
    setIsEditModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Film className="w-6 h-6 text-violet-400" />
            Quản Lý Phim
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Thêm, xem và xóa phim trong hệ thống
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          id="btn-add-movie"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium transition-all duration-150 shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Thêm Phim
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#1a1d2e] border border-white/10">
          <p className="text-xs text-gray-500 uppercase tracking-wider">Tổng Phim</p>
          <p className="text-3xl font-bold text-white mt-1">{movies.length}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#1a1d2e] border border-white/10">
          <p className="text-xs text-gray-500 uppercase tracking-wider">Đang Chiếu</p>
          <p className="text-3xl font-bold text-emerald-400 mt-1">{showingCount}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#1a1d2e] border border-white/10">
          <p className="text-xs text-gray-500 uppercase tracking-wider">Sắp Chiếu</p>
          <p className="text-3xl font-bold text-amber-400 mt-1">{upcomingCount}</p>
        </div>
      </div>

      {/* Error state */}
      {isError && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          ⚠️ Không thể tải danh sách phim. Kiểm tra kết nối backend.
        </div>
      )}

      {/* Table */}
      <div className="rounded-2xl bg-[#1a1d2e] border border-white/10 p-6">
        <MovieTable movies={movies} isLoading={isLoading} onEdit={handleEditClick} />
      </div>

      {/* Add Movie Modal */}
      <AddMovieModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

      {/* Edit Movie Modal */}
      <EditMovieModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingMovie(null);
        }}
        movie={editingMovie}
      />
    </div>
  );
}
