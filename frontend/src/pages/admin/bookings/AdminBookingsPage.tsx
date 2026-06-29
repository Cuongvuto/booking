import { useAllBookings, useCancelBooking, useConfirmBooking } from '../../../features/booking/hooks/useBookingQueries';
import { Ticket, Search, CheckCircle, XCircle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'react-toastify';

export default function AdminBookingsPage() {
  const { data: bookings = [], isLoading, isError } = useAllBookings();
  const cancelBookingMutation = useCancelBooking();
  const confirmBookingMutation = useConfirmBooking();

  const [searchTerm, setSearchTerm] = useState('');

  const handleCancel = async (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn huỷ vé đặt này? Số ghế sẽ được giải phóng lập tức.')) {
      try {
        await cancelBookingMutation.mutateAsync(id);
        toast.success('Đã huỷ vé thành công!');
      } catch (err: any) {
        toast.error(err?.response?.data?.message || 'Có lỗi xảy ra.');
      }
    }
  };

  const handleConfirm = async (id: string) => {
    if (window.confirm('Xác nhận thanh toán và đặt vé này?')) {
      try {
        await confirmBookingMutation.mutateAsync(id);
        toast.success('Xác nhận vé thành công!');
      } catch (err: any) {
        toast.error(err?.response?.data?.message || 'Có lỗi xảy ra.');
      }
    }
  };

  // Filter based on search term
  const filteredBookings = bookings.filter((b) => {
    const emailMatch = b.user?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const movieMatch = b.showtime?.movie?.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const idMatch = b.id.toLowerCase().includes(searchTerm.toLowerCase());
    return emailMatch || movieMatch || idMatch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Ticket className="w-6 h-6 text-violet-400" />
            Quản Lý Đặt Vé
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Xem và xử lý tất cả các đơn đặt vé của khách hàng
          </p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex items-center gap-3 bg-[#1a1d2e] border border-white/10 px-4 py-2.5 rounded-xl max-w-md">
        <Search className="w-5 h-5 text-gray-500" />
        <input
          type="text"
          placeholder="Tìm theo email, tên phim, ID vé..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-transparent border-none outline-none text-white text-sm w-full placeholder:text-gray-600"
        />
      </div>

      {isLoading && (
        <div className="text-center py-10 text-gray-400">
          ⏳ Đang tải danh sách vé...
        </div>
      )}

      {isError && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          ⚠️ Lỗi tải dữ liệu. Hãy chắc chắn rằng bạn có quyền truy cập Admin và API đang chạy.
        </div>
      )}

      {!isLoading && filteredBookings.length === 0 && (
        <div className="text-center py-12 rounded-2xl bg-[#1a1d2e] border border-white/10 text-gray-400">
          📭 Không tìm thấy đơn đặt vé nào.
        </div>
      )}

      {filteredBookings.length > 0 && (
        <div className="rounded-2xl bg-[#1a1d2e] border border-white/10 overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  <th className="px-6 py-4">Mã Vé</th>
                  <th className="px-6 py-4">Khách Hàng</th>
                  <th className="px-6 py-4">Suất Chiếu</th>
                  <th className="px-6 py-4">Tổng Tiền</th>
                  <th className="px-6 py-4">Ngày Đặt</th>
                  <th className="px-6 py-4">Trạng Thái</th>
                  <th className="px-6 py-4 text-right">Xử Lý</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-gray-400">
                      {booking.id}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-white">{booking.user?.fullName || 'N/A'}</p>
                      <p className="text-xs text-gray-500">{booking.user?.email || 'N/A'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-white">{booking.showtime?.movie?.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {booking.showtime?.room?.theater?.name} — {booking.showtime?.room?.name}
                      </p>
                      <p className="text-xs text-violet-400 mt-1 font-semibold">
                        {new Date(booking.showtime?.start_time).toLocaleString('vi-VN')}
                      </p>
                    </td>
                    <td className="px-6 py-4 font-bold text-emerald-400">
                      {booking.total_price.toLocaleString('vi-VN')} đ
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-400">
                      {new Date(booking.created_at).toLocaleString('vi-VN')}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        booking.status === 'confirmed'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : booking.status === 'pending'
                          ? 'bg-violet-500/10 text-violet-400 border border-violet-500/20'
                          : 'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}>
                        {booking.status === 'confirmed' ? 'Thành công' : booking.status === 'pending' ? 'Chờ thanh toán' : 'Đã huỷ'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        {booking.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleConfirm(booking.id)}
                              className="p-1.5 rounded hover:bg-emerald-500/15 text-emerald-400 transition-colors"
                              title="Xác nhận vé đã thanh toán"
                            >
                              <CheckCircle className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleCancel(booking.id)}
                              className="p-1.5 rounded hover:bg-red-500/15 text-red-400 transition-colors"
                              title="Huỷ vé"
                            >
                              <XCircle className="w-5 h-5" />
                            </button>
                          </>
                        )}
                        {booking.status === 'confirmed' && (
                          <button
                            onClick={() => handleCancel(booking.id)}
                            className="text-xs px-2.5 py-1 rounded border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-colors"
                            title="Huỷ vé đã thanh toán"
                          >
                            Huỷ vé
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
