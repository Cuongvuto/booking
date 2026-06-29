import { useState, useRef, useEffect } from 'react';
import { Film, Users, Ticket, TrendingUp, Calendar, Filter, X, ChevronLeft, ChevronRight, Activity } from 'lucide-react';
import { useMovies } from '../../features/movies/hooks/useMovieQueries';
import { useUsers } from '../../features/auth/hooks/useUserQueries';
import { useAllBookings } from '../../features/booking/hooks/useBookingQueries';
import { useTheaters } from '../../features/theaters/hooks/useTheaterQueries';

export default function DashboardPage() {
  const { data: movies = [], isLoading: isLoadingMovies } = useMovies();
  const { data: users = [], isLoading: isLoadingUsers } = useUsers();
  const { data: bookings = [], isLoading: isLoadingBookings } = useAllBookings();
  const { data: theaters = [], isLoading: isLoadingTheaters } = useTheaters();

  // Filters State
  const [selectedDateRange, setSelectedDateRange] = useState<'today' | '7days' | '30days' | 'all'>('30days');
  const [selectedMovieId, setSelectedMovieId] = useState<string>('');
  const [selectedTheaterId, setSelectedTheaterId] = useState<string>('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Chart Hover State
  const [hoveredPoint, setHoveredPoint] = useState<{
    x: number;
    y: number;
    label: string;
    value: number;
  } | null>(null);

  // Date range checking utility
  const isWithinDateRange = (createdAtStr: string, range: typeof selectedDateRange) => {
    const createdAt = new Date(createdAtStr);
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    switch (range) {
      case 'today':
        return createdAt >= startOfToday;
      case '7days': {
        const sevenDaysAgo = new Date(startOfToday.getTime() - 7 * 24 * 60 * 60 * 1000);
        return createdAt >= sevenDaysAgo;
      }
      case '30days': {
        const thirtyDaysAgo = new Date(startOfToday.getTime() - 30 * 24 * 60 * 60 * 1000);
        return createdAt >= thirtyDaysAgo;
      }
      case 'all':
      default:
        return true;
    }
  };

  // Filtered bookings
  const filteredBookings = bookings.filter((booking) => {
    if (!isWithinDateRange(booking.created_at, selectedDateRange)) return false;
    if (selectedMovieId && booking.showtime?.movie?.id !== selectedMovieId) return false;
    if (selectedTheaterId && booking.showtime?.room?.theater?.id !== selectedTheaterId) return false;
    return true;
  });

  const confirmedBookings = filteredBookings.filter((b) => b.status === 'confirmed');
  const pendingBookings = filteredBookings.filter((b) => b.status === 'pending');
  const cancelledBookings = filteredBookings.filter((b) => b.status === 'cancelled');

  const totalRevenue = confirmedBookings.reduce((sum, b) => sum + b.total_price, 0);

  // Generate chart data based on selected range
  let chartData: { label: string; value: number }[] = [];

  if (selectedDateRange === 'today') {
    const hoursMap: { [hour: string]: number } = {};
    for (let i = 0; i < 24; i++) {
      hoursMap[`${i.toString().padStart(2, '0')}:00`] = 0;
    }
    confirmedBookings.forEach((b) => {
      const d = new Date(b.created_at);
      const hr = `${d.getHours().toString().padStart(2, '0')}:00`;
      if (hr in hoursMap) {
        hoursMap[hr] += b.total_price;
      }
    });
    chartData = Object.entries(hoursMap).map(([label, value]) => ({ label, value }));
  } else if (selectedDateRange === '7days') {
    const last7Days: { [dateStr: string]: number } = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const key = `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}`;
      last7Days[key] = 0;
    }
    confirmedBookings.forEach((b) => {
      const d = new Date(b.created_at);
      const key = `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}`;
      if (key in last7Days) {
        last7Days[key] += b.total_price;
      }
    });
    chartData = Object.entries(last7Days).map(([label, value]) => ({ label, value }));
  } else if (selectedDateRange === '30days') {
    const last30Days: { [dateStr: string]: number } = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const key = `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}`;
      last30Days[key] = 0;
    }
    confirmedBookings.forEach((b) => {
      const d = new Date(b.created_at);
      const key = `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}`;
      if (key in last30Days) {
        last30Days[key] += b.total_price;
      }
    });
    chartData = Object.entries(last30Days).map(([label, value]) => ({ label, value }));
  } else {
    // Group by month
    const monthsMap: { [monthStr: string]: number } = {};
    for (let i = 11; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `Thg ${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear().toString().slice(-2)}`;
      monthsMap[key] = 0;
    }
    confirmedBookings.forEach((b) => {
      const d = new Date(b.created_at);
      const key = `Thg ${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear().toString().slice(-2)}`;
      if (key in monthsMap) {
        monthsMap[key] += b.total_price;
      }
    });
    chartData = Object.entries(monthsMap).map(([label, value]) => ({ label, value }));
  }

  // SVG Chart configurations
  const width = 650;
  const height = 240;
  const paddingLeft = 70;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 40;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const maxValue = Math.max(...chartData.map((d) => d.value), 100000);

  const points = chartData.map((d, index) => {
    const x = paddingLeft + (index / (chartData.length - 1 || 1)) * chartWidth;
    const y = paddingTop + (1 - d.value / maxValue) * chartHeight;
    return { x, y, label: d.label, value: d.value };
  });

  const linePath = points.length > 0
    ? points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
    : '';

  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].x} ${paddingTop + chartHeight} L ${points[0].x} ${paddingTop + chartHeight} Z`
    : '';

  const gridLinesCount = 4;
  const gridLines = Array.from({ length: gridLinesCount + 1 }).map((_, i) => {
    const val = (maxValue * i) / gridLinesCount;
    const y = paddingTop + (1 - val / maxValue) * chartHeight;
    return { y, value: val };
  });

  // Filter X axis labels to prevent overlaps
  const labelInterval = chartData.length > 15 ? 5 : chartData.length > 8 ? 2 : 1;

  // Pagination calculation
  const totalItems = filteredBookings.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedBookings = filteredBookings.slice(startIndex, startIndex + itemsPerPage);

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage((prev) => prev - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
  };

  // Stats definition
  const stats = [
    {
      label: 'Tổng Phim',
      value: isLoadingMovies ? '...' : movies.length.toString(),
      icon: Film,
      color: 'text-violet-400',
      bg: 'bg-violet-500/10 border-violet-500/20',
    },
    {
      label: 'Người Dùng',
      value: isLoadingUsers ? '...' : users.length.toString(),
      icon: Users,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10 border-blue-500/20',
    },
    {
      label: 'Vé Đạt (Thành Công)',
      value: isLoadingBookings ? '...' : confirmedBookings.length.toString(),
      icon: Ticket,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10 border-emerald-500/20',
    },
    {
      label: 'Doanh Thu',
      value: isLoadingBookings ? '...' : totalRevenue.toLocaleString('vi-VN') + ' đ',
      icon: TrendingUp,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10 border-amber-500/20',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Dashboard</h2>
          <p className="text-sm text-gray-500 mt-1">Tổng quan và thống kê trực tiếp hệ thống CineBook</p>
        </div>
      </div>

      {/* Advanced Filters bar */}
      <div className="p-4 rounded-2xl bg-[#1a1d2e] border border-white/10 flex flex-wrap gap-4 items-center justify-between shadow-lg">
        {/* Date range pills */}
        <div className="flex gap-1 p-1 bg-white/5 rounded-xl border border-white/5">
          {(
            [
              { id: 'today', label: 'Hôm nay' },
              { id: '7days', label: '7 ngày' },
              { id: '30days', label: '30 ngày' },
              { id: 'all', label: 'Tất cả' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setSelectedDateRange(tab.id);
                setCurrentPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 ${
                selectedDateRange === tab.id
                  ? 'bg-violet-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dropdowns */}
        <div className="flex flex-wrap gap-4 items-center">
          {/* Movie Filter */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider flex items-center gap-1">
              <Film className="w-3.5 h-3.5" />
              Phim:
            </span>
            <select
              value={selectedMovieId}
              onChange={(e) => {
                setSelectedMovieId(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-violet-500 font-medium max-w-[180px] cursor-pointer hover:bg-white/10 transition-colors"
            >
              <option value="" className="bg-[#1a1d2e] text-white">Tất cả phim</option>
              {movies.map((m) => (
                <option key={m.id} value={m.id} className="bg-[#1a1d2e] text-white">
                  {m.title}
                </option>
              ))}
            </select>
          </div>

          {/* Theater Filter */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider flex items-center gap-1">
              <Activity className="w-3.5 h-3.5" />
              Rạp:
            </span>
            <select
              value={selectedTheaterId}
              onChange={(e) => {
                setSelectedTheaterId(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-violet-500 font-medium max-w-[180px] cursor-pointer hover:bg-white/10 transition-colors"
            >
              <option value="" className="bg-[#1a1d2e] text-white">Tất cả rạp</option>
              {theaters.map((t) => (
                <option key={t.id} value={t.id} className="bg-[#1a1d2e] text-white">
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* Reset Filters button */}
          {(selectedMovieId || selectedTheaterId || selectedDateRange !== '30days') && (
            <button
              onClick={() => {
                setSelectedMovieId('');
                setSelectedTheaterId('');
                setSelectedDateRange('30days');
                setCurrentPage(1);
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold hover:bg-red-500/20 active:scale-95 transition-all"
              title="Đặt lại tất cả bộ lọc"
            >
              <X className="w-3.5 h-3.5" />
              Đặt lại
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="p-5 rounded-2xl bg-[#1a1d2e] border border-white/10 shadow-lg transition-transform hover:-translate-y-0.5">
            <div className={`inline-flex p-2.5 rounded-xl border ${bg} mb-3`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <p className="text-2xl font-bold text-white tracking-tight">{value}</p>
            <p className="text-xs text-gray-500 mt-1 uppercase font-semibold tracking-wider">{label}</p>
          </div>
        ))}
      </div>

      {/* Charts & Status Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Dynamic SVG Revenue Chart */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-[#1a1d2e] border border-white/10 shadow-lg relative flex flex-col justify-between overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Biểu Đồ Doanh Thu</h3>
              <p className="text-[10px] text-gray-500 mt-0.5">Thống kê doanh thu theo thời gian đã lọc</p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold">
              +{totalRevenue.toLocaleString('vi-VN')} đ
            </span>
          </div>

          <div className="relative w-full flex-grow flex items-center justify-center min-h-[220px]">
            {chartData.length === 0 ? (
              <div className="text-center text-gray-500 text-xs py-10">
                📭 Không có dữ liệu doanh thu trong khoảng thời gian này.
              </div>
            ) : (
              <div className="relative w-full">
                <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
                  <defs>
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Grid Lines */}
                  {gridLines.map((line, i) => (
                    <g key={i}>
                      <line
                        x1={paddingLeft}
                        y1={line.y}
                        x2={width - paddingRight}
                        y2={line.y}
                        stroke="rgba(255, 255, 255, 0.06)"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={paddingLeft - 10}
                        y={line.y + 3}
                        fill="rgba(156, 163, 175, 0.45)"
                        fontSize="9"
                        textAnchor="end"
                        fontWeight="semibold"
                      >
                        {line.value >= 1000000
                          ? `${(line.value / 1000000).toFixed(1)}M`
                          : line.value >= 1000
                          ? `${(line.value / 1000).toFixed(0)}k`
                          : line.value}
                      </text>
                    </g>
                  ))}

                  {/* Gradient Area under line */}
                  {areaPath && (
                    <path d={areaPath} fill="url(#chartGradient)" />
                  )}

                  {/* Line path */}
                  {linePath && (
                    <path
                      d={linePath}
                      fill="none"
                      stroke="#8b5cf6"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Points & Hover triggers */}
                  {points.map((p, i) => (
                    <g key={i}>
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={hoveredPoint?.label === p.label ? 5.5 : 3.5}
                        fill={hoveredPoint?.label === p.label ? '#c084fc' : '#1e1b4b'}
                        stroke="#8b5cf6"
                        strokeWidth={hoveredPoint?.label === p.label ? 2.5 : 1.5}
                        className="transition-all duration-150"
                      />
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={18}
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredPoint(p)}
                        onMouseLeave={() => setHoveredPoint(null)}
                      />
                    </g>
                  ))}

                  {/* X axis labels */}
                  {points.map((p, i) => (
                    i % labelInterval === 0 && (
                      <text
                        key={i}
                        x={p.x}
                        y={height - paddingBottom + 18}
                        fill="rgba(156, 163, 175, 0.45)"
                        fontSize="9"
                        textAnchor="middle"
                        fontWeight="semibold"
                      >
                        {p.label}
                      </text>
                    )
                  ))}
                </svg>

                {/* Hover HTML Tooltip */}
                {hoveredPoint && (
                  <div
                    className="absolute z-10 p-2.5 rounded-xl bg-[#1e2235]/95 border border-violet-500/30 text-[10px] text-white shadow-xl pointer-events-none transition-all duration-100 flex flex-col gap-0.5"
                    style={{
                      left: `${(hoveredPoint.x / width) * 100}%`,
                      transform: 'translateX(-50%)',
                      top: `${(hoveredPoint.y / height) * 100 - 32}%`,
                    }}
                  >
                    <span className="font-bold text-gray-400">{hoveredPoint.label}</span>
                    <span className="text-emerald-400 font-extrabold text-xs">
                      {hoveredPoint.value.toLocaleString('vi-VN')} đ
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Live Booking status distribution */}
        <div className="p-6 rounded-2xl bg-[#1a1d2e] border border-white/10 shadow-lg flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">Trạng Thái Vé Đặt</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Thành công (Confirmed)</span>
                  <span className="font-semibold text-emerald-400">{confirmedBookings.length}</span>
                </div>
                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                    style={{ width: filteredBookings.length ? `${(confirmedBookings.length / filteredBookings.length) * 100}%` : '0%' }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Đang giữ chỗ (Pending)</span>
                  <span className="font-semibold text-violet-400">{pendingBookings.length}</span>
                </div>
                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-violet-500 h-full rounded-full transition-all duration-300"
                    style={{ width: filteredBookings.length ? `${(pendingBookings.length / filteredBookings.length) * 100}%` : '0%' }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Đã huỷ (Cancelled)</span>
                  <span className="font-semibold text-red-400">{cancelledBookings.length}</span>
                </div>
                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-red-500 h-full rounded-full transition-all duration-300"
                    style={{ width: filteredBookings.length ? `${(cancelledBookings.length / filteredBookings.length) * 100}%` : '0%' }}
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-white/10 mt-6 pt-4 flex justify-between items-center text-xs text-gray-500">
            <span>Tổng giao dịch:</span>
            <span className="font-bold text-white">{filteredBookings.length}</span>
          </div>
        </div>
      </div>

      {/* Live Bookings Table */}
      <div className="p-6 rounded-2xl bg-[#1a1d2e] border border-white/10 shadow-lg">
        <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">Giao Dịch Đã Lọc ({filteredBookings.length})</h3>
        {paginatedBookings.length === 0 ? (
          <div className="text-center py-12 text-gray-500 text-sm">
            📭 Chưa có giao dịch nào phù hợp với bộ lọc.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-gray-500 font-semibold">
                    <th className="py-2">Khách Hàng</th>
                    <th className="py-2">Phim & Suất</th>
                    <th className="py-2">Giá Trị</th>
                    <th className="py-2">Trạng Thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-gray-300">
                  {paginatedBookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-2.5">
                        <p className="font-bold text-white">{booking.user?.email || 'Guest'}</p>
                        <p className="text-[10px] text-gray-500">{booking.id.slice(0, 8)}...</p>
                      </td>
                      <td className="py-2.5">
                        <p className="font-medium text-white">{booking.showtime?.movie?.title || 'Movie'}</p>
                        <p className="text-[10px] text-gray-500">
                          {booking.showtime?.room?.theater?.name || 'Cineplex'} - {booking.showtime?.room?.name} - {new Date(booking.showtime?.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </td>
                      <td className="py-2.5 font-bold text-emerald-400">
                        {booking.total_price.toLocaleString('vi-VN')} đ
                      </td>
                      <td className="py-2.5">
                        <span className={`px-2 py-0.5 rounded-full font-bold uppercase tracking-wider text-[9px] ${
                          booking.status === 'confirmed'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : booking.status === 'pending'
                            ? 'bg-violet-500/20 text-violet-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}>
                          {booking.status === 'confirmed' ? 'Thành công' : booking.status === 'pending' ? 'Chờ thanh toán' : 'Đã huỷ'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-white/5 mt-4 pt-4 text-xs text-gray-500">
                <span>
                  Hiển thị {startIndex + 1} - {Math.min(startIndex + itemsPerPage, totalItems)} trong tổng số {totalItems} giao dịch
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-white/5 text-white transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-bold text-white px-2">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-white/5 text-white transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
