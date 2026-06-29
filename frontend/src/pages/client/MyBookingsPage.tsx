import { useMyBookings, useCancelBooking, useConfirmBooking } from '../../features/booking/hooks/useBookingQueries';
import { Ticket, Calendar, MapPin, CheckCircle, Clock, XCircle, AlertCircle, Printer, Download } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { useAuthStore } from '../../store/useAuthStore';
import { Navigate } from 'react-router-dom';

export default function MyBookingsPage() {
  const { isAuthenticated } = useAuthStore();
  const { data: bookings = [], isLoading, isError, refetch } = useMyBookings();
  const cancelBookingMutation = useCancelBooking();
  const confirmBookingMutation = useConfirmBooking();

  // State to simulate pay/checkout modal
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleCancel = async (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn huỷ vé đặt này? Ghế ngồi sẽ được nhả về trạng thái trống.')) {
      try {
        await cancelBookingMutation.mutateAsync(id);
        toast.success('Huỷ vé thành công!');
        refetch();
      } catch (err: any) {
        toast.error(err?.response?.data?.message || 'Có lỗi xảy ra.');
      }
    }
  };

  const handleConfirmPay = async (id: string) => {
    try {
      await confirmBookingMutation.mutateAsync(id);
      toast.success('Thanh toán thành công! Vé của bạn đã được xác nhận.');
      setSelectedBooking(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Thanh toán thất bại.');
    }
  };

  const handlePrintTicket = (booking: any) => {
    const seatNumbers = booking.showtime_seats
      ?.map((s: any) => s.seat?.seat_number)
      .filter(Boolean)
      .sort()
      .join(', ') || 'N/A';
      
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('Vui lòng bật quyền mở cửa sổ bật lên (popup) để in vé.');
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>CineBook - Vé Xem Phim ${booking.id.slice(0, 8)}</title>
          <style>
            body {
              background-color: #0b0c10;
              color: #ffffff;
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              padding: 40px;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 80vh;
            }
            .ticket {
              border: 1px solid rgba(255, 255, 255, 0.1);
              background-color: #161824;
              border-radius: 24px;
              width: 650px;
              display: flex;
              box-shadow: 0 20px 40px rgba(0,0,0,0.6);
              overflow: hidden;
              position: relative;
            }
            /* Ticket Punches */
            .punch-top {
              position: absolute;
              top: -15px;
              left: 70%;
              width: 30px;
              height: 30px;
              background-color: #0b0c10;
              border-radius: 50%;
              transform: translateX(-50%);
            }
            .punch-bottom {
              position: absolute;
              bottom: -15px;
              left: 70%;
              width: 30px;
              height: 30px;
              background-color: #0b0c10;
              border-radius: 50%;
              transform: translateX(-50%);
            }
            .ticket-main {
              padding: 32px;
              flex: 7;
              border-right: 2px dashed rgba(255,255,255,0.1);
              box-sizing: border-box;
            }
            .ticket-stub {
              padding: 32px;
              flex: 3;
              background-color: rgba(255,255,255,0.01);
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              align-items: center;
              text-align: center;
              box-sizing: border-box;
            }
            h1 { font-size: 22px; margin: 6px 0 0 0; color: #ffffff; font-weight: 800; line-height: 1.2; }
            h2 { font-size: 10px; margin: 0; color: #8b5cf6; text-transform: uppercase; font-weight: 700; letter-spacing: 2px; }
            .info-grid {
              display: grid;
              grid-template-cols: 1fr 1fr;
              gap: 20px 15px;
              margin-top: 30px;
              font-size: 12px;
              color: #9ca3af;
            }
            .info-item {
              display: flex;
              flex-direction: column;
            }
            .info-item span {
              color: #6b7280;
              font-size: 10px;
              text-transform: uppercase;
              font-weight: 600;
              letter-spacing: 0.5px;
            }
            .info-item strong { color: #ffffff; font-size: 13px; margin-top: 4px; font-weight: 700; }
            .info-item strong.seats {
              color: #a78bfa;
              background-color: rgba(139, 92, 246, 0.1);
              padding: 3px 8px;
              border-radius: 6px;
              width: fit-content;
            }
            .barcode {
              height: 50px;
              width: 140px;
              background: repeating-linear-gradient(90deg, #ffffff, #ffffff 2px, transparent 2px, transparent 6px);
              margin-top: 15px;
              opacity: 0.8;
            }
            .code { font-family: monospace; font-size: 10px; color: #4b5563; margin-top: 6px; letter-spacing: 1.5px; }
            .badge {
              padding: 5px 12px;
              background-color: rgba(16,185,129,0.1);
              color: #34d399;
              border: 1px solid rgba(16,185,129,0.2);
              border-radius: 12px;
              font-size: 10px;
              font-weight: bold;
              text-transform: uppercase;
            }
            .price-tag {
              font-size: 14px;
              color: #34d399;
              font-weight: 800;
              margin-top: 15px;
            }
            @media print {
              body { background-color: #ffffff; color: #000000; padding: 0; }
              .ticket { background-color: #ffffff; color: #000000; border: 1.5px solid #000000; box-shadow: none; }
              .punch-top, .punch-bottom { display: none; }
              .ticket-main { border-right: 2px dashed #000000; }
              .ticket-stub { background-color: transparent; }
              h1, .info-item strong { color: #000000; }
              .info-item strong.seats { color: #000000; background-color: transparent; border: 1px solid #000000; padding: 2px 6px; }
              h2 { color: #000000; }
              .barcode { background: repeating-linear-gradient(90deg, #000000, #000000 2px, transparent 2px, transparent 6px); opacity: 1; }
              .badge { border: 1px solid #000000; color: #000000; background-color: transparent; }
              .price-tag { color: #000000; }
            }
          </style>
        </head>
        <body>
          <div class="ticket">
            <div class="punch-top"></div>
            <div class="ticket-main">
              <h2>CineBook Cinema Ticket</h2>
              <h1>${booking.showtime?.movie?.title}</h1>
              <div class="info-grid">
                <div class="info-item"><span>Thời gian</span><strong>${new Date(booking.showtime?.start_time).toLocaleString('vi-VN')}</strong></div>
                <div class="info-item"><span>Rạp chiếu</span><strong>${booking.showtime?.room?.theater?.name}</strong></div>
                <div class="info-item"><span>Phòng chiếu</span><strong>${booking.showtime?.room?.name}</strong></div>
                <div class="info-item"><span>Ghế ngồi</span><strong class="seats">${seatNumbers}</strong></div>
              </div>
            </div>
            <div class="ticket-stub">
              <div class="badge">ĐÃ XÁC NHẬN</div>
              <div class="price-tag">${booking.total_price.toLocaleString('vi-VN')} đ</div>
              <div style="display: flex; flex-direction: column; align-items: center; width: 100%;">
                <div class="barcode"></div>
                <div class="code">${booking.id.slice(0, 8).toUpperCase()}</div>
              </div>
            </div>
            <div class="punch-bottom"></div>
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleDownloadReceipt = (booking: any) => {
    const seatNumbers = booking.showtime_seats
      ?.map((s: any) => s.seat?.seat_number)
      .filter(Boolean)
      .sort()
      .join(', ') || 'N/A';

    const receiptContent = `
=============================================
             BIÊN LAI ĐẶT VÉ CINEBOOK         
=============================================
Mã đặt vé:   ${booking.id}
Tên phim:    ${booking.showtime?.movie?.title}
Rạp chiếu:   ${booking.showtime?.room?.theater?.name}
Phòng chiếu: ${booking.showtime?.room?.name}
Thời gian:   ${new Date(booking.showtime?.start_time).toLocaleString('vi-VN')}
Ghế ngồi:    ${seatNumbers}
---------------------------------------------
Tổng tiền:   ${booking.total_price.toLocaleString('vi-VN')} đ
Trạng thái:  ĐÃ THANH TOÁN THÀNH CÔNG
Ngày xuất:   ${new Date().toLocaleString('vi-VN')}
=============================================
Cảm ơn quý khách đã tin tưởng CineBook!
Chúc quý khách có trải nghiệm xem phim thú vị!
    `.trim();

    const element = document.createElement('a');
    const file = new Blob([receiptContent], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = `CineBook_Receipt_${booking.id.slice(0, 8)}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle className="w-3.5 h-3.5" />
            Thành công
          </span>
        );
      case 'pending':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-violet-500/10 text-violet-400 border border-violet-500/20">
            <Clock className="w-3.5 h-3.5 animate-pulse" />
            Chờ thanh toán
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/20">
            <XCircle className="w-3.5 h-3.5" />
            Đã huỷ
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <Ticket className="w-6 h-6 text-violet-400" />
          Vé Của Tôi
        </h2>
        <p className="text-sm text-gray-500 mt-1">Xem chi tiết vé đã đặt và tải xuống hoá đơn điện tử</p>
      </div>

      {isLoading && (
        <div className="text-center py-20 text-gray-400">⏳ Đang tải lịch sử đặt vé...</div>
      )}

      {isError && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          ⚠️ Không thể tải danh sách vé. Vui lòng kiểm tra lại kết nối.
        </div>
      )}

      {!isLoading && bookings.length === 0 && (
        <div className="text-center py-16 rounded-3xl bg-[#1a1d2e] border border-white/10 text-gray-500 space-y-4">
          <AlertCircle className="w-10 h-10 mx-auto text-violet-400/30" />
          <p className="text-sm">Bạn chưa đặt vé xem phim nào.</p>
        </div>
      )}

      {!isLoading && bookings.length > 0 && (
        <div className="space-y-6">
          {bookings.map((booking) => {
            const seatNumbers = booking.showtime_seats
              ?.map((s) => s.seat?.seat_number)
              .filter(Boolean)
              .sort()
              .join(', ') || 'N/A';

            return (
              <div
                key={booking.id}
                className={`relative flex flex-col md:flex-row bg-[#151824] border border-white/5 rounded-2xl shadow-xl overflow-hidden group transition-all duration-300 hover:border-violet-500/20 ${
                  booking.status === 'cancelled' ? 'opacity-50' : ''
                }`}
              >
                {/* Visual Ticket punch circles (only on md+) */}
                <div className="hidden md:block absolute top-[-12px] left-[70%] -translate-x-1/2 w-6 h-6 rounded-full bg-[#0b0c10] border border-transparent z-10" />
                <div className="hidden md:block absolute bottom-[-12px] left-[70%] -translate-x-1/2 w-6 h-6 rounded-full bg-[#0b0c10] border border-transparent z-10" />

                {/* Main Ticket Info Area (70% width) */}
                <div className="flex-1 p-6 flex gap-4 sm:gap-6 items-start md:w-[70%]">
                  {/* Poster Image */}
                  <img
                    src={booking.showtime?.movie?.posterUrl}
                    alt={booking.showtime?.movie?.title}
                    className="w-16 h-24 sm:w-20 sm:h-30 object-cover rounded-xl border border-white/10 shadow-md flex-shrink-0"
                  />

                  {/* Booking Details */}
                  <div className="space-y-3 min-w-0 flex-1">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-violet-400">
                        Vé Xem Phim
                      </span>
                      <h3 className="font-extrabold text-white text-base sm:text-lg leading-tight truncate mt-0.5">
                        {booking.showtime?.movie?.title}
                      </h3>
                    </div>

                    {/* Metadata specs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs text-gray-400">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Calendar className="w-3.5 h-3.5 text-violet-400/80 flex-shrink-0" />
                        <span className="truncate">{new Date(booking.showtime?.start_time).toLocaleString('vi-VN')}</span>
                      </div>
                      <div className="flex items-center gap-1.5 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-violet-400/80 flex-shrink-0" />
                        <span className="truncate">
                          {booking.showtime?.room?.theater?.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-bold text-violet-400 flex-shrink-0">Phòng:</span>
                        <span className="truncate">{booking.showtime?.room?.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-bold text-violet-400 flex-shrink-0">Ghế:</span>
                        <span className="px-2 py-0.5 rounded bg-violet-600/20 text-violet-300 font-extrabold truncate">
                          {seatNumbers}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 pt-1 text-xs text-gray-500">
                      <span>Mã vé: <strong className="font-mono text-gray-400 select-all">{booking.id.slice(0, 8)}...</strong></span>
                      <span>Ngày đặt: {new Date(booking.created_at).toLocaleDateString('vi-VN')}</span>
                    </div>
                  </div>
                </div>

                {/* Dotted seam separator */}
                <div className="hidden md:flex flex-col justify-between items-center py-2 h-full absolute left-[70%] top-0 bottom-0 pointer-events-none">
                  <div className="w-px h-full border-l border-dashed border-white/10" />
                </div>

                {/* Ticket Stub / Tear-off Area (30% width) */}
                <div className="p-6 bg-white/[0.02] border-t border-dashed border-white/10 md:border-t-0 md:w-[30%] flex flex-col justify-between gap-4 md:items-center text-center">
                  <div className="space-y-1.5 md:w-full md:flex md:flex-col md:items-center">
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold hidden md:block">
                      Mã Vạch Vé
                    </p>
                    {/* Simulated Barcode */}
                    {booking.status !== 'cancelled' ? (
                      <div
                        className="h-10 w-36 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.7),rgba(255,255,255,0.7)_2px,transparent_2px,transparent_6px)] rounded mt-1 opacity-70 group-hover:opacity-100 transition-opacity"
                        title={booking.id}
                      />
                    ) : (
                      <div className="h-10 w-36 bg-white/5 border border-white/10 flex items-center justify-center text-[10px] text-gray-600 font-mono rounded mt-1">
                        CANCELLED
                      </div>
                    )}
                    <span className="text-[9px] font-mono text-gray-500 tracking-widest uppercase block mt-1">
                      {booking.id.slice(0, 8)}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2.5 w-full md:items-center">
                    {/* Status Badge */}
                    <div className="w-fit md:mx-auto">
                      {getStatusBadge(booking.status)}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 w-full flex-wrap justify-center">
                      {booking.status === 'pending' && (
                        <>
                          <button
                            onClick={() => setSelectedBooking(booking)}
                            className="flex-1 min-w-[80px] py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition-all shadow-md shadow-emerald-500/10 active:scale-95 cursor-pointer"
                          >
                            Thanh toán
                          </button>
                          <button
                            onClick={() => handleCancel(booking.id)}
                            className="flex-1 min-w-[80px] py-1.5 rounded-lg bg-white/5 hover:bg-red-500/10 text-gray-400 hover:text-red-400 border border-white/10 hover:border-red-500/20 text-xs font-semibold transition-all cursor-pointer"
                          >
                            Huỷ vé
                          </button>
                        </>
                      )}

                      {booking.status === 'confirmed' && (
                        <div className="flex gap-1.5 w-full justify-center">
                          <button
                            onClick={() => handlePrintTicket(booking)}
                            className="flex-1 py-1.5 px-2.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-[11px] font-bold transition-all active:scale-95 flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            In vé
                          </button>
                          <button
                            onClick={() => handleDownloadReceipt(booking)}
                            className="flex-1 py-1.5 px-2.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 text-[11px] font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Tải biên lai
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pay modal popup simulation */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-[#1a1d2e] border border-white/10 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 p-6 space-y-6">
            <div>
              <h3 className="font-extrabold text-white text-base">Thanh Toán Hoá Đơn</h3>
              <p className="text-xs text-gray-500 mt-0.5">Xác nhận thanh toán cho giao dịch đặt vé của bạn</p>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2 text-xs text-gray-400">
              <div className="flex justify-between">
                <span>Phim:</span>
                <span className="text-white font-semibold">{selectedBooking.showtime?.movie?.title}</span>
              </div>
              <div className="flex justify-between">
                <span>Cụm rạp:</span>
                <span className="text-white font-semibold">{selectedBooking.showtime?.room?.theater?.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Thời gian:</span>
                <span className="text-white font-semibold">
                  {new Date(selectedBooking.showtime?.start_time).toLocaleString('vi-VN')}
                </span>
              </div>
              <div className="border-t border-white/5 pt-2 flex justify-between items-center text-sm font-bold mt-2">
                <span className="text-white">Cần thanh toán:</span>
                <span className="text-base text-emerald-400">
                  {selectedBooking.total_price.toLocaleString('vi-VN')} đ
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleConfirmPay(selectedBooking.id)}
                className="py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs transition-all flex items-center justify-center gap-1 active:scale-95 cursor-pointer"
              >
                Xác nhận thanh toán
              </button>
              <button
                onClick={() => setSelectedBooking(null)}
                className="py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white font-semibold text-xs transition-all cursor-pointer"
              >
                Quay lại
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
