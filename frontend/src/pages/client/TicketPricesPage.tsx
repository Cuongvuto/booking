import { useState } from 'react';
import { useTheaters } from '../../features/theaters/hooks/useTheaterQueries';
import { Ticket, Info, Sliders, Monitor, MapPin } from 'lucide-react';

const DEFAULT_PRICING = {
  u23: 70000,
  happyWednesday: 79000,
  weekday: {
    adult: 115000,
    child: 68000,
    elder: 83000
  },
  weekend: {
    adult: 135000,
    child: 68000,
    elder: 93000
  },
  surcharge: {
    normal: 5000,
    vip: 8000,
    sweetbox: 10000,
    threeD: 32000,
    holiday: 11000
  },
  fourDx: {
    weekday: {
      adult: 153000,
      childElder: 123000,
      u23: 133000
    },
    weekend: {
      adult: 183000,
      childElder: 153000,
      u23: 133000
    },
    surcharge: {
      normal: 5000,
      vip: 8000,
      sweetbox: 10000,
      threeD: 32000,
      holiday: 11000
    }
  }
};

export default function TicketPricesPage() {
  const { data: theaters = [], isLoading, isError } = useTheaters();
  const [selectedTheaterId, setSelectedTheaterId] = useState<string>('');

  const activeTheater = theaters.find((t) => t.id === selectedTheaterId) || theaters[0] || null;
  const pricing = activeTheater?.pricing || DEFAULT_PRICING;

  // Auto-select first theater when data loads
  if (theaters.length > 0 && !selectedTheaterId) {
    setSelectedTheaterId(theaters[0].id);
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mb-3" />
        <span>⏳ Đang tải thông tin giá vé...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm max-w-md mx-auto text-center">
        ⚠️ Không thể tải thông tin giá vé. Hãy chắc chắn rằng API đang chạy.
      </div>
    );
  }

  const formatPrice = (value: number) => {
    return (value || 0).toLocaleString('vi-VN') + ' đ';
  };

  return (
    <div className="space-y-10 pb-12">
      {/* Page Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-black text-white tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-violet-400">
          BẢNG GIÁ VÉ XEM PHIM
        </h1>
        <p className="text-gray-500 text-xs sm:text-sm max-w-lg mx-auto">
          Xem thông tin giá vé tiêu chuẩn và các dịch vụ phòng chiếu đặc biệt của từng cụm rạp
        </p>
      </div>

      {/* Theater Selection Dropdown */}
      {theaters.length > 0 && (
        <div className="max-w-md mx-auto p-4 rounded-2xl bg-[#1a1d2e] border border-white/10 shadow-lg flex flex-col gap-2">
          <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-violet-400" />
            Chọn Cụm Rạp Xem Giá Vé
          </label>
          <select
            value={selectedTheaterId}
            onChange={(e) => setSelectedTheaterId(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500 cursor-pointer hover:bg-white/10 transition-colors"
          >
            {theaters.map((t) => (
              <option key={t.id} value={t.id} className="bg-[#1a1d2e] text-white">
                {t.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Main Pricing Tables Grid */}
      {activeTheater && (
        <div className="max-w-5xl mx-auto space-y-12">
          
          {/* 1. BẢNG GIÁ VÉ THƯỜNG (2D/Standard) */}
          <div className="rounded-3xl bg-[#1a1d2e]/40 border border-white/5 overflow-hidden shadow-xl">
            {/* Header banner */}
            <div className="bg-gradient-to-r from-violet-800 to-purple-800 py-3.5 px-6 text-center">
              <h3 className="font-black text-white text-base tracking-wider flex items-center justify-center gap-2">
                <Ticket className="w-5 h-5" />
                BẢNG GIÁ VÉ 2D STANDARD
              </h3>
            </div>

            {/* Price Columns */}
            <div className="grid grid-cols-1 md:grid-cols-4 border-b border-white/5">
              
              {/* U23 member */}
              <div className="p-6 border-b md:border-b-0 md:border-r border-white/5 flex flex-col justify-between items-center text-center bg-white/2">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wide">U23 Member / HSSV</h4>
                  <p className="text-[10px] text-gray-500">Từ thứ hai đến chủ nhật (Khách dưới 23 tuổi)</p>
                </div>
                <div className="mt-6 text-2xl font-black text-white">{formatPrice(pricing.u23)}</div>
              </div>

              {/* Weekday Mon, Tue, Thu */}
              <div className="p-6 border-b md:border-b-0 md:border-r border-white/5 flex flex-col justify-between space-y-4">
                <div className="text-center">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wide">Thứ 2, Thứ 3, Thứ 5</h4>
                  <p className="text-[10px] text-gray-500">Giá vé ngày thường</p>
                </div>
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between items-center border-b border-white/5 pb-1 text-gray-400">
                    <span>Trẻ em:</span>
                    <span className="font-bold text-white">{formatPrice(pricing.weekday?.child)}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/5 pb-1 text-gray-400">
                    <span>Người cao tuổi:</span>
                    <span className="font-bold text-white">{formatPrice(pricing.weekday?.elder)}</span>
                  </div>
                  <div className="flex justify-between items-center text-gray-400">
                    <span>Người lớn:</span>
                    <span className="font-bold text-white">{formatPrice(pricing.weekday?.adult)}</span>
                  </div>
                </div>
              </div>

              {/* Happy Wednesday */}
              <div className="p-6 border-b md:border-b-0 md:border-r border-white/5 flex flex-col justify-between items-center text-center bg-violet-600/5">
                <div className="space-y-1">
                  <h4 className="text-xs font-black text-violet-400 uppercase tracking-wide">Thứ 4 Vui Vẻ</h4>
                  <p className="text-[10px] text-gray-500">Giá vé đồng giá cho mọi đối tượng</p>
                </div>
                <div className="mt-6 text-2xl font-black text-violet-400">{formatPrice(pricing.happyWednesday)}</div>
              </div>

              {/* Weekend Fri, Sat, Sun & Holidays */}
              <div className="p-6 flex flex-col justify-between space-y-4">
                <div className="text-center">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wide">Thứ 6, 7, CN & Lễ</h4>
                  <p className="text-[10px] text-gray-500">Giá vé ngày cuối tuần và lễ</p>
                </div>
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between items-center border-b border-white/5 pb-1 text-gray-400">
                    <span>Trẻ em:</span>
                    <span className="font-bold text-white">{formatPrice(pricing.weekend?.child)}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/5 pb-1 text-gray-400">
                    <span>Người cao tuổi:</span>
                    <span className="font-bold text-white">{formatPrice(pricing.weekend?.elder)}</span>
                  </div>
                  <div className="flex justify-between items-center text-gray-400">
                    <span>Người lớn:</span>
                    <span className="font-bold text-white">{formatPrice(pricing.weekend?.adult)}</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Surcharges list */}
            <div className="p-6 bg-white/2 space-y-3.5">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-white/5">
                <Sliders className="w-4 h-4 text-violet-400" />
                MỨC PHỤ THU CƠ BẢN (PHỤ THU)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3 text-xs text-gray-400">
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <span>Ghế Thường (Normal):</span>
                  <span className="font-semibold text-white">+{formatPrice(pricing.surcharge?.normal)}</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <span>Ghế VIP:</span>
                  <span className="font-semibold text-white">+{formatPrice(pricing.surcharge?.vip)} <span className="text-[10px] text-gray-500 font-normal">(Miễn phụ thu cho U22 và trẻ em)</span></span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <span>Ghế Sweetbox (Ghế đôi):</span>
                  <span className="font-semibold text-white">+{formatPrice(pricing.surcharge?.sweetbox)} <span className="text-[10px] text-gray-500 font-normal">(Tất cả các ngày)</span></span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-white/5 md:border-b-0 md:pb-0">
                  <span>Xem phim 3D:</span>
                  <span className="font-semibold text-white">+{formatPrice(pricing.surcharge?.threeD)} <span className="text-[10px] text-gray-500 font-normal">(Mon-Thu)</span> / +{formatPrice((pricing.surcharge?.threeD || 0) * 1.65)} <span className="text-[10px] text-gray-500 font-normal">(Fri-Sun & Holidays)</span></span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Vé ngày Lễ / Tết:</span>
                  <span className="font-semibold text-white">+{formatPrice(pricing.surcharge?.holiday)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. BẢNG GIÁ VÉ PHIM 4DX */}
          <div className="rounded-3xl bg-[#1a1d2e]/40 border border-white/5 overflow-hidden shadow-xl">
            {/* Header banner */}
            <div className="bg-[#121420] py-3.5 px-6 text-center border-b border-white/5">
              <h3 className="font-black text-white text-base tracking-wider flex items-center justify-center gap-2">
                <Monitor className="w-5 h-5 text-violet-400" />
                BẢNG GIÁ VÉ PHIM 4DX (SENSORY EXPERIENCE)
              </h3>
            </div>

            {/* Price Columns */}
            <div className="grid grid-cols-1 md:grid-cols-2">
              
              {/* Weekday Mon-Thu */}
              <div className="p-6 border-b md:border-b-0 md:border-r border-white/5 space-y-4">
                <div className="text-center">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wide">Thứ 2, Thứ 3, Thứ 4, Thứ 5</h4>
                  <p className="text-[10px] text-gray-500">Giá vé 4DX ngày thường</p>
                </div>
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between items-center border-b border-white/5 pb-1 text-gray-400">
                    <span>Trẻ em / Cao tuổi:</span>
                    <span className="font-bold text-white">{formatPrice(pricing.fourDx?.weekday?.childElder)}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/5 pb-1 text-gray-400">
                    <span>Thành viên U23 / HSSV:</span>
                    <span className="font-bold text-white">{formatPrice(pricing.fourDx?.weekday?.u23)}</span>
                  </div>
                  <div className="flex justify-between items-center text-gray-400">
                    <span>Người lớn:</span>
                    <span className="font-bold text-white">{formatPrice(pricing.fourDx?.weekday?.adult)}</span>
                  </div>
                </div>
              </div>

              {/* Weekend Fri-Sun & Holidays */}
              <div className="p-6 space-y-4">
                <div className="text-center">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wide">Thứ 6, Thứ 7, Chủ Nhật & Lễ/Tết</h4>
                  <p className="text-[10px] text-gray-500">Giá vé 4DX ngày cuối tuần và lễ</p>
                </div>
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between items-center border-b border-white/5 pb-1 text-gray-400">
                    <span>Trẻ em / Cao tuổi:</span>
                    <span className="font-bold text-white">{formatPrice(pricing.fourDx?.weekend?.childElder)}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/5 pb-1 text-gray-400">
                    <span>Thành viên U23 / HSSV:</span>
                    <span className="font-bold text-white">{formatPrice(pricing.fourDx?.weekend?.u23)}</span>
                  </div>
                  <div className="flex justify-between items-center text-gray-400">
                    <span>Người lớn:</span>
                    <span className="font-bold text-white">{formatPrice(pricing.fourDx?.weekend?.adult)}</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Surcharges list */}
            <div className="p-6 bg-white/2 space-y-3.5">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-white/5">
                <Sliders className="w-4 h-4 text-violet-400" />
                MỨC PHỤ THU 4DX (Surcharges)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3 text-xs text-gray-400">
                <div className="flex justify-between items-center pb-2 border-b border-white/5 md:border-b-0 md:pb-0">
                  <span>Phim 3D 4DX:</span>
                  <span className="font-semibold text-white">+{formatPrice(pricing.fourDx?.surcharge?.threeD)} <span className="text-[10px] text-gray-500 font-normal">(Mon-Thu)</span> / +{formatPrice((pricing.fourDx?.surcharge?.threeD || 0) * 1.65)} <span className="text-[10px] text-gray-500 font-normal">(Fri-Sun & Lễ/Tết)</span></span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Sweetbox 4DX:</span>
                  <span className="font-semibold text-white">+{formatPrice(pricing.fourDx?.surcharge?.sweetbox)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 3. LƯU Ý / TERMS SECTION */}
          <div className="p-6 rounded-3xl bg-[#1a1d2e]/10 border border-white/5 space-y-4">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-white/5">
              <Info className="w-4.5 h-4.5 text-violet-400" />
              Lưu ý quan trọng:
            </h4>
            <ul className="space-y-3 text-xs text-gray-500 leading-relaxed list-disc pl-5">
              <li>
                Vui lòng xuất trình tài khoản thành viên hệ thống (Thẻ cứng, ứng dụng) hoặc đọc số điện thoại trước khi mua vé để được tích điểm và tổng chi tiêu thành viên.
              </li>
              <li>
                Giá vé khi đặt vé trực tuyến trên website và ứng dụng CineBook là giá vé Người Lớn. Các loại vé ưu đãi như Học sinh - Sinh viên, Vé Trẻ em, Vé Người cao tuổi, và Vé U22 vui lòng mua trực tiếp tại quầy vé của rạp để kiểm tra giấy tờ xác minh hợp lệ.
              </li>
              <li>
                Vé Trẻ Em chỉ xuất khi có sự hiện diện của trẻ dưới 1m3 và trên 2 tuổi, hoặc dưới 16 tuổi. Miễn phí cho trẻ em dưới 70cm hoặc dưới 2 tuổi (Vui lòng xuất trình giấy tờ như CMND/CCCD/VNeID/Thẻ HS-SV/... để xác minh khi mua vé).
              </li>
              <li>
                Vé Người Cao Tuổi chỉ dành riêng cho khách hàng từ 55 tuổi trở lên. Vui lòng xuất trình giấy tờ tùy thân có hình ảnh (CMND/CCCD/VNeID/...) khi mua vé trực tiếp tại quầy.
              </li>
              <li>
                Vé U22 dành riêng cho thành viên U22, khách hàng dưới 23 tuổi (Vui lòng xuất trình CMND/CCCD/VNeID/Thẻ HS-SV/... khi mua vé) hoặc khách hàng mặc đồng phục học sinh - sinh viên tại thời điểm mua vé.
              </li>
            </ul>
          </div>

        </div>
      )}
    </div>
  );
}
