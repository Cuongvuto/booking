import { useState, useEffect, useRef } from 'react';
import { Utensils, Plus, Edit, Trash2, Image, Eye, EyeOff, Save, X, Upload, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'react-toastify';
import { getFoodBeverages, createFoodBeverage, updateFoodBeverage, deleteFoodBeverage } from '../../../api/bookingApi';

export default function AdminFoodBeveragesPage() {
  const [foodBeverages, setFoodBeverages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const totalPages = Math.ceil(foodBeverages.length / itemsPerPage);
  const currentPageToRender = Math.min(currentPage, Math.max(1, totalPages));
  const indexOfLastItem = currentPageToRender * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = foodBeverages.slice(indexOfFirstItem, indexOfLastItem);

  // Form Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(50000);
  const [isActive, setIsActive] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchItems = async () => {
    setIsLoading(true);
    setIsError(false);
    try {
      const data = await getFoodBeverages(true); // includeInactive = true for admin
      setFoodBeverages(data);
    } catch (err) {
      console.error(err);
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setName('');
    setDescription('');
    setPrice(50000);
    setIsActive(true);
    setImageFile(null);
    setImagePreview(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: any) => {
    setEditingItem(item);
    setName(item.name);
    setDescription(item.description || '');
    setPrice(item.price);
    setIsActive(item.isActive);
    setImageFile(null);
    setImagePreview(item.imageUrl || null);
    setIsModalOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.warn('Chỉ chấp nhận file ảnh!');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn xoá bắp nước này?')) return;
    try {
      await deleteFoodBeverage(id);
      toast.success('Đã xoá bắp nước thành công!');
      fetchItems();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Có lỗi xảy ra khi xoá bắp nước.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.warn('Vui lòng nhập tên bắp nước!');
      return;
    }

    setIsSaving(true);
    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('description', description.trim());
    formData.append('price', String(price));
    formData.append('isActive', String(isActive));
    if (imageFile) {
      formData.append('image', imageFile);
    }

    try {
      if (editingItem) {
        await updateFoodBeverage(editingItem.id, formData);
        toast.success('Đã cập nhật bắp nước thành công!');
      } else {
        await createFoodBeverage(formData);
        toast.success('Đã tạo bắp nước mới thành công!');
      }
      setIsModalOpen(false);
      fetchItems();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Không thể lưu bắp nước.');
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
            <Utensils className="w-6 h-6 text-violet-400" />
            Quản Lý Bắp Nước (F&B)
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Quản lý danh sách đồ ăn thức uống kèm theo hiển thị trên trang đặt vé
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold transition-all"
        >
          <Plus className="w-4 h-4" />
          Thêm Bắp Nước
        </button>
      </div>

      {isLoading && (
        <div className="text-center py-10 text-gray-400">
          ⏳ Đang tải danh sách bắp nước...
        </div>
      )}

      {isError && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          ⚠️ Không thể tải danh sách bắp nước. Đảm bảo bạn có quyền truy cập Admin.
        </div>
      )}

      {!isLoading && foodBeverages.length === 0 && (
        <div className="text-center py-12 rounded-2xl bg-[#1a1d2e] border border-white/10 text-gray-400">
          📭 Chưa có bắp nước nào. Hãy thêm bắp nước mới!
        </div>
      )}

      {foodBeverages.length > 0 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentItems.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-[#1a1d2e] border border-white/10 overflow-hidden shadow-lg hover:border-violet-500/30 transition-all duration-200 flex flex-col justify-between max-w-[280px] w-full mx-auto min-h-[380px]"
              >
                {/* Product Image */}
                <div className="relative h-40 bg-black/40 flex items-center justify-center border-b border-white/5 overflow-hidden">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-gray-600 flex flex-col items-center gap-2 text-xs">
                      <Image className="w-8 h-8 opacity-40" />
                      <span>Không có ảnh</span>
                    </div>
                  )}
                  {/* Active Badge */}
                  <div className="absolute top-3 right-3">
                    {item.isActive ? (
                      <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                        <Eye className="w-3 h-3" /> Hoạt động
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gray-500/15 text-gray-500 border border-white/5">
                        <EyeOff className="w-3 h-3" /> Ẩn
                      </span>
                    )}
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-white text-base leading-snug">{item.name}</h3>
                    <p className="text-xs text-gray-500 leading-relaxed min-h-[32px] line-clamp-2">
                      {item.description || 'Chưa có mô tả.'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    <span className="font-black text-violet-400 text-base">
                      {item.price.toLocaleString('vi-VN')} đ
                    </span>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleOpenEditModal(item)}
                        className="p-2 hover:bg-white/5 text-gray-400 hover:text-white rounded-lg transition-all border border-white/5"
                        title="Sửa"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-2 hover:bg-red-500/10 text-gray-400 hover:text-red-400 rounded-lg transition-all border border-white/5"
                        title="Xoá"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                disabled={currentPageToRender === 1}
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-all"
                title="Trang trước"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-9 h-9 rounded-xl text-xs font-bold transition-all ${
                    currentPageToRender === page
                      ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/25'
                      : 'bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                disabled={currentPageToRender === totalPages}
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-all"
                title="Trang sau"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#1a1d2e] border border-white/10 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="font-extrabold text-white text-base">
                {editingItem ? 'Cập Nhật Bắp Nước' : 'Thêm Mới Bắp Nước'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {/* Product Image Upload */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-gray-400 font-bold uppercase block">Hình ảnh sản phẩm:</label>
                <div className="flex gap-4 items-center">
                  <div className="w-20 h-20 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center overflow-hidden">
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <Image className="w-6 h-6 text-gray-700" />
                    )}
                  </div>
                  <div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1.5 px-3.5 py-2 border border-white/10 hover:bg-white/5 text-xs text-white font-bold rounded-xl transition-all"
                    >
                      <Upload className="w-4 h-4 text-violet-400" />
                      Tải ảnh lên
                    </button>
                    <p className="text-[9px] text-gray-500 mt-1">Chấp nhận JPG, PNG, WEBP...</p>
                  </div>
                </div>
              </div>

              {/* Name */}
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase block">Tên bắp nước:</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Combo Sweet 2"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase block">Mô tả sản phẩm:</label>
                <textarea
                  placeholder="Ví dụ: 1 bắp ngọt lớn + 1 nước ngọt 32oz..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500 resize-none"
                />
              </div>

              {/* Price */}
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase block">Giá tiền (đ):</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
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
                  Kích hoạt hiển thị cho khách hàng đặt mua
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
