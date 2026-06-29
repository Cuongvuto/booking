import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useShowtime } from '../../features/showtimes/hooks/useShowtimeQueries';
import { useCreateBooking, useConfirmBooking, useCancelBooking } from '../../features/booking/hooks/useBookingQueries';
import { useAuthStore } from '../../store/useAuthStore';
import { Ticket, Calendar, Monitor, Timer, ChevronRight, Check, Plus, Minus, Utensils, Percent, ChevronLeft } from 'lucide-react';
import { toast } from 'react-toastify';
import { io } from 'socket.io-client';
import type { ShowtimeSeat } from '../../types/showtime';
import { validateCoupon, getFoodBeverages, calculateBookingPrice } from '../../api/bookingApi';

export default function BookingPage() {
  const { showtimeId = '' } = useParams<{ showtimeId: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();

  const { data: showtime, isLoading, isError, refetch } = useShowtime(showtimeId);
  const createBookingMutation = useCreateBooking();
  const confirmBookingMutation = useConfirmBooking();
  const cancelBookingMutation = useCancelBooking();

  // State for selected seat IDs (ShowtimeSeat IDs)
  const [selectedSeats, setSelectedSeats] = useState<ShowtimeSeat[]>([]);

  // Checkout booking details
  const [activeBookingId, setActiveBookingId] = useState<string | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds

  // Calculated pricing from backend
  const [pricingDetails, setPricingDetails] = useState<{
    basePriceTotal: number;
    reservationFeeTotal: number;
    seatsTotal: number;
    foodBeveragesTotal: number;
    subtotal: number;
    discount: number;
    total: number;
    seats: { id: string; price: number }[];
  } | null>(null);
  const [isCalculatingPrice, setIsCalculatingPrice] = useState(false);

  // Food & Beverage selection state
  const [selectedCombos, setSelectedCombos] = useState<{ [comboId: string]: number }>({});
  const [foodBeverages, setFoodBeverages] = useState<any[]>([]);
  const sliderRef = useRef<HTMLDivElement>(null);

  const scrollSlider = (direction: 'left' | 'right') => {
    if (sliderRef.current) {
      const scrollAmount = direction === 'left' ? -300 : 300;
      sliderRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    getFoodBeverages()
      .then((data) => setFoodBeverages(data))
      .catch((err) => console.error('Failed to load F&B items:', err));
  }, []);

  const handleComboQtyChange = (comboId: string, delta: number) => {
    setSelectedCombos((prev) => {
      const current = prev[comboId] || 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [comboId]: next };
    });
  };

  // Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; type: string; value: number } | null>(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setIsValidatingCoupon(true);
    setCouponError(null);
    try {
      const coupon = await validateCoupon(couponInput);
      setAppliedCoupon(coupon);
      toast.success(`Áp dụng mã giảm giá ${coupon.code} thành công!`);
    } catch (err: any) {
      setAppliedCoupon(null);
      setCouponError(err?.response?.data?.message || 'Mã giảm giá không hợp lệ hoặc đã hết hạn.');
      toast.error(err?.response?.data?.message || 'Mã giảm giá không hợp lệ.');
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError(null);
  };

  // Helper to format payload items for F&B selection
  const getSelectedItemsPayload = () => {
    return foodBeverages
      .filter((c) => selectedCombos[c.id] > 0)
      .map((c) => ({
        name: c.name,
        price: c.price,
        quantity: selectedCombos[c.id],
      }));
  };

  // Query price calculation dynamically from the backend (Single Source of Truth)
  useEffect(() => {
    if (!showtime?.id || selectedSeats.length === 0) {
      setPricingDetails(null);
      return;
    }

    const timer = setTimeout(async () => {
      setIsCalculatingPrice(true);
      try {
        const details = await calculateBookingPrice({
          showtimeId: showtime.id,
          showtimeSeatIds: selectedSeats.map((s) => s.id),
          items: getSelectedItemsPayload(),
          couponCode: appliedCoupon ? appliedCoupon.code : undefined,
        });
        setPricingDetails(details);
      } catch (err: any) {
        console.error('Failed to calculate booking price:', err);
      } finally {
        setIsCalculatingPrice(false);
      }
    }, 150); // Debounce queries by 150ms

    return () => clearTimeout(timer);
  }, [selectedSeats, selectedCombos, appliedCoupon, showtime?.id, foodBeverages]);

  // Keep refs of active states to avoid socket reconnection churn
  const statesRef = useRef({
    isCheckoutOpen,
    selectedSeats,
    isCreatePending: createBookingMutation.isPending,
    isCancelPending: cancelBookingMutation.isPending,
  });

  useEffect(() => {
    statesRef.current = {
      isCheckoutOpen,
      selectedSeats,
      isCreatePending: createBookingMutation.isPending,
      isCancelPending: cancelBookingMutation.isPending,
    };
  }, [isCheckoutOpen, selectedSeats, createBookingMutation.isPending, cancelBookingMutation.isPending]);

  // WebSocket connection for real-time seat synchronization
  useEffect(() => {
    if (!showtimeId) return;

    const token = localStorage.getItem('access_token');
    const socket = io('http://localhost:3000', {
      auth: token ? { token } : undefined,
    });

    socket.on('connect', () => {
      console.log('Connected to booking gateway. Joining showtime:', showtimeId);
      socket.emit('join_showtime', { showtimeId });
    });

    socket.on('seat_update', (data: { event: string; seatIds: string[] }) => {
      console.log('Received seat update:', data);
      refetch();

      const {
        isCheckoutOpen: latestIsCheckoutOpen,
        selectedSeats: latestSelectedSeats,
        isCreatePending,
        isCancelPending,
      } = statesRef.current;

      if (data.event === 'seats_held' || data.event === 'seats_booked') {
        setSelectedSeats((prev) => {
          const isOurBooking = latestIsCheckoutOpen || isCreatePending;
          if (isOurBooking) return prev;

          const remaining = prev.filter((s) => !data.seatIds.includes(s.id));
          if (remaining.length !== prev.length) {
            toast.info('Một số ghế bạn đang chọn đã được người dùng khác giữ hoặc mua.');
          }
          return remaining;
        });
      }

      if (data.event === 'seats_released') {
        if (latestIsCheckoutOpen && !isCancelPending) {
          const ourSeatsReleased = latestSelectedSeats.some((s) => data.seatIds.includes(s.id));
          if (ourSeatsReleased) {
            toast.error('Giao dịch đã hết thời gian giữ ghế trên hệ thống.');
            setIsCheckoutOpen(false);
            setActiveBookingId(null);
            setSelectedSeats([]);
            setSelectedCombos({});
            setAppliedCoupon(null);
            setCouponInput('');
          }
        }
      }
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from booking gateway.');
    });

    return () => {
      console.log('Leaving showtime and disconnecting:', showtimeId);
      socket.emit('leave_showtime', { showtimeId });
      socket.disconnect();
    };
  }, [showtimeId, refetch]);

  // Redirect if not logged in
  useEffect(() => {
    if (!isAuthenticated) {
      toast.warn('Vui lòng đăng nhập trước khi thực hiện đặt vé.');
      navigate('/login', { state: { from: `/booking/${showtimeId}` } });
    }
  }, [isAuthenticated, navigate, showtimeId]);

  // Countdown timer logic when checkout is open
  useEffect(() => {
    if (!isCheckoutOpen || !activeBookingId) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isCheckoutOpen, activeBookingId]);

  const handleTimeout = () => {
    toast.error('Giao dịch đã hết thời gian giữ ghế. Ghế của bạn đã được giải phóng.');
    setIsCheckoutOpen(false);
    setActiveBookingId(null);
    setSelectedSeats([]);
    setSelectedCombos({});
    setAppliedCoupon(null);
    setCouponInput('');
    refetch();
  };

  if (isLoading) {
    return <div className="text-center py-20 text-gray-400">⏳ Đang tải sơ đồ ghế...</div>;
  }

  if (isError || !showtime) {
    return (
      <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm max-w-md mx-auto text-center">
        ⚠️ Không thể tải sơ đồ ghế của suất chiếu này.
      </div>
    );
  }

  // Group seats by row
  const seatsByRow: { [row: string]: ShowtimeSeat[] } = {};
  showtime.showtime_seats?.forEach((s) => {
    const seatNum = s.seat?.seat_number || '';
    const match = seatNum.match(/^([A-Za-z]+)(\d+)$/);
    const rowLetter = match ? match[1] : 'Other';
    if (!seatsByRow[rowLetter]) {
      seatsByRow[rowLetter] = [];
    }
    seatsByRow[rowLetter].push(s);
  });

  // Sort rows and columns
  const sortedRows = Object.keys(seatsByRow).sort();
  sortedRows.forEach((row) => {
    seatsByRow[row].sort((a, b) => {
      const numA = parseInt(a.seat?.seat_number.replace(/^\D+/g, '') || '0');
      const numB = parseInt(b.seat?.seat_number.replace(/^\D+/g, '') || '0');
      return numA - numB;
    });
  });

  const handleSeatClick = (seat: ShowtimeSeat) => {
    if (seat.status !== 'available') return;

    setSelectedSeats((prev) => {
      const exists = prev.find((s) => s.id === seat.id);
      if (exists) {
        return prev.filter((s) => s.id !== seat.id);
      }
      return [...prev, seat];
    });
  };

  const handleReserve = async () => {
    if (selectedSeats.length === 0) {
      toast.warn('Vui lòng chọn ít nhất một ghế ngồi.');
      return;
    }

    // Enforce movie rating age restrictions
    if (showtime.movie?.ratingRestriction) {
      const reqAge = parseInt(showtime.movie.ratingRestriction.match(/\d+/)?.[0] || (showtime.movie.ratingRestriction === 'C' ? '18' : '0'), 10);
      if (reqAge > 0) {
        if (!user || !user.birthDate) {
          toast.warn('Tài khoản chưa cập nhật ngày sinh. Vui lòng cập nhật thông tin cá nhân của bạn!');
          navigate('/profile');
          return;
        }

        const birth = new Date(user.birthDate);
        const today = new Date();
        let age = today.getFullYear() - birth.getFullYear();
        const m = today.getMonth() - birth.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
          age--;
        }

        if (age < reqAge) {
          toast.error(`Phim này yêu cầu độ tuổi từ ${reqAge} trở lên. Bạn hiện ${age} tuổi, không đủ điều kiện xem.`);
          return;
        }
      }
    }

    try {
      const booking = await createBookingMutation.mutateAsync({
        showtimeId: showtime.id,
        showtimeSeatIds: selectedSeats.map((s) => s.id),
        items: getSelectedItemsPayload(),
        couponCode: appliedCoupon ? appliedCoupon.code : undefined,
      });

      setActiveBookingId(booking.id);
      setTimeLeft(600); // 10 minutes reset
      setIsCheckoutOpen(true);
      toast.success('Đã giữ ghế thành công! Vui lòng hoàn tất thanh toán trong 10 phút.');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Có lỗi xảy ra (ghế đã bị người khác chọn...).');
      refetch();
      setSelectedSeats([]);
    }
  };

  const handleConfirmPayment = async () => {
    if (!activeBookingId) return;

    try {
      await confirmBookingMutation.mutateAsync(activeBookingId);
      toast.success('Đặt vé thành công! Cảm ơn bạn đã lựa chọn CineBook.');
      setIsCheckoutOpen(false);
      navigate('/my-bookings');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Không thể xác nhận thanh toán.');
    }
  };

  const handleCancelPayment = async () => {
    if (!activeBookingId) return;

    try {
      await cancelBookingMutation.mutateAsync(activeBookingId);
      toast.info('Giao dịch đã được huỷ. Ghế đã được giải phóng.');
      setIsCheckoutOpen(false);
      setActiveBookingId(null);
      setSelectedSeats([]);
      setSelectedCombos({});
      setAppliedCoupon(null);
      setCouponInput('');
      refetch();
    } catch (err: any) {
      toast.error('Có lỗi xảy ra khi huỷ giữ ghế.');
    }
  };

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Left Column: Showtime info & Interactive Seat Map */}
      <div className="lg:col-span-3 space-y-8">
        {/* Info summary */}
        <div className="p-6 rounded-2xl bg-[#1a1d2e] border border-white/10 flex flex-wrap gap-6 items-center justify-between">
          <div className="flex items-center gap-4">
            <img
              src={showtime.movie?.posterUrl}
              alt={showtime.movie?.title}
              className="w-12 h-16 object-cover rounded-lg border border-white/10"
            />
            <div>
              <h3 className="font-extrabold text-white text-base leading-tight">{showtime.movie?.title}</h3>
              <p className="text-xs text-gray-500 mt-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-violet-400" />
                {new Date(showtime.start_time).toLocaleString('vi-VN')}
              </p>
            </div>
          </div>
          <div className="h-10 w-px bg-white/10 hidden md:block" />
          <div>
            <p className="text-xs text-gray-500">Cụm Rạp & Phòng Chiếu</p>
            <p className="font-semibold text-white text-sm mt-1">{showtime.room?.theater?.name}</p>
            <p className="text-xs text-violet-400 mt-0.5">{showtime.room?.name} ({showtime.room?.roomType})</p>
          </div>
        </div>

        {/* Seat Layout */}
        <div className="p-8 rounded-3xl bg-[#1a1d2e]/40 border border-white/5 shadow-xl flex flex-col items-center select-none overflow-x-auto">
          {/* Cinema Screen curve design */}
          <div className="w-full max-w-lg mb-16 text-center space-y-2">
            <div className="relative w-full h-3 rounded-full bg-violet-600/30 border border-violet-500/20 blur-[1px] shadow-[0_0_15px_rgba(139,92,246,0.3)]" />
            <span className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold flex items-center justify-center gap-1">
              <Monitor className="w-3.5 h-3.5" />
              Màn hình chiếu
            </span>
          </div>

          {/* Seats grid */}
          <div className="space-y-3 min-w-[500px]">
            {sortedRows.map((row) => (
              <div key={row} className="flex items-center gap-4">
                {/* Row label left */}
                <span className="w-5 text-xs text-gray-500 font-bold text-center">{row}</span>

                {/* Seats row */}
                <div className="flex items-center gap-2.5">
                  {seatsByRow[row].map((seat) => {
                    const isSelected = selectedSeats.some((s) => s.id === seat.id);
                    const isHolding = seat.status === 'holding';
                    const isBooked = seat.status === 'booked';
                    const isVip = seat.seat?.type === 'vip';

                    let seatBg = 'bg-white/5 text-gray-400 hover:bg-white/15 border-white/5';
                    if (isVip) seatBg = 'bg-amber-500/10 text-amber-400 hover:bg-amber-500/25 border-amber-500/20';
                    if (isSelected) seatBg = 'bg-violet-600 text-white border-violet-500 shadow-md shadow-violet-500/20';
                    if (isHolding) seatBg = 'bg-violet-500/30 text-violet-400 border-violet-500/30 cursor-not-allowed';
                    if (isBooked) seatBg = 'bg-red-500/10 text-red-500/40 border-red-500/10 cursor-not-allowed';

                    return (
                      <button
                        key={seat.id}
                        onClick={() => handleSeatClick(seat)}
                        disabled={isHolding || isBooked}
                        className={`w-9 h-9 rounded-xl border text-xs font-bold transition-all duration-150 flex items-center justify-center ${seatBg}`}
                        title={`Ghế ${seat.seat?.seat_number} (${isVip ? 'VIP' : 'Thường'})`}
                      >
                        {seat.seat?.seat_number.replace(/^\D+/g, '')}
                      </button>
                    );
                  })}
                </div>

                {/* Row label right */}
                <span className="w-5 text-xs text-gray-500 font-bold text-center">{row}</span>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-6 justify-center mt-12 border-t border-white/5 pt-6 w-full text-xs text-gray-400">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-white/5 border border-white/10" />
              <span>Ghế Thường</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-amber-500/10 border border-amber-500/20" />
              <span>Ghế VIP</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-violet-600 border border-violet-500" />
              <span>Đang chọn</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-violet-500/30 border border-violet-500/30" />
              <span>Đang giữ chỗ</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-red-500/10 border border-red-500/20" />
              <span>Đã bán</span>
            </div>
          </div>
        </div>

        {/* Food & Beverage Selection */}
        <div className="p-8 rounded-3xl bg-[#1a1d2e]/40 border border-white/5 shadow-xl space-y-6 mt-8">
          <div className="flex items-center gap-2.5 border-b border-white/5 pb-4">
            <Utensils className="w-5 h-5 text-violet-400" />
            <h3 className="font-extrabold text-white text-base">Bắp Nước & Đồ Ăn Kèm</h3>
          </div>
          <div className="relative group">
            <style>{`
              .scrollbar-none::-webkit-scrollbar {
                display: none;
              }
            `}</style>
            {/* Left Scroll Arrow */}
            {foodBeverages.length > 6 && (
              <button
                onClick={() => scrollSlider('left')}
                className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/60 hover:bg-violet-600 border border-white/10 text-white flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 shadow-lg"
                title="Trước"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {/* Scrollable Container */}
            <div
              ref={sliderRef}
              className="flex gap-6 overflow-x-auto scroll-smooth pb-4 snap-x snap-mandatory scrollbar-none"
              style={{ scrollbarWidth: 'none' }}
            >
              {foodBeverages.map((combo) => {
                const qty = selectedCombos[combo.id] || 0;
                return (
                  <div
                    key={combo.id}
                    className="p-5 rounded-2xl bg-[#1a1d2e] border border-white/10 flex flex-col justify-between hover:border-violet-500/30 transition-all duration-200 overflow-hidden min-w-[260px] max-w-[260px] snap-start min-h-[380px]"
                  >
                    {combo.imageUrl && (
                      <img
                        src={combo.imageUrl}
                        alt={combo.name}
                        className="w-full h-40 object-cover rounded-xl mb-4 border border-white/5"
                      />
                    )}
                    <div className="space-y-2">
                      <h4 className="font-extrabold text-white text-sm">{combo.name}</h4>
                      <p className="text-xs text-gray-500 leading-relaxed">{combo.description}</p>
                    </div>
                    <div className="mt-6 flex items-center justify-between">
                      <span className="font-bold text-violet-400 text-sm">{combo.price.toLocaleString('vi-VN')} đ</span>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleComboQtyChange(combo.id, -1)}
                          className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 text-gray-400 hover:text-white flex items-center justify-center transition-colors duration-150"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-5 text-center font-bold text-white text-sm">{qty}</span>
                        <button
                          onClick={() => handleComboQtyChange(combo.id, 1)}
                          className="w-7 h-7 rounded-lg bg-violet-600 hover:bg-violet-700 text-white flex items-center justify-center transition-colors duration-150"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Scroll Arrow */}
            {foodBeverages.length > 6 && (
              <button
                onClick={() => scrollSlider('right')}
                className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/60 hover:bg-violet-600 border border-white/10 text-white flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 shadow-lg"
                title="Sau"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Right Column: Checkout invoice box */}
      <div className="lg:col-span-1">
        <div className="rounded-3xl bg-[#1a1d2e] border border-white/10 p-6 space-y-6 shadow-xl sticky top-24">
          <h3 className="font-extrabold text-white text-base flex items-center gap-2 border-b border-white/5 pb-4">
            <Ticket className="w-5 h-5 text-violet-400" />
            Hoá Đơn Đặt Vé
          </h3>

          <div className="space-y-4 text-xs text-gray-400">
            <div className="flex flex-col gap-2 border-b border-white/5 pb-4">
              <span className="text-[10px] text-gray-500 font-bold uppercase">Chi tiết ghế chọn ({selectedSeats.length}):</span>
              {selectedSeats.length === 0 ? (
                <span className="text-gray-600 font-semibold">—</span>
              ) : (
                <div className="space-y-1.5 max-h-[150px] overflow-y-auto pr-1">
                  {selectedSeats.map((s) => {
                    const seatPriceObj = pricingDetails?.seats?.find((ps) => ps.id === s.id);
                    const price = seatPriceObj ? seatPriceObj.price : 0;
                    return (
                      <div key={s.id} className="flex justify-between items-center text-xs">
                        <span className="px-2 py-0.5 rounded bg-violet-600/20 text-violet-300 font-bold">
                          Ghế {s.seat?.seat_number} ({s.seat?.type === 'vip' ? 'VIP' : 'Thường'})
                        </span>
                        <span className="font-bold text-white">
                          {isCalculatingPrice ? '...' : `${price.toLocaleString('vi-VN')} đ`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Selected F&B items details list */}
            {pricingDetails && pricingDetails.foodBeveragesTotal > 0 && (
              <div className="flex flex-col gap-2 border-b border-white/5 pb-4">
                <span className="text-[10px] text-gray-500 font-bold uppercase">Bắp nước đã chọn:</span>
                <div className="space-y-1.5 max-h-[100px] overflow-y-auto pr-1">
                  {foodBeverages.filter((c) => selectedCombos[c.id] > 0).map((c) => (
                    <div key={c.id} className="flex justify-between items-center text-xs">
                      <span className="text-white">
                        {c.name} <span className="text-gray-500 font-medium">x{selectedCombos[c.id]}</span>
                      </span>
                      <span className="font-bold text-white">{(c.price * selectedCombos[c.id]).toLocaleString('vi-VN')} đ</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Coupon Code section */}
          <div className="space-y-3 pt-4 border-t border-white/5">
            <span className="text-[10px] text-gray-500 font-bold uppercase block">Mã Giảm Giá (Promo Code):</span>
            {appliedCoupon ? (
              <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <div className="flex items-center gap-2">
                  <Percent className="w-4 h-4 text-emerald-400" />
                  <div>
                    <p className="text-xs font-bold text-white">{appliedCoupon.code}</p>
                    <p className="text-[10px] text-emerald-400">
                      Đã giảm {appliedCoupon.type === 'percentage' ? `-${appliedCoupon.value}%` : `-${appliedCoupon.value.toLocaleString('vi-VN')}đ`}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleRemoveCoupon}
                  className="text-xs font-semibold text-red-400 hover:text-red-300 transition-colors px-2 py-1"
                >
                  Gỡ bỏ
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Nhập mã (VD: KM50K)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="flex-1 min-w-0 bg-[#16192b] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-violet-500"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    disabled={isValidatingCoupon || !couponInput.trim()}
                    className="px-4 py-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all"
                  >
                    Áp dụng
                  </button>
                </div>
                {couponError && (
                  <p className="text-[10px] text-red-400 font-medium leading-tight px-1">{couponError}</p>
                )}
              </div>
            )}
          </div>

          {/* Pricing calculations */}
          <div className="space-y-3 text-xs text-gray-400 border-t border-white/5 pt-4">
            <div className="flex justify-between items-center">
              <span>Tiền vé ghế:</span>
              <span className="font-bold text-white">
                {isCalculatingPrice ? '...' : `${(pricingDetails?.seatsTotal || 0).toLocaleString('vi-VN')} đ`}
              </span>
            </div>
            <div className="pl-4 space-y-1.5 border-l border-white/5 text-[10px] text-gray-500">
              <div className="flex justify-between">
                <span>• Giá vé xem phim:</span>
                <span>{isCalculatingPrice ? '...' : `${(pricingDetails?.basePriceTotal || 0).toLocaleString('vi-VN')} đ`}</span>
              </div>
              <div className="flex justify-between">
                <span>• Phí đặt giữ ghế:</span>
                <span>{isCalculatingPrice ? '...' : `${(pricingDetails?.reservationFeeTotal || 0).toLocaleString('vi-VN')} đ`}</span>
              </div>
            </div>

            {pricingDetails && pricingDetails.foodBeveragesTotal > 0 && (
              <div className="flex justify-between items-center">
                <span>Tiền bắp nước:</span>
                <span className="font-bold text-white">
                  {isCalculatingPrice ? '...' : `${pricingDetails.foodBeveragesTotal.toLocaleString('vi-VN')} đ`}
                </span>
              </div>
            )}

            {pricingDetails && pricingDetails.discount > 0 && appliedCoupon && (
              <div className="flex justify-between items-center text-emerald-400">
                <span>Giảm giá ({appliedCoupon.code}):</span>
                <span className="font-bold">
                  -{isCalculatingPrice ? '...' : `${pricingDetails.discount.toLocaleString('vi-VN')} đ`}
                </span>
              </div>
            )}

            <div className="border-t border-white/5 pt-3 flex justify-between items-end">
              <span className="text-sm font-semibold text-white">Tổng cộng:</span>
              <span className="text-xl font-black text-emerald-400">
                {isCalculatingPrice ? '...' : `${(pricingDetails?.total || 0).toLocaleString('vi-VN')} đ`}
              </span>
            </div>
          </div>

          <button
            onClick={handleReserve}
            disabled={selectedSeats.length === 0 || createBookingMutation.isPending || isCalculatingPrice}
            className="w-full py-3.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-sm transition-all duration-150 flex items-center justify-center gap-2 shadow-lg shadow-violet-600/10 hover:shadow-violet-600/25 active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
          >
            {createBookingMutation.isPending ? 'Đang thực hiện...' : 'Đặt Vé Giữ Chỗ'}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Payment simulated modal */}
      {isCheckoutOpen && activeBookingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-[#1a1d2e] border border-white/10 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-white text-base">Thanh Toán Hoá Đơn</h3>
                <p className="text-xs text-gray-500 mt-0.5">Vui lòng thanh toán để xác nhận vé</p>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold animate-pulse">
                <Timer className="w-3.5 h-3.5" />
                {formatTime(timeLeft)}
              </div>
            </div>

            {/* Content info */}
            <div className="p-6 space-y-6">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-3 text-xs text-gray-400">
                <div className="flex justify-between">
                  <span>Mã giao dịch:</span>
                  <span className="font-mono text-white font-semibold">{activeBookingId.slice(0, 8)}...</span>
                </div>
                <div className="flex justify-between">
                  <span>Phim:</span>
                  <span className="text-white font-semibold">{showtime.movie?.title}</span>
                </div>
                <div className="flex justify-between">
                  <span>Suất chiếu:</span>
                  <span className="text-white font-semibold">{new Date(showtime.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({showtime.room?.name})</span>
                </div>
                <div className="flex justify-between">
                  <span>Ghế chọn:</span>
                  <span className="text-white font-bold text-right flex flex-wrap gap-1 justify-end max-w-[180px]">
                    {selectedSeats.map((s) => s.seat?.seat_number).join(', ')}
                  </span>
                </div>
                <div className="pl-4 space-y-1.5 border-l border-white/5 text-[10px] text-gray-500">
                  <div className="flex justify-between">
                    <span>Giá vé xem phim:</span>
                    <span>{((pricingDetails?.basePriceTotal || 0)).toLocaleString('vi-VN')} đ</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Phí đặt giữ ghế:</span>
                    <span>{((pricingDetails?.reservationFeeTotal || 0)).toLocaleString('vi-VN')} đ</span>
                  </div>
                </div>

                {/* Predefined Food & Beverage Items in modal */}
                {foodBeverages.some((c) => selectedCombos[c.id] > 0) && (
                  <div className="flex justify-between">
                    <span>Đồ ăn thức uống:</span>
                    <span className="text-white font-semibold text-right max-w-[180px]">
                      {foodBeverages.filter((c) => selectedCombos[c.id] > 0)
                        .map((c) => `${c.name} x${selectedCombos[c.id]}`)
                        .join(', ')}
                    </span>
                  </div>
                )}

                {/* Applied discount info in modal */}
                {pricingDetails && pricingDetails.discount > 0 && appliedCoupon && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Mã giảm giá ({appliedCoupon.code}):</span>
                    <span className="font-bold">-{pricingDetails.discount.toLocaleString('vi-VN')} đ</span>
                  </div>
                )}

                <div className="border-t border-white/5 pt-3 flex justify-between items-center text-sm font-bold">
                  <span className="text-white">Cần thanh toán:</span>
                  <span className="text-base text-emerald-400">{((pricingDetails?.total || 0)).toLocaleString('vi-VN')} đ</span>
                </div>
              </div>

              {/* Payment simulation button */}
              <div className="space-y-2.5">
                <button
                  onClick={handleConfirmPayment}
                  disabled={confirmBookingMutation.isPending}
                  className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/10 active:scale-95 disabled:opacity-50"
                >
                  <Check className="w-4 h-4" />
                  {confirmBookingMutation.isPending ? 'Đang xác nhận...' : 'Mô Phỏng Thanh Toán (Thành Công)'}
                </button>
                <button
                  onClick={handleCancelPayment}
                  disabled={cancelBookingMutation.isPending}
                  className="w-full py-3.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white text-sm font-semibold transition-all flex items-center justify-center"
                >
                  Huỷ Giữ Ghế (Trả Ghế Lập Tức)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
