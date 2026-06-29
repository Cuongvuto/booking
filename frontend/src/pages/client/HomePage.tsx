import { useState, useRef, useEffect } from 'react';
import { useMovies } from '../../features/movies/hooks/useMovieQueries';
import { Link } from 'react-router-dom';
import { Play, Calendar, Clock, ChevronLeft, ChevronRight, Sparkles, Tv, ShieldCheck, Ticket, Star, Search, X } from 'lucide-react';
import TrailerModal from '../../components/TrailerModal';

export default function HomePage() {
  const { data: movies = [], isLoading, isError } = useMovies();
  const [activeTab, setActiveTab] = useState<'showing' | 'upcoming'>('showing');
  
  // Filters and Sorting States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [sortBy, setSortBy] = useState<'releaseDate' | 'title' | 'rating'>('releaseDate');

  // Hero Slider State
  const [currentSlide, setCurrentSlide] = useState(0);

  // Trailer Modal State
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);
  const [trailerUrl, setTrailerUrl] = useState('');
  const [trailerTitle, setTrailerTitle] = useState('');

  // Refs for Horizontal Scroll Carousel
  const carouselRef = useRef<HTMLDivElement>(null);

  const showingMovies = movies.filter((m) => m.isShowing);
  const upcomingMovies = movies.filter((m) => !m.isShowing);
  const activeMovies = activeTab === 'showing' ? showingMovies : upcomingMovies;

  // Extract unique genres dynamically
  const genres = [
    ...new Set(
      movies
        .map((m) => m.genre)
        .filter(Boolean)
        .flatMap((g) => g!.split(',').map((s) => s.trim()))
    )
  ].sort();

  // Local filter logic
  const filteredActiveMovies = activeMovies.filter((movie) => {
    if (searchQuery && !movie.title.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    if (selectedGenre) {
      const movieGenres = movie.genre ? movie.genre.split(',').map((s) => s.trim()) : [];
      if (!movieGenres.includes(selectedGenre)) {
        return false;
      }
    }
    return true;
  });

  // Local sorting logic
  const sortedMovies = [...filteredActiveMovies].sort((a, b) => {
    if (sortBy === 'title') {
      return a.title.localeCompare(b.title, 'vi-VN');
    }
    if (sortBy === 'rating') {
      const ratingA = a.averageRating || 0;
      const ratingB = b.averageRating || 0;
      return ratingB - ratingA;
    }
    // Default: releaseDate desc
    const dateA = new Date(a.releaseDate).getTime();
    const dateB = new Date(b.releaseDate).getTime();
    return dateB - dateA;
  });

  // Take up to 5 showing movies for the Hero Image Slider, fallback to upcoming movies if empty
  const heroSlides = showingMovies.length > 0 ? showingMovies.slice(0, 5) : upcomingMovies.slice(0, 5);

  // Recently released movies for the middle horizontal scroll list, fallback to upcoming if empty
  const recentlyReleased = showingMovies.length > 0 ? [...showingMovies].slice(0, 8) : [...upcomingMovies].slice(0, 8);

  // Autoplay effect for Hero Slider
  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000); // changes slides every 6 seconds
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  // Horizontal scroll handler
  const handleScroll = (direction: 'left' | 'right') => {
    if (carouselRef.current) {
      const { scrollLeft, clientWidth } = carouselRef.current;
      const scrollAmount = clientWidth * 0.75;
      carouselRef.current.scrollTo({
        left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const handlePlayTrailer = (url?: string, title?: string) => {
    if (url) {
      setTrailerUrl(url);
      setTrailerTitle(title || 'Movie Trailer');
      setIsTrailerOpen(true);
    }
  };

  return (
    <div className="space-y-12 pb-10">
      {/* 1. Hero Stage Banner (Autoplay Image Slider) */}
      {heroSlides.length > 0 && (
        <div className="relative rounded-3xl overflow-hidden min-h-[420px] md:h-[450px] border border-white/5 shadow-2xl bg-[#0d0f1a] group">
          
          {/* Slides wrapper */}
          {heroSlides.map((slide, index) => {
            const isActive = index === currentSlide;
            return (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-all duration-700 ease-in-out ${
                  isActive ? 'opacity-100 z-10 pointer-events-auto scale-100' : 'opacity-0 z-0 pointer-events-none scale-102'
                }`}
              >
                {/* Background image & gradient overlay */}
                <div className="absolute inset-0">
                  <img
                    src={slide.posterUrl}
                    alt={slide.title}
                    className="w-full h-full object-cover object-center opacity-30 scale-105 blur-[2px]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c10] via-[#0d0f1a]/85 to-black/30" />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0b0c10]/95 via-transparent to-transparent" />
                </div>

                {/* Hero Content Grid */}
                <div className="relative w-full h-full max-w-7xl mx-auto px-6 sm:px-12 grid grid-cols-1 md:grid-cols-3 gap-8 items-center py-8">
                  {/* Left/Center Text content */}
                  <div className="md:col-span-2 space-y-5">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-violet-500/15 text-violet-400 border border-violet-500/20 shadow-md">
                      <Sparkles className="w-3.5 h-3.5" />
                      {slide.isShowing ? 'PHIM HOT ĐANG CHIẾU' : 'PHIM SẮP CHIẾU'}
                    </span>
                    <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight drop-shadow-md leading-tight">
                      {slide.title}
                    </h1>
                    <p className="text-gray-400 text-sm sm:text-base line-clamp-3 leading-relaxed max-w-xl">
                      {slide.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-6 text-xs text-gray-400 pt-1">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-violet-500" />
                        {slide.duration} phút
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-violet-500" />
                        Khởi chiếu: {new Date(slide.releaseDate).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-3 pt-3">
                      <Link
                        to={`/movies/${slide.id}`}
                        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-sm transition-all shadow-lg shadow-violet-600/30 hover:shadow-violet-600/40 active:scale-95"
                      >
                        <Ticket className="w-4 h-4" />
                        Đặt Vé Ngay
                      </Link>
                      {slide.trailerUrl && (
                        <button
                          onClick={() => handlePlayTrailer(slide.trailerUrl, slide.title)}
                          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white font-semibold text-sm transition-all active:scale-95"
                        >
                          <Play className="w-4 h-4 fill-white" />
                          Xem Trailer
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Slanted Premium Poster Image (Right side on large screens) */}
                  <div className="hidden md:flex justify-end pr-4">
                    <div className="w-[180px] h-[260px] rounded-2xl overflow-hidden border-2 border-white/10 shadow-2xl shadow-violet-500/10 transform rotate-2 hover:rotate-0 transition-transform duration-500 bg-black/20">
                      <img
                        src={slide.posterUrl}
                        alt={slide.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Navigation Arrow controls */}
          {heroSlides.length > 1 && (
            <>
              <button
                onClick={prevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/45 border border-white/5 text-gray-400 hover:text-white hover:bg-black/65 transition-all opacity-0 group-hover:opacity-100 active:scale-90"
                title="Slide trước"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/45 border border-white/5 text-gray-400 hover:text-white hover:bg-black/65 transition-all opacity-0 group-hover:opacity-100 active:scale-90"
                title="Slide tiếp theo"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              {/* Dot Indicators */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
                {heroSlides.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      index === currentSlide ? 'bg-violet-500 w-6' : 'bg-white/30 hover:bg-white/50'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* 2. Recently Released Movies Carousel (Horizontal Slider) */}
      {recentlyReleased.length > 0 && (
        <div className="space-y-4 relative group">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-violet-400" />
                Phim Mới Phát Hành
              </h3>
              <p className="text-xs text-gray-500">Các siêu phẩm mới phát sóng gần đây nhất</p>
            </div>
            {/* Scroll navigation arrows */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleScroll('left')}
                className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                title="Trượt sang trái"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleScroll('right')}
                className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                title="Trượt sang phải"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Carousel container with edge fades */}
          <div className="relative">
            {/* Fade masks */}
            <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-[#0b0c10] to-transparent pointer-events-none z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-[#0b0c10] to-transparent pointer-events-none z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Horizontal Scroll list */}
            <div
              ref={carouselRef}
              className="flex items-center gap-6 overflow-x-auto scroll-smooth pb-4 scrollbar-none snap-x snap-mandatory"
              style={{ scrollbarWidth: 'none' }}
            >
              {recentlyReleased.map((movie) => (
                <div
                  key={movie.id}
                  className="snap-start flex-shrink-0 w-[200px] group/item relative rounded-2xl overflow-hidden bg-[#1f2833]/20 border border-white/5 hover:border-violet-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-violet-500/5"
                >
                  {/* Poster image card */}
                  <div className="relative aspect-[2/3] overflow-hidden bg-black/10">
                    <img
                      src={movie.posterUrl}
                      alt={movie.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover/item:scale-105"
                    />
                    
                    {/* Hover actions */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/item:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      {movie.trailerUrl && (
                        <button
                          onClick={() => handlePlayTrailer(movie.trailerUrl, movie.title)}
                          className="p-2.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white hover:bg-violet-600 hover:border-violet-500 transition-all active:scale-90"
                          title="Xem Trailer"
                        >
                          <Play className="w-4 h-4 fill-white ml-0.5" />
                        </button>
                      )}
                      <Link
                        to={`/movies/${movie.id}`}
                        className="p-2.5 rounded-full bg-violet-600 text-white hover:bg-violet-700 transition-all active:scale-90"
                        title="Đặt Vé"
                      >
                        <Ticket className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>

                  {/* Title details */}
                  <div className="p-3.5 space-y-1 bg-gradient-to-b from-[#1a1d2e]/40 to-[#0b0c10]">
                    <h4 className="font-bold text-xs text-white truncate group-hover/item:text-violet-400 transition-colors">
                      {movie.title}
                    </h4>
                    <div className="flex items-center justify-between text-[9px] text-gray-500">
                      <span>{movie.duration} phút</span>
                      <span>{new Date(movie.releaseDate).getFullYear()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. Movie List Grid Tabs */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-white/5 pb-4">
          <div className="flex gap-4">
            <button
              onClick={() => {
                setActiveTab('showing');
                setSearchQuery('');
                setSelectedGenre('');
                setSortBy('releaseDate');
              }}
              className={`text-lg font-bold pb-4 -mb-4 transition-all relative ${
                activeTab === 'showing'
                  ? 'text-white border-b-2 border-violet-500'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              Phim Đang Chiếu ({showingMovies.length})
            </button>
            <button
              onClick={() => {
                setActiveTab('upcoming');
                setSearchQuery('');
                setSelectedGenre('');
                setSortBy('releaseDate');
              }}
              className={`text-lg font-bold pb-4 -mb-4 transition-all relative ${
                activeTab === 'upcoming'
                  ? 'text-white border-b-2 border-violet-500'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              Phim Sắp Chiếu ({upcomingMovies.length})
            </button>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="p-4 rounded-2xl bg-[#1a1d2e] border border-white/10 flex flex-wrap gap-4 items-center justify-between shadow-lg">
          {/* Left side: Search input */}
          <div className="relative flex-grow max-w-md w-full">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm phim theo tên..."
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-9 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 hover:bg-white/10 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white focus:outline-none"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Right side: Filters & Sorting */}
          <div className="flex flex-wrap gap-3 items-center w-full sm:w-auto">
            {/* Genre Select */}
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-violet-500 cursor-pointer hover:bg-white/10 transition-colors"
            >
              <option value="" className="bg-[#1a1d2e] text-white">Tất cả thể loại</option>
              {genres.map((genre) => (
                <option key={genre} value={genre} className="bg-[#1a1d2e] text-white">
                  {genre}
                </option>
              ))}
            </select>

            {/* Sort Select */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-violet-500 cursor-pointer hover:bg-white/10 transition-colors"
            >
              <option value="releaseDate" className="bg-[#1a1d2e] text-white">Khởi chiếu (Mới nhất)</option>
              <option value="title" className="bg-[#1a1d2e] text-white">Tên phim A-Z</option>
              <option value="rating" className="bg-[#1a1d2e] text-white">Đánh giá cao nhất</option>
            </select>

            {/* Reset Filter Button */}
            {(searchQuery || selectedGenre || sortBy !== 'releaseDate') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedGenre('');
                  setSortBy('releaseDate');
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold hover:bg-red-500/20 active:scale-95 transition-all cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Đặt lại
              </button>
            )}
          </div>
        </div>

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mb-3" />
            <span>⏳ Đang tải danh sách phim...</span>
          </div>
        )}

        {isError && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            ⚠️ Lỗi tải phim. Hãy chắc chắn rằng API Backend đang hoạt động.
          </div>
        )}

        {!isLoading && sortedMovies.length === 0 && (
          <div className="text-center py-20 text-gray-500 text-sm">
            📭 Không tìm thấy phim phù hợp với bộ lọc.
          </div>
        )}

        {sortedMovies.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {sortedMovies.map((movie) => (
              <div
                key={movie.id}
                className="group relative rounded-2xl overflow-hidden bg-[#1f2833]/15 border border-white/5 hover:border-white/10 transition-all duration-300 flex flex-col h-full shadow-lg"
              >
                {/* Poster */}
                <div className="relative aspect-[2/3] overflow-hidden bg-black/10">
                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {/* Rating Restriction badge */}
                  {movie.ratingRestriction && (
                    <div className="absolute top-3 left-3 z-10">
                      <span className="px-2 py-0.5 rounded-sm bg-black/60 text-white font-extrabold text-[9px] border border-white/10 shadow-md">
                        {movie.ratingRestriction}
                      </span>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                    <Link
                      to={`/movies/${movie.id}`}
                      className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-center text-xs font-bold text-white shadow-lg shadow-violet-600/20 active:scale-95 transition-all"
                    >
                      Xem chi tiết
                    </Link>
                  </div>
                </div>

                {/* Content info card */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="font-bold text-sm text-white line-clamp-1 group-hover:text-violet-400 transition-colors">
                      {movie.title}
                    </h3>
                    <div className="flex items-center justify-between mt-1.5">
                      <p className="text-[10px] text-gray-500 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-violet-500/50" />
                        {movie.duration} phút
                      </p>
                      {movie.totalReviews !== undefined && movie.totalReviews > 0 && (
                        <div className="flex items-center gap-0.5 text-[10px] font-bold text-amber-400" title={`Điểm đánh giá: ${movie.averageRating?.toFixed(1)}/5`}>
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {movie.averageRating?.toFixed(1)}
                        </div>
                      )}
                    </div>
                  </div>

                  <Link
                    to={`/movies/${movie.id}`}
                    className={`w-full py-2 rounded-xl text-center text-xs font-bold transition-all ${
                      movie.isShowing
                        ? 'bg-violet-600 hover:bg-violet-700 text-white shadow-md shadow-violet-600/10'
                        : 'bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300'
                    }`}
                  >
                    {movie.isShowing ? 'Mua vé' : 'Chi tiết'}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Brand Advantages Section */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-6 pt-6 border-t border-white/5">
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-4 hover:border-violet-500/20 transition-colors">
          <div className="p-3 rounded-xl bg-violet-600/25 text-violet-400">
            <Ticket className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-white font-bold text-sm">Đặt vé siêu tốc</h4>
            <p className="text-gray-500 text-[10px] mt-0.5">Đặt ghế và thanh toán dưới 1 phút</p>
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-4 hover:border-violet-500/20 transition-colors">
          <div className="p-3 rounded-xl bg-violet-600/25 text-violet-400">
            <Tv className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-white font-bold text-sm">Trải nghiệm đỉnh cao</h4>
            <p className="text-gray-500 text-[10px] mt-0.5">Phòng chiếu hiện đại IMAX & Atmos</p>
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-4 hover:border-violet-500/20 transition-colors col-span-2 md:col-span-1">
          <div className="p-3 rounded-xl bg-violet-600/25 text-violet-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-white font-bold text-sm">Giao dịch an toàn</h4>
            <p className="text-gray-500 text-[10px] mt-0.5">Bảo mật giao dịch tuyệt đối 100%</p>
          </div>
        </div>
      </div>

      {/* 5. Trailer Playback Modal */}
      <TrailerModal
        isOpen={isTrailerOpen}
        onClose={() => setIsTrailerOpen(false)}
        trailerUrl={trailerUrl}
        movieTitle={trailerTitle}
      />
    </div>
  );
}
