import { useState, useEffect } from 'react';
import { useShowtimes } from '../../features/showtimes/hooks/useShowtimeQueries';
import { useMovies } from '../../features/movies/hooks/useMovieQueries';
import { useTheaters } from '../../features/theaters/hooks/useTheaterQueries';
import { CalendarDays, Film, MapPin, ChevronRight, Clock, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SchedulePage() {
  const { data: showtimes = [], isLoading: isLoadingShowtimes } = useShowtimes();
  const { data: movies = [], isLoading: isLoadingMovies } = useMovies();
  const { data: theaters = [], isLoading: isLoadingTheaters } = useTheaters();

  // Filters State
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedMovieId, setSelectedMovieId] = useState<string>('all');
  const [selectedTheaterId, setSelectedTheaterId] = useState<string>('all');
  const [days, setDays] = useState<any[]>([]);

  // Generate 7-day calendar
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

  const isLoading = isLoadingShowtimes || isLoadingMovies || isLoadingTheaters;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 text-gray-400">
        <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mb-4" />
        <span>⏳ Đang tải lịch chiếu phim...</span>
      </div>
    );
  }

  // Filter showtimes
  const filteredShowtimes = showtimes.filter((st) => {
    // 1. Date match
    const stDate = new Date(st.start_time).toDateString();
    if (stDate !== selectedDate) return false;

    // 2. Movie match
    if (selectedMovieId !== 'all' && st.movie?.id !== selectedMovieId) return false;

    // 3. Theater match
    if (selectedTheaterId !== 'all' && st.room?.theater?.id !== selectedTheaterId) return false;

    return true;
  });

  // Group showtimes by Theater, then subgroup by Movie
  const scheduleData: {
    [theaterId: string]: {
      name: string;
      address: string;
      movies: {
        [movieId: string]: {
          title: string;
          posterUrl: string;
          duration: number;
          genre?: string;
          ratingRestriction?: string;
          list: typeof filteredShowtimes;
        };
      };
    };
  } = {};

  filteredShowtimes.forEach((st) => {
    const theater = st.room?.theater;
    const movie = st.movie;
    if (!theater || !movie) return;

    // Initialize theater group
    if (!scheduleData[theater.id]) {
      scheduleData[theater.id] = {
        name: theater.name,
        address: theater.address,
        movies: {},
      };
    }

    // Initialize movie group within theater
    if (!scheduleData[theater.id].movies[movie.id]) {
      scheduleData[theater.id].movies[movie.id] = {
        title: movie.title,
        posterUrl: movie.posterUrl,
        duration: movie.duration,
        genre: movie.genre,
        ratingRestriction: movie.ratingRestriction,
        list: [],
      };
    }

    // Push showtime slot
    scheduleData[theater.id].movies[movie.id].list.push(st);
  });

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
      <span className={`px-1.5 py-0.5 rounded-sm text-[9px] font-extrabold ${colorClass} text-white`}>
        {rating}
      </span>
    );
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-3">
          <CalendarDays className="w-6 h-6 text-violet-400" />
          Lịch Chiếu & Suất Chiếu Toàn Hệ Thống
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Chọn ngày, lọc theo phim hoặc rạp chiếu để đặt vé nhanh nhất
        </p>
      </div>

      {/* 1. Date Calendar Selector Row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {days.map((day) => {
          const isActive = selectedDate === day.fullDateStr;
          return (
            <button
              key={day.fullDateStr}
              onClick={() => setSelectedDate(day.fullDateStr)}
              className={`flex flex-col items-center justify-center min-w-[75px] py-3.5 rounded-2xl border transition-all text-center ${
                isActive
                  ? 'bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-500/20'
                  : 'bg-[#1a1d2e]/40 border-white/5 text-gray-400 hover:bg-white/10 hover:border-white/10'
              }`}
            >
              <span className="text-xl font-extrabold leading-none">{day.dayOfMonth}</span>
              <span className="text-[10px] uppercase font-semibold mt-1 opacity-85">{day.dayOfWeek}</span>
            </button>
          );
        })}
      </div>

      {/* 2. Interactive Dropdown Filters Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white/5 border border-white/10 p-4 rounded-2xl">
        {/* Movie Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
            <Film className="w-3.5 h-3.5 text-violet-400" />
            Lọc theo phim
          </label>
          <div className="relative">
            <select
              value={selectedMovieId}
              onChange={(e) => setSelectedMovieId(e.target.value)}
              className="w-full appearance-none bg-[#1a1d2e] border border-white/10 text-white text-xs rounded-xl pl-4 pr-10 py-3 focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent transition-all cursor-pointer"
            >
              <option value="all" className="bg-[#1a1d2e] text-white">Tất cả phim ({movies.length})</option>
              {movies.map((m) => (
                <option key={m.id} value={m.id} className="bg-[#1a1d2e] text-white">
                  {m.title}
                </option>
              ))}
            </select>
            <ChevronRight className="w-4 h-4 text-gray-500 absolute right-4 top-1/2 -translate-y-1/2 rotate-90 pointer-events-none" />
          </div>
        </div>

        {/* Theater Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-violet-400" />
            Lọc theo rạp chiếu
          </label>
          <div className="relative">
            <select
              value={selectedTheaterId}
              onChange={(e) => setSelectedTheaterId(e.target.value)}
              className="w-full appearance-none bg-[#1a1d2e] border border-white/10 text-white text-xs rounded-xl pl-4 pr-10 py-3 focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent transition-all cursor-pointer"
            >
              <option value="all" className="bg-[#1a1d2e] text-white">Tất cả rạp chiếu ({theaters.length})</option>
              {theaters.map((t) => (
                <option key={t.id} value={t.id} className="bg-[#1a1d2e] text-white">
                  {t.name}
                </option>
              ))}
            </select>
            <ChevronRight className="w-4 h-4 text-gray-500 absolute right-4 top-1/2 -translate-y-1/2 rotate-90 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* 3. Schedule Results List */}
      <div className="space-y-6">
        {Object.keys(scheduleData).length === 0 ? (
          <div className="p-16 rounded-3xl bg-[#1a1d2e] border border-white/5 text-center text-gray-500 text-sm">
            📭 Không có suất chiếu nào khớp với bộ lọc của bạn cho ngày đã chọn. Vui lòng đổi bộ lọc hoặc ngày chiếu!
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(scheduleData).map(([theaterId, theaterData]) => (
              <div
                key={theaterId}
                className="p-6 rounded-2xl bg-[#1a1d2e]/40 border border-white/5 shadow-xl space-y-6"
              >
                {/* Theater Header Section */}
                <div className="border-b border-white/5 pb-4 flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-violet-600/20 text-violet-400 flex-shrink-0 mt-0.5">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-white text-base leading-tight">
                      {theaterData.name}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">{theaterData.address}</p>
                  </div>
                </div>

                {/* Movies and slots lists */}
                <div className="space-y-6">
                  {Object.entries(theaterData.movies).map(([movieId, movieData]) => (
                    <div
                      key={movieId}
                      className="flex flex-col sm:flex-row gap-5 items-start bg-black/20 p-4 rounded-xl border border-white/5"
                    >
                      {/* Movie Small Poster */}
                      <Link
                        to={`/movies/${movieId}`}
                        className="w-16 h-24 rounded-lg overflow-hidden border border-white/10 flex-shrink-0 shadow-lg group relative bg-black/10"
                      >
                        <img
                          src={movieData.posterUrl}
                          alt={movieData.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </Link>

                      {/* Movie Info & Slots */}
                      <div className="flex-1 space-y-4 min-w-0">
                        {/* Title details */}
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            {getRatingBadge(movieData.ratingRestriction)}
                            <Link
                              to={`/movies/${movieId}`}
                              className="text-white text-sm font-bold truncate hover:text-violet-400 transition-colors"
                            >
                              {movieData.title}
                            </Link>
                          </div>
                          <p className="text-[10px] text-gray-500 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-violet-500/50" />
                            {movieData.duration} phút • {movieData.genre || 'Hoạt hình, Hành động'}
                          </p>
                        </div>

                        {/* Slots Buttons */}
                        <div className="flex flex-wrap gap-2.5">
                          {movieData.list.map((st) => {
                            const timeStr = new Date(st.start_time).toLocaleTimeString('vi-VN', {
                              hour: '2-digit',
                              minute: '2-digit',
                            });

                            // Generate a mock price or get from Showtime if database schema allows it
                            const priceText = st.price 
                              ? `${Number(st.price).toLocaleString('vi-VN')} đ` 
                              : '90,000 đ';

                            return (
                              <Link
                                key={st.id}
                                to={`/booking/${st.id}`}
                                className="group flex flex-col items-center justify-center bg-[#0b0c10]/60 border border-white/5 rounded-xl px-4 py-2 hover:border-violet-500 hover:bg-violet-600/10 transition-all text-center min-w-[85px]"
                              >
                                <span className="text-sm font-bold text-white group-hover:text-violet-400 transition-colors">
                                  {timeStr}
                                </span>
                                <span className="text-[8px] text-gray-500 mt-0.5">
                                  {st.room?.name} • {priceText}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
