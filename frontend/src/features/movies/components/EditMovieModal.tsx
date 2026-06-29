import { useRef, useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'react-toastify';
import { X, Upload, Film } from 'lucide-react';
import { useUpdateMovie } from '../hooks/useMovieQueries';
import type { Movie } from '../../../types/movie';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';

const schema = z.object({
  title: z.string().min(1, 'Tên phim không được để trống'),
  description: z.string().min(10, 'Mô tả phải có ít nhất 10 ký tự'),
  releaseDate: z.string().min(1, 'Vui lòng chọn ngày chiếu'),
  duration: z.coerce.number().int().min(1, 'Thời lượng phải lớn hơn 0'),
  trailerUrl: z.string().url('URL trailer không hợp lệ').optional().or(z.literal('')),
  isShowing: z.boolean().optional(),
  director: z.string().optional(),
  author: z.string().optional(),
  genre: z.string().optional(),
  language: z.string().optional(),
  ratingRestriction: z.string().optional(),
});

type FormInputs = z.infer<typeof schema>;

interface Props {
  isOpen: boolean;
  onClose: () => void;
  movie: Movie | null;
}

export default function EditMovieModal({ isOpen, onClose, movie }: Props) {
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [posterPreview, setPosterPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const quillRef = useRef<Quill | null>(null);
  const updateMovie = useUpdateMovie();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormInputs>({
    resolver: zodResolver(schema) as any,
  });

  // Load movie data on open
  useEffect(() => {
    if (isOpen && movie) {
      // Release date inside DB might contain time / ISO format. We only need YYYY-MM-DD for input[type="date"]
      let releaseDateStr = '';
      if (movie.releaseDate) {
        releaseDateStr = new Date(movie.releaseDate).toISOString().split('T')[0];
      }

      reset({
        title: movie.title || '',
        description: movie.description || '',
        releaseDate: releaseDateStr,
        duration: movie.duration || 0,
        trailerUrl: movie.trailerUrl || '',
        isShowing: movie.isShowing ?? true,
        director: movie.director || '',
        author: movie.author || '',
        genre: movie.genre || '',
        language: movie.language || '',
        ratingRestriction: movie.ratingRestriction || '',
      });

      setPosterFile(null);
      setPosterPreview(movie.posterUrl || null);

      // Initialize Quill if it's not initialized
      if (editorRef.current && !quillRef.current) {
        quillRef.current = new Quill(editorRef.current, {
          theme: 'snow',
          modules: {
            toolbar: [
              [{ header: [1, 2, 3, false] }],
              ['bold', 'italic', 'underline', 'strike'],
              [{ list: 'ordered' }, { list: 'bullet' }],
              ['clean'],
            ],
          },
          placeholder: 'Nhập thông tin chi tiết phim (đạo diễn, tác giả, dàn diễn viên, nội dung chi tiết...)',
        });
      }

      // Preload Quill content
      if (quillRef.current) {
        quillRef.current.root.innerHTML = movie.detailedInfo || '';
      }
    }
  }, [isOpen, movie, reset]);

  // Clean up on close
  useEffect(() => {
    if (!isOpen) {
      setPosterFile(null);
      setPosterPreview(null);
      if (quillRef.current) {
        quillRef.current.setText('');
      }
    }
  }, [isOpen]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
      toast.error('Chỉ chấp nhận định dạng ảnh (jpg, png, gif, webp)!');
      return;
    }
    setPosterFile(file);
    setPosterPreview(URL.createObjectURL(file));
  };

  const onSubmit = async (data: FormInputs) => {
    if (!movie) return;
    const detailedInfo = quillRef.current?.root.innerHTML === '<p><br></p>' ? '' : quillRef.current?.root.innerHTML || '';
    try {
      await updateMovie.mutateAsync({
        id: movie.id,
        payload: {
          ...data,
          trailerUrl: data.trailerUrl || undefined,
          poster: posterFile || undefined,
          detailedInfo: detailedInfo || undefined,
        },
      });
      toast.success('Cập nhật phim thành công!');
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Cập nhật phim thất bại!');
    }
  };

  if (!isOpen || !movie) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Panel */}
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#1a1d2e] border border-white/10 rounded-2xl shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#1a1d2e] border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-violet-600/20">
              <Film className="w-5 h-5 text-violet-400" />
            </div>
            <h2 className="text-lg font-semibold text-white">Chỉnh Sửa Phim</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          {/* Poster Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Ảnh Poster <span className="text-gray-500 font-normal">(giữ nguyên nếu không chọn ảnh mới)</span>
            </label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="cursor-pointer relative flex flex-col items-center justify-center w-full h-44 rounded-xl border-2 border-dashed border-white/20 hover:border-violet-500/60 transition-colors overflow-hidden group"
            >
              {posterPreview ? (
                <>
                  <img
                    src={posterPreview}
                    alt="Poster preview"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Upload className="w-8 h-8 text-white" />
                    <span className="ml-2 text-white text-sm font-medium">Thay đổi ảnh</span>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-2 text-gray-500 group-hover:text-violet-400 transition-colors">
                  <Upload className="w-8 h-8" />
                  <span className="text-sm">Click để chọn ảnh poster</span>
                  <span className="text-xs opacity-70">JPG, PNG, GIF, WEBP</span>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Tên Phim <span className="text-red-400">*</span>
            </label>
            <input
              {...register('title')}
              type="text"
              placeholder="Vd: Avengers: Endgame"
              className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
            />
            {errors.title && <p className="mt-1 text-xs text-red-400">{errors.title.message}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Mô Tả <span className="text-red-400">*</span>
            </label>
            <textarea
              {...register('description')}
              rows={3}
              placeholder="Nội dung tóm tắt phim..."
              className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all resize-none"
            />
            {errors.description && <p className="mt-1 text-xs text-red-400">{errors.description.message}</p>}
          </div>

          {/* Release Date & Duration */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Ngày Chiếu <span className="text-red-400">*</span>
              </label>
              <input
                {...register('releaseDate')}
                type="date"
                className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all [color-scheme:dark]"
              />
              {errors.releaseDate && <p className="mt-1 text-xs text-red-400">{errors.releaseDate.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Thời Lượng (phút) <span className="text-red-400">*</span>
              </label>
              <input
                {...register('duration')}
                type="number"
                min={1}
                placeholder="120"
                className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
              />
              {errors.duration && <p className="mt-1 text-xs text-red-400">{errors.duration.message}</p>}
            </div>
          </div>

          {/* Trailer URL */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              URL Trailer <span className="text-gray-500 font-normal">(tuỳ chọn)</span>
            </label>
            <input
              {...register('trailerUrl')}
              type="url"
              placeholder="https://youtube.com/watch?v=..."
              className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
            />
            {errors.trailerUrl && <p className="mt-1 text-xs text-red-400">{errors.trailerUrl.message}</p>}
          </div>

          {/* Director & Author */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Đạo Diễn
              </label>
              <input
                {...register('director')}
                type="text"
                placeholder="Tên đạo diễn"
                className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Tác Giả / Biên Kịch
              </label>
              <input
                {...register('author')}
                type="text"
                placeholder="Tên tác giả"
                className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Genre & Language */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Thể Loại
              </label>
              <input
                {...register('genre')}
                type="text"
                placeholder="Vd: Hành động, Viễn tưởng"
                className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Ngôn Ngữ
              </label>
              <input
                {...register('language')}
                type="text"
                placeholder="Vd: Tiếng Anh (Phụ đề Tiếng Việt)"
                className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Rating Restrictions */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Giới Hạn Độ Tuổi (Rating)
            </label>
            <select
              {...register('ratingRestriction')}
              className="w-full px-4 py-2.5 rounded-lg bg-[#1a1d2e] border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
            >
              <option value="">Không giới hạn</option>
              <option value="P">P - Thích hợp cho mọi độ tuổi</option>
              <option value="K">K - Dưới 13 tuổi với sự giám sát của cha mẹ</option>
              <option value="T13">T13 - Cấm khán giả dưới 13 tuổi</option>
              <option value="T16">T16 - Cấm khán giả dưới 16 tuổi</option>
              <option value="T18">T18 - Cấm khán giả dưới 18 tuổi</option>
              <option value="C">C - Không phổ biến</option>
            </select>
          </div>

          {/* Detailed Info (Quill Rich Text) */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Thông Tin Chi Tiết (Quill Rich Text)
            </label>
            <div className="bg-white/5 rounded-lg border border-white/10 overflow-hidden">
              <div ref={editorRef} style={{ minHeight: '150px' }} className="text-white bg-transparent" />
            </div>
          </div>

          {/* isShowing toggle */}
          <div className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
            <input
              {...register('isShowing')}
              type="checkbox"
              id="isShowing"
              className="w-4 h-4 rounded accent-violet-500"
            />
            <label htmlFor="isShowing" className="text-sm text-gray-300 cursor-pointer">
              Đang chiếu <span className="text-gray-500">(bỏ chọn nếu là phim Sắp chiếu)</span>
            </label>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-lg border border-white/10 text-gray-300 hover:bg-white/5 transition-colors font-medium"
            >
              Huỷ
            </button>
            <button
              type="submit"
              disabled={isSubmitting || updateMovie.isPending}
              className="flex-1 px-4 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:bg-violet-600/50 text-white font-medium transition-colors"
            >
              {updateMovie.isPending ? 'Đang lưu...' : 'Lưu Thay Đổi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
