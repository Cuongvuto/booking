import { useState } from 'react';
import { useTheaters } from '../../features/theaters/hooks/useTheaterQueries';
import { MapPin, Phone, Tv, ChevronDown, ChevronUp, Mail, CalendarDays } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function TheatersListPage() {
  const { data: theaters = [], isLoading, isError } = useTheaters();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 text-gray-400">
        <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mb-4" />
        <span>⏳ Đang tải danh sách rạp chiếu...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm max-w-md mx-auto text-center my-20">
        ⚠️ Không thể tải thông tin rạp chiếu. Kiểm tra kết nối backend.
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Header section */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-3">
          <MapPin className="w-6 h-6 text-violet-400" />
          Hệ Thống Rạp Chiếu CINEBOOK
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Khám phá danh sách phòng chiếu hiện đại và lịch chiếu đặc sắc tại từng cụm rạp
        </p>
      </div>

      {theaters.length === 0 ? (
        <div className="p-12 rounded-3xl bg-[#1a1d2e] border border-white/5 text-center text-gray-500 text-sm">
          📭 Hiện tại hệ thống chưa đăng ký cụm rạp nào.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {theaters.map((theater, idx) => {
            const isExpanded = expandedId === theater.id;
            const screensCount = theater.rooms?.length || 0;
            const emailSlug = theater.name
              .toLowerCase()
              .replace(/đ/g, 'd')
              .replace(/[^a-z0-9\s]/g, '')
              .replace(/\s+/g, '.');

            return (
              <div
                key={theater.id}
                className="bg-[#1a1d2e]/40 border border-white/5 hover:border-white/10 rounded-2xl shadow-xl transition-all overflow-hidden flex flex-col h-fit"
              >
                {/* Visual Card Cover */}
                <div className="h-32 bg-gradient-to-br from-violet-600/20 to-purple-800/40 relative flex items-end p-6 border-b border-white/5">
                  <div className="absolute top-4 right-4 bg-black/60 px-3 py-1 rounded-full text-[10px] font-bold text-violet-400 border border-white/5">
                    Cụm rạp #{idx + 1}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white leading-tight">{theater.name}</h3>
                    <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
                      <span className="truncate max-w-[280px] sm:max-w-[340px]">{theater.address}</span>
                    </p>
                  </div>
                </div>

                {/* Info and Expand button */}
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-xs text-gray-400">
                    <div className="flex items-center gap-2">
                      <Tv className="w-4 h-4 text-violet-500" />
                      <span>Số phòng chiếu: <strong className="text-white">{screensCount}</strong> phòng</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-violet-500" />
                      <span>Hotline: <strong className="text-white">{theater.hotline || '1900 6000'}</strong></span>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Link
                      to="/schedule"
                      className="flex-1 py-2 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs text-center transition-all flex items-center justify-center gap-1.5 shadow-md shadow-violet-600/10 active:scale-95"
                    >
                      <CalendarDays className="w-3.5 h-3.5" />
                      Xem lịch chiếu
                    </Link>
                    <button
                      onClick={() => toggleExpand(theater.id)}
                      className="flex-1 py-2 px-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white font-semibold text-xs transition-all flex items-center justify-center gap-1 active:scale-95"
                    >
                      {isExpanded ? (
                        <>
                          Thu gọn
                          <ChevronUp className="w-3.5 h-3.5" />
                        </>
                      ) : (
                        <>
                          Chi tiết rạp
                          <ChevronDown className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Screens and Contact info panel */}
                {isExpanded && (
                  <div className="px-5 pb-5 border-t border-white/5 bg-black/10 pt-4 space-y-4 animate-fadeIn">
                    {/* Screens list */}
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Danh sách phòng chiếu</h4>
                      {screensCount === 0 ? (
                        <p className="text-gray-500 text-xs italic">Chưa đăng ký phòng chiếu.</p>
                      ) : (
                        <div className="grid grid-cols-1 gap-2">
                          {theater.rooms?.map((room) => (
                            <div
                              key={room.id}
                              className="flex items-center justify-between p-2.5 bg-white/5 border border-white/5 rounded-xl text-xs"
                            >
                              <div>
                                <span className="text-white font-bold">{room.name}</span>
                                <span className="ml-2 px-1.5 py-0.5 rounded text-[8px] bg-violet-600/20 text-violet-400 border border-violet-500/10">
                                  {room.roomType || 'Standard 2D'}
                                </span>
                              </div>
                              <span className="text-gray-500">Sức chứa: <strong className="text-gray-300">{room.totalSeats}</strong> ghế</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Extended Contact */}
                    <div className="space-y-2 border-t border-white/5 pt-3 text-xs">
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Thông tin liên hệ rạp</h4>
                      <div className="flex items-center gap-2 text-gray-400">
                        <Mail className="w-3.5 h-3.5 text-gray-500" />
                        <span>Email: <strong className="text-gray-300">{emailSlug}@cinebook.com</strong></span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-400">
                        <MapPin className="w-3.5 h-3.5 text-gray-500" />
                        <span>Quản lý rạp: CineBook Group VN</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
