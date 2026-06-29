import { useState, useEffect } from 'react';
import { Ticket, Plus, Edit, Trash2, Calendar, Users, Eye, EyeOff, Save, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { getAllCouponsAdmin, createCoupon, updateCoupon, deleteCoupon } from '../../../api/bookingApi';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  // Form Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<any | null>(null);

  // Form Fields
  const [code, setCode] = useState('');
  const [type, setType] = useState('percentage');
  const [value, setValue] = useState(10);
  const [expiryDate, setExpiryDate] = useState('');
  const [usageLimit, setUsageLimit] = useState(100);
  const [isActive, setIsActive] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchCoupons = async () => {
    setIsLoading(true);
    setIsError(false);
    try {
      const data = await getAllCouponsAdmin();
      setCoupons(data);
    } catch (err) {
      console.error(err);
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleOpenAddModal = () => {
    setEditingCoupon(null);
    setCode('');
    setType('percentage');
    setValue(10);
    setExpiryDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    setUsageLimit(100);
    setIsActive(true);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (coupon: any) => {
    setEditingCoupon(coupon);
    setCode(coupon.code);
    setType(coupon.type);
    setValue(coupon.value);
    setExpiryDate(new Date(coupon.expiryDate).toISOString().split('T')[0]);
    setUsageLimit(coupon.usageLimit);
    setIsActive(coupon.isActive);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn xoá mã giảm giá này?')) return;
    try {
      await deleteCoupon(id);
      toast.success('Đã xoá mã giảm giá thành công!');
      fetchCoupons();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Có lỗi xảy ra khi xoá mã giảm giá.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      toast.warn('Vui lòng nhập mã giảm giá!');
      return;
    }

    setIsSaving(true);
    const payload = {
      code: code.trim().toUpperCase(),
      type,
      value: Number(value),
      expiryDate: new Date(expiryDate).toISOString(),
      usageLimit: Number(usageLimit),
      isActive,
    };

    try {
      if (editingCoupon) {
        await updateCoupon(editingCoupon.id, payload);
        toast.success('Đã cập nhật mã giảm giá thành công!');
      } else {
        await createCoupon(payload);
        toast.success('Đã tạo mã giảm giá mới thành công!');
      }
      setIsModalOpen(false);
      fetchCoupons();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Không thể lưu mã giảm giá.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Ticket className="w-6 h-6 text-violet-400" />
            Quản Lý Mã Giảm Giá
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Quản lý các chương trình ưu đãi, mã giảm giá và giới hạn lượt sử dụng
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold transition-all"
        >
          <Plus className="w-4 h-4" />
          Tạo Mã Giảm Giá
        </button>
      </div>

      {isLoading && (
        <div className="text-center py-10 text-gray-400">
          ⏳ Đang tải danh sách mã giảm giá...
        </div>
      )}

      {isError && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          ⚠️ Không thể tải danh sách mã giảm giá. Đảm bảo bạn có quyền truy cập Admin.
        </div>
      )}

      {!isLoading && coupons.length === 0 && (
        <div className="text-center py-12 rounded-2xl bg-[#1a1d2e] border border-white/10 text-gray-400">
          📭 Chưa có mã giảm giá nào. Hãy tạo mã mới!
        </div>
      )}

      {coupons.length > 0 && (
        <div className="rounded-2xl bg-[#1a1d2e] border border-white/10 overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  <th className="px-6 py-4">Mã Code</th>
                  <th className="px-6 py-4">Loại Giảm Giá</th>
                  <th className="px-6 py-4">Giá Trị</th>
                  <th className="px-6 py-4">Lượt Sử Dụng</th>
                  <th className="px-6 py-4">Ngày Hết Hạn</th>
                  <th className="px-6 py-4">Trạng Thái</th>
                  <th className="px-6 py-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300">
                {coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 rounded-lg bg-violet-500/10 text-violet-400 border border-violet-500/20 font-bold tracking-wider">
                        {c.code}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-gray-400">
                      {c.type === 'percentage' ? 'Phần Trăm (%)' : 'Số Tiền Cố Định (đ)'}
                    </td>
                    <td className="px-6 py-4 font-bold text-white">
                      {c.type === 'percentage' ? `${c.value}%` : `${c.value.toLocaleString('vi-VN')} đ`}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Users className="w-3.5 h-3.5 text-gray-500" />
                        <span className="font-semibold text-white">{c.usedCount || 0}</span>
                        <span className="text-gray-600">/</span>
                        <span>{c.usageLimit}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-400">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-violet-400" />
                        {new Date(c.expiryDate).toLocaleDateString('vi-VN')}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {c.isActive ? (
                        <span className="flex items-center gap-1 text-xs text-emerald-400 font-semibold">
                          <Eye className="w-4 h-4" /> Hoạt động
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-gray-500 font-semibold">
                          <EyeOff className="w-4 h-4" /> Ẩn
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleOpenEditModal(c)}
                          className="p-2 hover:bg-white/5 text-gray-400 hover:text-white rounded-lg transition-all"
                          title="Sửa"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(c.id)}
                          className="p-2 hover:bg-red-500/10 text-gray-400 hover:text-red-400 rounded-lg transition-all"
                          title="Xoá"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#1a1d2e] border border-white/10 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="font-extrabold text-white text-base">
                {editingCoupon ? 'Cập Nhật Mã Giảm Giá' : 'Tạo Mới Mã Giảm Giá'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {/* Code */}
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase block">Mã Code:</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: CINEBOOK20"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  disabled={!!editingCoupon}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white uppercase focus:outline-none focus:border-violet-500 disabled:opacity-50"
                />
              </div>

              {/* Type */}
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase block">Loại giảm giá:</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500 cursor-pointer"
                >
                  <option value="percentage" className="bg-[#1a1d2e] text-white">Phần Trăm (%)</option>
                  <option value="fixed" className="bg-[#1a1d2e] text-white">Số Tiền Cố Định (đ)</option>
                </select>
              </div>

              {/* Value */}
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase block">Giá trị giảm:</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={type === 'percentage' ? 100 : undefined}
                  value={value}
                  onChange={(e) => setValue(Number(e.target.value))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              {/* Usage Limit */}
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase block">Giới hạn lượt sử dụng:</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={usageLimit}
                  onChange={(e) => setUsageLimit(Number(e.target.value))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              {/* Expiry Date */}
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase block">Ngày hết hạn:</label>
                <input
                  type="date"
                  required
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500 cursor-pointer"
                />
              </div>

              {/* Is Active */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 accent-violet-600 cursor-pointer"
                />
                <label htmlFor="isActive" className="text-xs text-gray-300 cursor-pointer font-medium select-none">
                  Kích hoạt trạng thái hoạt động
                </label>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-gray-400 hover:text-white text-xs font-bold transition-all"
                >
                  Huỷ
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-xs font-bold transition-all flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {isSaving ? 'Đang lưu...' : 'Lưu Lại'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
