import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useMovie, useMovies, useMovieReviews, useCreateMovieReview, useDeleteMovieReview } from '../../features/movies/hooks/useMovieQueries';
import { useShowtimes } from '../../features/showtimes/hooks/useShowtimeQueries';
import { useAuthStore } from '../../store/useAuthStore';
import { Clock, Calendar, Film, Play, Star, MapPin, ChevronRight, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import TrailerModal from '../../components/TrailerModal';

export default function MovieDetailPage() {
  const { id = '' } = useParams<{ id: string }>();
  const { data: movie, isLoading: isLoadingMovie, isError: isErrorMovie } = useMovie(id);
  const { data: showtimes = [], isLoading: isLoadingShowtimes } = useShowtimes(id);
  const { data: allMovies = [] } = useMovies();

  const { data: reviews = [], isLoading: isLoadingReviews } = useMovieReviews(id);
  const createReviewMutation = useCreateMovieReview();
  const deleteReviewMutation = useDeleteMovieReview(id);
  const { user, isAuthenticated } = useAuthStore();

  const [isTrailerOpen, setIsTrailerOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [days, setDays] = useState<any[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<string>('all');

  // Review form states
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState<string>('');

  const handleNearMeClick = () => {
    if (!navigator.geolocation) {
      toast.error('Trình duyệt của bạn không hỗ trợ định vị.');
      return;
    }

    toast.info('Đang xác định vị trí của bạn...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        // Center coordinates of major cities
        const cities = [
          { code: 'hn', name: 'Hà Nội', lat: 21.0285, lng: 105.8542 },
          { code: 'hcm', name: 'TP. Hồ Chí Minh', lat: 10.8231, lng: 106.6297 },
          { code: 'dn', name: 'Đà Nẵng', lat: 16.0544, lng: 108.2022 },
        ];

        // Haversine distance formula
        const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
          const R = 6371; // Earth's radius in km
          const dLat = (lat2 - lat1) * (Math.PI / 180);
          const dLon = (lon2 - lon1) * (Math.PI / 180);
          const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
          return R * c;
        };

        let closestCity = cities[0];
        let minDistance = Infinity;

        cities.forEach((city) => {
          const dist = getDistance(latitude, longitude, city.lat, city.lng);
          if (dist < minDistance) {
            minDistance = dist;
            closestCity = city;
          }
        });

        setSelectedLocation(closestCity.code);
        toast.success(`Đã định vị thành công! Đang lọc rạp gần bạn nhất tại: ${closestCity.name}`);
      },
      (error) => {
        console.error(error);
        toast.error('Không thể lấy vị trí của bạn. Vui lòng chọn thủ công.');
      }
    );
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.warn('Vui lòng điền nội dung nhận xét.');
      return;
    }

    try {
      await createReviewMutation.mutateAsync({
        movieId: id,
        payload: { rating, comment },
      });
      toast.success('Gửi đánh giá thành công!');
      setComment('');
      setRating(5);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Có lỗi xảy ra khi gửi đánh giá.');
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xoá đánh giá này?')) {
      try {
        await deleteReviewMutation.mutateAsync(reviewId);
        toast.success('Đã xoá đánh giá thành công.');
      } catch (err) {
        toast.error('Có lỗi xảy ra khi xoá đánh giá.');
      }
    }
  };

  // Generate date list for the upcoming 7 days starting from today
  useEffect(() => {
    const dateList = [];
    const today = new Date();
    const weekdayNames = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);

      let label = weekdayNames[date.getDay()];
      if (i === 0) label = 'Hôm nay';

      dateList.push({
        dayOfMonth: date.getDate(),
        dayOfWeek: label,
        fullDateStr: date.toDateString(),
        dateObj: date,
      });
    }

    setDays(dateList);
    if (dateList.length > 0) {
      setSelectedDate(dateList[0].fullDateStr);
    }
  }, []);

  if (isLoadingMovie) {
    return (
      <div className="flex flex-col items-center justify-center py-40 text-gray-400">
        <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mb-4" />
        <span>⏳ Đang tải thông tin phim...</span>
      </div>
    );
  }

  if (isErrorMovie || !movie) {
    return (
      <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm max-w-md mx-auto text-center my-20">
        ⚠️ Không tìm thấy bộ phim hoặc xảy ra lỗi kết nối.
      </div>
    );
  }

  // Actual database aggregate rating and review counts
  const ratingStr = movie.averageRating !== undefined && movie.totalReviews && movie.totalReviews > 0
    ? movie.averageRating.toFixed(1)
    : '0.0';
  const reviewsCount = movie.totalReviews || 0;

  // Split tagline from description (first sentence)
  const descParts = movie.description.split('.');
  const tagline = descParts[0] ? descParts[0] + '.' : '';
  const remainingDesc = descParts.slice(1).join('.').trim();

  // Helper to categorize theater location based on address/name
  const getTheaterCity = (address: string, name: string): string => {
    const addr = (address || '').toLowerCase();
    const n = (name || '').toLowerCase();
    if (addr.includes('hà nội') || addr.includes('ha noi') || n.includes('hà nội') || n.includes('ha noi')) {
      return 'hn';
    }
    if (
      addr.includes('hồ chí minh') ||
      addr.includes('ho chi minh') ||
      addr.includes('tphcm') ||
      addr.includes('hcm') ||
      addr.includes('sài gòn') ||
      addr.includes('sai gon') ||
      n.includes('hồ chí minh') ||
      n.includes('ho chi minh') ||
      n.includes('hcm')
    ) {
      return 'hcm';
    }
    if (addr.includes('đà nẵng') || addr.includes('da nang') || n.includes('đà nẵng') || n.includes('da nang')) {
      return 'dn';
    }
    return 'other';
  };

  // Filter showtimes for the selected date and location
  const filteredShowtimes = showtimes.filter((st) => {
    const stDate = new Date(st.start_time).toDateString();
    if (stDate !== selectedDate) return false;

    if (selectedLocation !== 'all') {
      const theater = st.room?.theater;
      if (!theater) return false;
      const city = getTheaterCity(theater.address, theater.name);
      if (city !== selectedLocation) return false;
    }

    return true;
  });

  // Group filtered showtimes by theater
  const showtimesByTheater: { [theaterId: string]: { name: string; address: string; list: typeof filteredShowtimes } } = {};
  filteredShowtimes.forEach((st) => {
    const theater = st.room?.theater;
    if (!theater) return;
    if (!showtimesByTheater[theater.id]) {
      showtimesByTheater[theater.id] = {
        name: theater.name,
        address: theater.address,
        list: [],
      };
    }
    showtimesByTheater[theater.id].list.push(st);
  });

  // Fetch other now-showing movies for the sidebar
  const sidebarMovies = allMovies
    .filter((m) => m.id !== id && m.isShowing)
    .slice(0, 4);

  const getRatingBadge = (rating?: string) => {
    if (!rating) return null;
    let colorClass = 'bg-gray-600';
    if (rating === 'P') colorClass = 'bg-green-600';
    else if (rating === 'K') colorClass = 'bg-blue-600';
    else if (rating === 'T13') colorClass = 'bg-amber-600';
    else if (rating === 'T16') colorClass = 'bg-orange-600';
    else if (rating === 'T18') colorClass = 'bg-red-600';
    else if (rating === 'C') colorClass = 'bg-red-800';
    return (
      <span className={`px-2 py-0.5 rounded-sm text-xs font-extrabold ${colorClass} text-white`}>
        {rating}
      </span>
    );
  };

  return (
    <div className="space-y-8 pb-10">
      {/* 1. Hero Banner section */}
      <div className="relative overflow-hidden bg-[#0d0f1a] rounded-3xl border border-white/5 shadow-2xl p-6 sm:p-10">
        {/* Blur Background Cover */}
        <div
          className="absolute inset-0 bg-cover bg-center scale-110 filter blur-3xl opacity-20 pointer-events-none"
          style={{ backgroundImage: `url(${movie.posterUrl})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0f1a] via-transparent to-[#0d0f1a]/40 pointer-events-none" />

        {/* Content Grid */}
        <div className="relative grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
          {/* Left Column: Poster Image with Play Overlay */}
          <div
            onClick={() => setIsTrailerOpen(true)}
            className="md:col-span-1 aspect-[2/3] rounded-2xl overflow-hidden border border-white/10 shadow-xl bg-black/20 cursor-pointer group relative"
          >
            <img
              src={movie.posterUrl}
              alt={movie.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {/* Play overlay hover */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <div className="p-4 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white transform scale-90 group-hover:scale-100 transition-all duration-300">
                <Play className="w-10 h-10 fill-white ml-0.5" />
              </div>
            </div>
          </div>

          {/* Right Column: Movie Info Details */}
          <div className="md:col-span-3 space-y-5">
            {/* Age Rating and tags */}
            <div className="flex flex-wrap items-center gap-3">
              {getRatingBadge(movie.ratingRestriction)}
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                movie.isShowing
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                  : 'bg-amber-500/15 text-amber-400 border border-amber-500/20'
              }`}>
                {movie.isShowing ? 'Đang Chiếu' : 'Sắp Chiếu'}
              </span>
            </div>

            {/* Title & Subdetails */}
            <div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                {movie.title}
              </h2>
              <p className="text-gray-400 text-sm mt-1">
                {movie.duration} phút • {new Date(movie.releaseDate).getFullYear()} • {movie.language || 'Tiếng Việt'}
              </p>
            </div>

            {/* Star Rating display */}
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 w-fit">
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="w-4 h-4 fill-amber-400" />
                <span className="font-bold text-white text-base">{ratingStr}</span>
              </div>
              <div className="w-px h-4 bg-white/15" />
              <span className="text-xs text-gray-400">từ <span className="text-white font-medium">{reviewsCount}</span> đánh giá</span>
            </div>

            {/* Tagline / quote */}
            {tagline && (
              <p className="text-violet-400/90 text-sm italic leading-relaxed">
                "{tagline}"
              </p>
            )}

            {/* Movie Description */}
            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Nội dung</h4>
              <p className="text-gray-300 text-sm leading-relaxed">
                {remainingDesc || movie.description}
              </p>
            </div>

            {/* Metadata Fields Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-white/5 text-xs">
              <div>
                <span className="text-gray-500 block">Ngày chiếu</span>
                <span className="text-gray-300 font-medium">{new Date(movie.releaseDate).toLocaleDateString('vi-VN')}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Thể loại</span>
                <span className="text-gray-300 font-medium">{movie.genre || 'Hành động, Drama'}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Đạo diễn</span>
                <span className="text-gray-300 font-medium">{movie.director || 'Chưa cập nhật'}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Tác giả</span>
                <span className="text-gray-300 font-medium">{movie.author || 'Chưa cập nhật'}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Ngôn ngữ</span>
                <span className="text-gray-300 font-medium">{movie.language || 'Tiếng Việt'}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Giới hạn tuổi</span>
                <span className="text-gray-300 font-medium">{movie.ratingRestriction || 'Không'}</span>
              </div>
            </div>

            {/* Quill Detailed Rich Text (if available) */}
            {movie.detailedInfo && (
              <div className="pt-4 border-t border-white/5 space-y-2">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Thông Tin Chi Tiết</h4>
                <div 
                  className="text-gray-300 text-xs sm:text-sm leading-relaxed prose prose-invert max-w-none" 
                  dangerouslySetInnerHTML={{ __html: movie.detailedInfo }} 
                />
              </div>
            )}

            {/* Trailer Action Button */}
            {movie.trailerUrl && (
              <button
                onClick={() => setIsTrailerOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold text-xs transition-colors shadow-lg shadow-violet-500/20 active:scale-95"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                Xem trailer
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. Main content area: Showtimes on Left, Now Showing Sidebar on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Area (Col 1 & 2): Showtimes Selector */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Film className="w-5 h-5 text-violet-400" />
                Lịch chiếu {movie.title}
              </h3>
              <p className="text-xs text-gray-500">Chọn ngày và suất chiếu phù hợp để đặt vé</p>
            </div>

            {/* Filter inputs */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="appearance-none bg-[#1a1d2e] border border-white/10 text-white text-xs rounded-xl pl-3 pr-8 py-2 focus:outline-none focus:ring-1 focus:ring-violet-500 cursor-pointer"
                >
                  <option value="all" className="bg-[#1a1d2e] text-white">Tất cả địa điểm</option>
                  <option value="hcm" className="bg-[#1a1d2e] text-white">Hồ Chí Minh</option>
                  <option value="hn" className="bg-[#1a1d2e] text-white">Hà Nội</option>
                  <option value="dn" className="bg-[#1a1d2e] text-white">Đà Nẵng</option>
                </select>
                <ChevronRight className="w-3 h-3 text-gray-500 absolute right-3 top-1/2 -translate-y-1/2 rotate-90 pointer-events-none" />
              </div>
              <button
                onClick={handleNearMeClick}
                className="flex items-center gap-1 px-3 py-2 bg-[#1a1d2e] border border-white/10 rounded-xl text-xs text-white hover:bg-white/10 transition-colors active:scale-95 cursor-pointer"
              >
                <MapPin className="w-3 h-3 text-gray-500" />
                Gần bạn
              </button>
            </div>
          </div>

          {/* Dynamic 7-Days Calendar Row */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {days.map((day) => {
              const isActive = selectedDate === day.fullDateStr;
              return (
                <button
                  key={day.fullDateStr}
                  onClick={() => setSelectedDate(day.fullDateStr)}
                  className={`flex flex-col items-center justify-center min-w-[70px] py-3 rounded-xl border transition-all text-center ${
                    isActive
                      ? 'bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-500/20'
                      : 'bg-white/5 border-white/5 text-gray-400 hover:bg-white/10 hover:border-white/10'
                  }`}
                >
                  <span className="text-lg font-extrabold leading-none">{day.dayOfMonth}</span>
                  <span className="text-[10px] uppercase font-semibold mt-1 opacity-80">{day.dayOfWeek}</span>
                </button>
              );
            })}
          </div>

          {/* Showtimes lists grouped by Theater */}
          <div className="space-y-4">
            {isLoadingShowtimes && (
              <div className="flex items-center justify-center py-10">
                <div className="w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
              </div>
            )}

            {!isLoadingShowtimes && Object.keys(showtimesByTheater).length === 0 && (
              <div className="p-8 rounded-2xl bg-[#1a1d2e] border border-white/10 text-center text-gray-500 text-sm">
                📭 Không có suất chiếu nào cho ngày đã chọn. Vui lòng chọn ngày khác!
              </div>
            )}

            {!isLoadingShowtimes && Object.keys(showtimesByTheater).length > 0 && (
              <div className="space-y-4">
                {Object.entries(showtimesByTheater).map(([theaterId, theaterData]) => (
                  <div
                    key={theaterId}
                    className="p-5 rounded-2xl bg-[#1a1d2e] border border-white/10 space-y-4 shadow-lg hover:border-white/15 transition-all"
                  >
                    {/* Theater Info */}
                    <div className="border-b border-white/5 pb-3">
                      <h4 className="font-bold text-white text-sm leading-tight">{theaterData.name}</h4>
                      <p className="text-xs text-gray-500 mt-1">{theaterData.address}</p>
                    </div>

                    {/* Showtimes Slots */}
                    <div className="flex flex-wrap gap-2.5">
                      {theaterData.list.map((st) => {
                        const timeStr = new Date(st.start_time).toLocaleTimeString('vi-VN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        });

                        return (
                          <Link
                            key={st.id}
                            to={`/booking/${st.id}`}
                            className="group flex flex-col items-center justify-center bg-[#0b0c10]/60 border border-white/5 rounded-xl px-4 py-2.5 hover:border-violet-500 hover:bg-violet-600/10 transition-all text-center min-w-[90px]"
                          >
                            <span className="text-base font-bold text-white group-hover:text-violet-400 transition-colors">
                              {timeStr}
                            </span>
                            <span className="text-[9px] text-gray-500 mt-0.5">
                              {st.room?.name}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reviews Section */}
          <div className="space-y-6 pt-6 border-t border-white/5">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                Đánh giá từ khán giả ({reviewsCount})
              </h3>
              <p className="text-xs text-gray-500">Ý kiến nhận xét từ những người xem trước</p>
            </div>

            {/* Write a review form */}
            <div className="p-5 rounded-2xl bg-[#1a1d2e] border border-white/10 space-y-4 shadow-lg">
              <h4 className="font-bold text-white text-sm">Viết đánh giá của bạn</h4>
              {isAuthenticated ? (
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  {/* Star rating selector */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400">Chọn số sao:</span>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => {
                        const isFilled = hoverRating !== null ? star <= hoverRating : star <= rating;
                        return (
                          <button
                            type="button"
                            key={star}
                            onClick={() => setRating(star)}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(null)}
                            className="text-amber-400 hover:scale-110 transition-transform focus:outline-none cursor-pointer"
                          >
                            <Star
                              className={`w-6 h-6 ${isFilled ? 'fill-amber-400 text-amber-400' : 'text-gray-600'}`}
                            />
                          </button>
                        );
                      })}
                    </div>
                    <span className="text-xs font-bold text-amber-400 ml-2">
                      {hoverRating !== null ? hoverRating : rating} / 5 Sao
                    </span>
                  </div>

                  {/* Comment input */}
                  <div className="space-y-1">
                    <textarea
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Chia sẻ cảm nhận của bạn về bộ phim này..."
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 resize-none"
                    />
                  </div>

                  {/* Submit button */}
                  <button
                    type="submit"
                    disabled={createReviewMutation.isPending}
                    className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-lg transition-all active:scale-95 cursor-pointer"
                  >
                    {createReviewMutation.isPending ? 'Đang gửi...' : 'Gửi Đánh Giá'}
                  </button>
                </form>
              ) : (
                <div className="py-2 text-xs text-gray-400">
                  Vui lòng{' '}
                  <Link to="/login" state={{ from: `/movies/${id}` }} className="text-violet-400 font-bold hover:underline">
                    đăng nhập
                  </Link>{' '}
                  để gửi nhận xét, đánh giá cho bộ phim này.
                </div>
              )}
            </div>

            {/* Reviews List */}
            <div className="space-y-4">
              {isLoadingReviews ? (
                <div className="flex items-center justify-center py-6">
                  <div className="w-5 h-5 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : reviews.length === 0 ? (
                <div className="p-6 rounded-2xl bg-white/5 border border-white/5 text-center text-gray-500 text-xs">
                  📭 Chưa có lượt đánh giá nào cho phim này. Hãy là người đầu tiên nhận xét!
                </div>
              ) : (
                <div className="divide-y divide-white/5 space-y-4">
                  {reviews.map((rev) => {
                    const isAuthor = user?.id === rev.user?.id;
                    const isAdminOrStaff = user?.role === 'admin' || user?.role === 'staff';
                    const canDelete = isAuthor || isAdminOrStaff;

                    return (
                      <div key={rev.id} className="pt-4 first:pt-0 flex gap-4 items-start justify-between">
                        <div className="space-y-1.5 flex-grow">
                          {/* User email & date */}
                          <div className="flex items-center gap-2 flex-wrap text-xs">
                            <span className="font-bold text-white">
                              {rev.user?.email ? rev.user.email.split('@')[0] : 'Khán giả'}
                            </span>
                            <span className="text-gray-500 text-[10px]">•</span>
                            <span className="text-gray-500 text-[10px]">
                              {new Date(rev.createdAt).toLocaleDateString('vi-VN')}
                            </span>
                          </div>

                          {/* Stars display */}
                          <div className="flex items-center gap-0.5 text-amber-400">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3.5 h-3.5 ${
                                  i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-600'
                                }`}
                              />
                            ))}
                          </div>

                          {/* Comment comment */}
                          <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{rev.comment}</p>
                        </div>

                        {/* Delete Review button */}
                        {canDelete && (
                          <button
                            onClick={() => handleDeleteReview(rev.id)}
                            disabled={deleteReviewMutation.isPending}
                            className="p-2 rounded-xl border border-white/5 hover:border-red-500/20 text-gray-500 hover:text-red-400 transition-colors bg-white/5 disabled:opacity-50 cursor-pointer"
                            title="Xoá đánh giá này"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Area (Col 3): "Phim đang chiếu" Sidebar */}
        <div className="lg:col-span-1 space-y-5">
          <div className="border-b border-white/10 pb-3">
            <h3 className="text-base font-bold text-white uppercase tracking-wider">Phim đang chiếu</h3>
          </div>

          <div className="space-y-4">
            {sidebarMovies.length === 0 ? (
              <p className="text-gray-500 text-xs">Không có phim nào khác đang chiếu.</p>
            ) : (
              sidebarMovies.map((m) => {
                const sidebarRating = ((m.title.charCodeAt(0) % 20) / 10 + 8.0).toFixed(1);
                return (
                  <Link
                    key={m.id}
                    to={`/movies/${m.id}`}
                    className="flex gap-3 bg-[#1a1d2e] border border-white/5 hover:border-white/10 p-3 rounded-xl transition-all group hover:scale-[1.02]"
                  >
                    {/* Small Poster */}
                    <img
                      src={m.posterUrl}
                      alt={m.title}
                      className="w-12 h-16 object-cover rounded-lg border border-white/10 flex-shrink-0"
                    />

                    {/* Metadata details */}
                    <div className="min-w-0 flex flex-col justify-between py-0.5">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {getRatingBadge(m.ratingRestriction)}
                          <p className="text-white text-xs font-bold truncate group-hover:text-violet-400 transition-colors max-w-[150px]">
                            {m.title}
                          </p>
                        </div>
                        <p className="text-gray-500 text-[10px] mt-0.5 truncate">
                          {m.genre || 'Hoạt hình, Hành động'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 text-amber-400 text-[11px] font-bold">
                        <Star className="w-3 h-3 fill-amber-400" />
                        {sidebarRating}
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* 3. Trailer playback Modal Overlay */}
      <TrailerModal
        isOpen={isTrailerOpen}
        onClose={() => setIsTrailerOpen(false)}
        trailerUrl={movie.trailerUrl}
        movieTitle={movie.title}
      />
    </div>
  );
}
