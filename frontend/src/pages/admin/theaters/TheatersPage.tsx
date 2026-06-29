import { useState, useEffect } from 'react';
import { Plus, Trash2, MapPin, Phone, X, PlusCircle, Monitor, Sliders, Check } from 'lucide-react';
import {
  useTheaters,
  useCreateTheater,
  useDeleteTheater,
  useCreateRoom,
  useDeleteRoom,
  useUpdateTheater,
} from '../../../features/theaters/hooks/useTheaterQueries';
import { toast } from 'react-toastify';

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

export default function TheatersPage() {
  const { data: theaters = [], isLoading, isError } = useTheaters();
  const createTheaterMutation = useCreateTheater();
  const deleteTheaterMutation = useDeleteTheater();
  const updateTheaterMutation = useUpdateTheater();

  const [selectedTheaterId, setSelectedTheaterId] = useState<string | null>(null);

  // Tabs
  const [activeTab, setActiveTab] = useState<'rooms' | 'pricing'>('rooms');

  // Modals state
  const [isAddTheaterOpen, setIsAddTheaterOpen] = useState(false);
  const [isAddRoomOpen, setIsAddRoomOpen] = useState(false);

  // Form states
  const [theaterName, setTheaterName] = useState('');
  const [theaterAddress, setTheaterAddress] = useState('');
  const [theaterHotline, setTheaterHotline] = useState('');

  const [roomName, setRoomName] = useState('');
  const [roomType, setRoomType] = useState('2D');
  const [roomSeats, setRoomSeats] = useState(80);

  // Ticket prices local state form
  const [pricingForm, setPricingForm] = useState<any>(DEFAULT_PRICING);

  // Selected theater object
  const selectedTheater = theaters.find((t) => t.id === selectedTheaterId) || theaters[0] || null;

  // Auto-select first theater when data loaded
  if (theaters.length > 0 && !selectedTheaterId) {
    setSelectedTheaterId(theaters[0].id);
  }

  // Populate pricing when selected theater changes
  useEffect(() => {
    if (selectedTheater) {
      setPricingForm(selectedTheater.pricing || DEFAULT_PRICING);
    } else {
      setPricingForm(DEFAULT_PRICING);
    }
  }, [selectedTheater?.id, selectedTheater?.pricing]);

  const updatePricingField = (path: string[], value: number) => {
    setPricingForm((prev: any) => {
      const next = JSON.parse(JSON.stringify(prev || DEFAULT_PRICING));
      let current = next;
      for (let i = 0; i < path.length - 1; i++) {
        if (!current[path[i]]) current[path[i]] = {};
        current = current[path[i]];
      }
      current[path[path.length - 1]] = value;
      return next;
    });
  };

  const handleUpdatePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTheaterId) return;

    try {
      await updateTheaterMutation.mutateAsync({
        id: selectedTheaterId,
        payload: {
          pricing: pricingForm,
        },
      });
      toast.success('Lưu bảng giá vé rạp thành công!');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Có lỗi xảy ra khi cập nhật giá vé.');
    }
  };

  const handleDeleteTheater = async (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xoá rạp này? Tất cả các phòng chiếu và suất chiếu bên trong cũng sẽ bị xoá.')) {
      try {
        await deleteTheaterMutation.mutateAsync(id);
        toast.success('Xoá rạp thành công!');
        if (selectedTheaterId === id) {
          setSelectedTheaterId(theaters.find((t) => t.id !== id)?.id || null);
        }
      } catch (err: any) {
        toast.error(err?.response?.data?.message || 'Không thể xoá rạp.');
      }
    }
  };

  const handleAddTheater = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!theaterName || !theaterAddress) {
      toast.warn('Vui lòng nhập tên và địa chỉ rạp.');
      return;
    }
    try {
      const newTheater = await createTheaterMutation.mutateAsync({
        name: theaterName,
        address: theaterAddress,
        hotline: theaterHotline || undefined,
      });
      toast.success('Thêm rạp mới thành công!');
      setSelectedTheaterId(newTheater.id);
      setIsAddTheaterOpen(false);
      setTheaterName('');
      setTheaterAddress('');
      setTheaterHotline('');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Có lỗi xảy ra.');
    }
  };

  // Setup room mutation
  const createRoomMutation = useCreateRoom();
  const deleteRoomMutation = useDeleteRoom({ theaterId: selectedTheaterId || '' });

  const handleAddRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTheaterId) return;
    if (!roomName || !roomSeats) {
      toast.warn('Vui lòng điền đủ thông tin phòng.');
      return;
    }
    try {
      await createRoomMutation.mutateAsync({
        theaterId: selectedTheaterId,
        payload: {
          name: roomName,
          roomType,
          totalSeats: Number(roomSeats),
        },
      });
      toast.success(`Thêm phòng ${roomName} thành công! Ghế ngồi đã được sinh tự động.`);
      setIsAddRoomOpen(false);
      setRoomName('');
      setRoomType('2D');
      setRoomSeats(80);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Có lỗi xảy ra.');
    }
  };

  const handleDeleteRoom = async (roomId: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xoá phòng này? Ghế ngồi và lịch chiếu của phòng cũng bị xoá.')) {
      try {
        await deleteRoomMutation.mutateAsync(roomId);
        toast.success('Xoá phòng thành công!');
      } catch (err: any) {
        toast.error(err?.response?.data?.message || 'Không thể xoá phòng.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <MapPin className="w-6 h-6 text-violet-400" />
            Quản Lý Rạp & Phòng Chiếu
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Thiết lập cụm rạp, phòng chiếu và sơ đồ ghế tự động
          </p>
        </div>
        <button
          onClick={() => setIsAddTheaterOpen(true)}
          id="btn-add-theater"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium transition-all duration-150 shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Thêm Cụm Rạp
        </button>
      </div>

      {isLoading && (
        <div className="text-center py-10 text-gray-400">
          ⏳ Đang tải dữ liệu rạp...
        </div>
      )}

      {isError && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          ⚠️ Lỗi tải dữ liệu. Hãy chắc chắn rằng API Backend đang chạy.
        </div>
      )}

      {!isLoading && theaters.length === 0 && (
        <div className="text-center py-12 rounded-2xl bg-[#1a1d2e] border border-white/10 text-gray-400">
          📭 Chưa có cụm rạp nào. Nhấn "Thêm Cụm Rạp" phía trên để tạo.
        </div>
      )}

      {theaters.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Theater list */}
          <div className="lg:col-span-1 space-y-4">
            <div className="rounded-2xl bg-[#1a1d2e] border border-white/10 p-4">
              <h3 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">
                Danh sách cụm rạp ({theaters.length})
              </h3>
              <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                {theaters.map((theater) => {
                  const isSelected = selectedTheater?.id === theater.id;
                  return (
                    <div
                      key={theater.id}
                      onClick={() => setSelectedTheaterId(theater.id)}
                      className={`group relative p-4 rounded-xl border transition-all duration-150 cursor-pointer flex flex-col gap-1 ${
                        isSelected
                          ? 'bg-violet-600/10 border-violet-500 text-white'
                          : 'bg-white/5 border-transparent text-gray-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <span className="font-bold text-sm">{theater.name}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteTheater(theater.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-all"
                          title="Xoá rạp"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-xs text-gray-500 flex items-start gap-1">
                        <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
                        {theater.address}
                      </span>
                      {theater.hotline && (
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Phone className="w-3 h-3 flex-shrink-0" />
                          {theater.hotline}
                        </span>
                      )}
                      <span className="text-xs font-semibold text-violet-400 mt-2">
                        {theater.rooms?.length || 0} phòng chiếu
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Selected Theater Details & Room list */}
          <div className="lg:col-span-2 space-y-6">
            {selectedTheater && (
              <div className="rounded-2xl bg-[#1a1d2e] border border-white/10 p-6 space-y-6">
                {/* Selected Title */}
                <div className="flex justify-between items-start border-b border-white/10 pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">{selectedTheater.name}</h3>
                    <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-violet-400" />
                      {selectedTheater.address}
                    </p>
                  </div>
                  {activeTab === 'rooms' && (
                    <button
                      onClick={() => setIsAddRoomOpen(true)}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-medium transition-all"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      Thêm Phòng
                    </button>
                  )}
                </div>

                {/* Tabs selection */}
                <div className="flex border-b border-white/10 gap-4">
                  <button
                    onClick={() => setActiveTab('rooms')}
                    className={`pb-3 text-sm font-bold border-b-2 transition-all relative ${
                      activeTab === 'rooms'
                        ? 'text-white border-violet-500'
                        : 'border-transparent text-gray-500 hover:text-gray-300'
                    }`}
                  >
                    Phòng Chiếu ({selectedTheater.rooms?.length || 0})
                  </button>
                  <button
                    onClick={() => setActiveTab('pricing')}
                    className={`pb-3 text-sm font-bold border-b-2 transition-all relative ${
                      activeTab === 'pricing'
                        ? 'text-white border-violet-500'
                        : 'border-transparent text-gray-500 hover:text-gray-300'
                    }`}
                  >
                    Bảng Giá Vé
                  </button>
                </div>

                {/* Tab content 1: Rooms */}
                {activeTab === 'rooms' && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wider">
                      Các Phòng Chiếu ({selectedTheater.rooms?.length || 0})
                    </h4>

                    {!selectedTheater.rooms || selectedTheater.rooms.length === 0 ? (
                      <div className="text-center py-10 rounded-xl bg-white/5 border border-white/5 text-gray-500 text-sm">
                        📭 Chưa có phòng chiếu nào trong rạp này. Nhấn nút "Thêm Phòng" để tạo.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {selectedTheater.rooms.map((room) => (
                          <div
                            key={room.id}
                            className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-all flex justify-between items-center"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-violet-600/10 border border-violet-500/10 flex items-center justify-center">
                                <Monitor className="w-5 h-5 text-violet-400" />
                              </div>
                              <div>
                                <p className="font-bold text-sm text-white">{room.name}</p>
                                <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-500">
                                  <span className="px-1.5 py-0.5 rounded bg-violet-600/20 text-violet-300 font-semibold">
                                    {room.roomType}
                                  </span>
                                  <span>•</span>
                                  <span>{room.totalSeats} ghế</span>
                                </div>
                              </div>
                            </div>
                            <button
                              onClick={() => handleDeleteRoom(room.id)}
                              className="p-2 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-all"
                              title="Xoá phòng"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Tab content 2: Ticket Pricing editor */}
                {activeTab === 'pricing' && pricingForm && (
                  <form onSubmit={handleUpdatePricing} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Standard Ticket prices */}
                      <div className="space-y-4 bg-white/5 p-4 rounded-2xl border border-white/5">
                        <h4 className="text-xs font-bold text-violet-400 uppercase tracking-wider pb-2 border-b border-white/5 flex items-center gap-1.5">
                          <Sliders className="w-4 h-4" />
                          Giá Vé Thường (2D / Standard)
                        </h4>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] text-gray-400 font-semibold uppercase">U23 Member / HSSV</label>
                            <input
                              type="number"
                              value={pricingForm.u23 || 0}
                              onChange={(e) => updatePricingField(['u23'], Number(e.target.value))}
                              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] text-gray-400 font-semibold uppercase">Thứ 4 Vui Vẻ</label>
                            <input
                              type="number"
                              value={pricingForm.happyWednesday || 0}
                              onChange={(e) => updatePricingField(['happyWednesday'], Number(e.target.value))}
                              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="space-y-2.5 pt-2">
                          <span className="text-[10px] font-bold text-gray-500 uppercase block">Thứ 2, Thứ 3, Thứ 5</span>
                          <div className="grid grid-cols-3 gap-2">
                            <div className="space-y-1">
                              <label className="text-[9px] text-gray-400">Trẻ em</label>
                              <input
                                type="number"
                                value={pricingForm.weekday?.child || 0}
                                onChange={(e) => updatePricingField(['weekday', 'child'], Number(e.target.value))}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] text-gray-400">Người cao tuổi</label>
                              <input
                                type="number"
                                value={pricingForm.weekday?.elder || 0}
                                onChange={(e) => updatePricingField(['weekday', 'elder'], Number(e.target.value))}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] text-gray-400">Người lớn</label>
                              <input
                                type="number"
                                value={pricingForm.weekday?.adult || 0}
                                onChange={(e) => updatePricingField(['weekday', 'adult'], Number(e.target.value))}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2.5 pt-2">
                          <span className="text-[10px] font-bold text-gray-500 uppercase block">Thứ 6, 7, CN & Ngày Lễ</span>
                          <div className="grid grid-cols-3 gap-2">
                            <div className="space-y-1">
                              <label className="text-[9px] text-gray-400">Trẻ em</label>
                              <input
                                type="number"
                                value={pricingForm.weekend?.child || 0}
                                onChange={(e) => updatePricingField(['weekend', 'child'], Number(e.target.value))}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] text-gray-400">Người cao tuổi</label>
                              <input
                                type="number"
                                value={pricingForm.weekend?.elder || 0}
                                onChange={(e) => updatePricingField(['weekend', 'elder'], Number(e.target.value))}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] text-gray-400">Người lớn</label>
                              <input
                                type="number"
                                value={pricingForm.weekend?.adult || 0}
                                onChange={(e) => updatePricingField(['weekend', 'adult'], Number(e.target.value))}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* 4DX Ticket prices */}
                      <div className="space-y-4 bg-white/5 p-4 rounded-2xl border border-white/5">
                        <h4 className="text-xs font-bold text-violet-400 uppercase tracking-wider pb-2 border-b border-white/5 flex items-center gap-1.5">
                          <Monitor className="w-4 h-4" />
                          Giá Vé Phim 4DX
                        </h4>

                        <div className="space-y-2.5">
                          <span className="text-[10px] font-bold text-gray-500 uppercase block">Thứ 2, Thứ 3, Thứ 4, Thứ 5</span>
                          <div className="grid grid-cols-3 gap-2">
                            <div className="space-y-1">
                              <label className="text-[9px] text-gray-400">Trẻ em/Cao tuổi</label>
                              <input
                                type="number"
                                value={pricingForm.fourDx?.weekday?.childElder || 0}
                                onChange={(e) => updatePricingField(['fourDx', 'weekday', 'childElder'], Number(e.target.value))}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] text-gray-400">Thành viên U23</label>
                              <input
                                type="number"
                                value={pricingForm.fourDx?.weekday?.u23 || 0}
                                onChange={(e) => updatePricingField(['fourDx', 'weekday', 'u23'], Number(e.target.value))}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] text-gray-400">Người lớn</label>
                              <input
                                type="number"
                                value={pricingForm.fourDx?.weekday?.adult || 0}
                                onChange={(e) => updatePricingField(['fourDx', 'weekday', 'adult'], Number(e.target.value))}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2.5 pt-2">
                          <span className="text-[10px] font-bold text-gray-500 uppercase block">Thứ 6, 7, CN & Lễ/Tết</span>
                          <div className="grid grid-cols-3 gap-2">
                            <div className="space-y-1">
                              <label className="text-[9px] text-gray-400">Trẻ em/Cao tuổi</label>
                              <input
                                type="number"
                                value={pricingForm.fourDx?.weekend?.childElder || 0}
                                onChange={(e) => updatePricingField(['fourDx', 'weekend', 'childElder'], Number(e.target.value))}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] text-gray-400">Thành viên U23</label>
                              <input
                                type="number"
                                value={pricingForm.fourDx?.weekend?.u23 || 0}
                                onChange={(e) => updatePricingField(['fourDx', 'weekend', 'u23'], Number(e.target.value))}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] text-gray-400">Người lớn</label>
                              <input
                                type="number"
                                value={pricingForm.fourDx?.weekend?.adult || 0}
                                onChange={(e) => updatePricingField(['fourDx', 'weekend', 'adult'], Number(e.target.value))}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* Surcharge configs */}
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/5 space-y-4">
                      <h4 className="text-xs font-bold text-violet-400 uppercase tracking-wider pb-2 border-b border-white/5">
                        Mức Phụ Thu & Phụ Phí (Surcharges)
                      </h4>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] text-gray-400 font-semibold uppercase">Ghế Thường</label>
                          <input
                            type="number"
                            value={pricingForm.surcharge?.normal || 0}
                            onChange={(e) => updatePricingField(['surcharge', 'normal'], Number(e.target.value))}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] text-gray-400 font-semibold uppercase">Ghế VIP</label>
                          <input
                            type="number"
                            value={pricingForm.surcharge?.vip || 0}
                            onChange={(e) => updatePricingField(['surcharge', 'vip'], Number(e.target.value))}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] text-gray-400 font-semibold uppercase">Sweetbox (Ghế đôi)</label>
                          <input
                            type="number"
                            value={pricingForm.surcharge?.sweetbox || 0}
                            onChange={(e) => updatePricingField(['surcharge', 'sweetbox'], Number(e.target.value))}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] text-gray-400 font-semibold uppercase">Xem phim 3D</label>
                          <input
                            type="number"
                            value={pricingForm.surcharge?.threeD || 0}
                            onChange={(e) => updatePricingField(['surcharge', 'threeD'], Number(e.target.value))}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] text-gray-400 font-semibold uppercase">Ngày Lễ/Tết</label>
                          <input
                            type="number"
                            value={pricingForm.surcharge?.holiday || 0}
                            onChange={(e) => updatePricingField(['surcharge', 'holiday'], Number(e.target.value))}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Submit actions */}
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={updateTheaterMutation.isPending}
                        className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-all duration-150 shadow-lg shadow-emerald-500/10 active:scale-95 disabled:opacity-50"
                      >
                        <Check className="w-4 h-4" />
                        {updateTheaterMutation.isPending ? 'Đang lưu...' : 'Lưu Cấu Hình Giá Vé'}
                      </button>
                    </div>
                  </form>
                )}

              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Theater Modal */}
      {isAddTheaterOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#1a1d2e] border border-white/10 overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Thêm Cụm Rạp Mới</h3>
              <button
                onClick={() => setIsAddTheaterOpen(false)}
                className="p-1 rounded hover:bg-white/5 text-gray-400 hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddTheater} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">Tên Cụm Rạp *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: CGV Vincom Bà Triệu"
                  value={theaterName}
                  onChange={(e) => setTheaterName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:border-violet-500 focus:outline-none transition-all placeholder:text-gray-600"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">Địa Chỉ *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Nhập địa chỉ chi tiết..."
                  value={theaterAddress}
                  onChange={(e) => setTheaterAddress(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:border-violet-500 focus:outline-none transition-all placeholder:text-gray-600 resize-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">Hotline</label>
                <input
                  type="text"
                  placeholder="VD: 1900 6017"
                  value={theaterHotline}
                  onChange={(e) => setTheaterHotline(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:border-violet-500 focus:outline-none transition-all placeholder:text-gray-600"
                />
              </div>
              <button
                type="submit"
                disabled={createTheaterMutation.isPending}
                className="w-full mt-2 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-all duration-150 flex items-center justify-center gap-2"
              >
                {createTheaterMutation.isPending ? 'Đang lưu...' : 'Thêm Cụm Rạp'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Room Modal */}
      {isAddRoomOpen && selectedTheater && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#1a1d2e] border border-white/10 overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Thêm Phòng Chiếu — {selectedTheater.name}</h3>
              <button
                onClick={() => setIsAddRoomOpen(false)}
                className="p-1 rounded hover:bg-white/5 text-gray-400 hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddRoom} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">Tên Phòng *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Phòng Chiếu 01"
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:border-violet-500 focus:outline-none transition-all placeholder:text-gray-600"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-400">Loại Phòng</label>
                  <select
                    value={roomType}
                    onChange={(e) => setRoomType(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#121420] border border-white/10 text-white text-sm focus:border-violet-500 focus:outline-none transition-all"
                  >
                    <option value="2D">2D Standard</option>
                    <option value="3D">3D Dolby</option>
                    <option value="IMAX">IMAX Theater</option>
                    <option value="4DX">4DX Motion</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-400">Số Lượng Ghế (Quy mô)</label>
                  <select
                    value={roomSeats}
                    onChange={(e) => setRoomSeats(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#121420] border border-white/10 text-white text-sm focus:border-violet-500 focus:outline-none transition-all"
                  >
                    <option value={40}>40 ghế (Nhỏ)</option>
                    <option value={60}>60 ghế (Vừa)</option>
                    <option value={80}>80 ghế (Standard)</option>
                    <option value={100}>100 ghế (Lớn)</option>
                    <option value={120}>120 ghế (Khổng lồ)</option>
                  </select>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-violet-600/10 border border-violet-500/10 text-xs text-gray-400 leading-relaxed">
                ℹ️ **Lưu ý**: Hệ thống sẽ tự động sinh sơ đồ ghế ngồi (VD: hàng A1-A10, B1-B10...) tương ứng với số ghế bạn chọn. Bạn có thể sử dụng ngay trong các suất chiếu.
              </div>
              <button
                type="submit"
                disabled={createRoomMutation.isPending}
                className="w-full mt-2 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-all duration-150 flex items-center justify-center gap-2"
              >
                {createRoomMutation.isPending ? 'Đang tạo phòng...' : 'Tạo Phòng Chiếu'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
