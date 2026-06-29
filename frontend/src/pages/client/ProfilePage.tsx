import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { User as UserIcon, Calendar, Mail, ShieldCheck, Save, ArrowLeft, Ticket } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axiosClient from '../../api/axiosClient';

export default function ProfilePage() {
  const { user, isAuthenticated, updateUser } = useAuthStore();
  const navigate = useNavigate();

  const [birthDate, setBirthDate] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Redirect if not logged in
  useEffect(() => {
    if (!isAuthenticated) {
      toast.warn('Vui lòng đăng nhập để xem hồ sơ cá nhân.');
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // Load existing user details
  useEffect(() => {
    if (user) {
      if (user.birthDate) {
        // Format YYYY-MM-DD for date input
        const date = new Date(user.birthDate);
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        setBirthDate(`${yyyy}-${mm}-${dd}`);
      }
      setAvatarUrl(user.avatar_url || '');
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!birthDate) {
      toast.warn('Vui lòng điền ngày sinh.');
      return;
    }

    setIsSaving(true);
    try {
      const response = await axiosClient.put('/users/profile', {
        birthDate,
        avatar_url: avatarUrl || null,
      });

      // Update state in Zustand store
      updateUser({
        birthDate: response.data.birthDate,
        avatar_url: response.data.avatar_url,
      });

      toast.success('Cập nhật hồ sơ thành công!');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Có lỗi xảy ra khi cập nhật hồ sơ.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) return null;

  // Format Display Birth Date
  const displayBirthDate = user.birthDate
    ? new Date(user.birthDate).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : 'Chưa cập nhật';

  // Calculate age
  let displayAge = 'N/A';
  if (user.birthDate) {
    const birth = new Date(user.birthDate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    displayAge = `${age} tuổi`;
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Header section */}
      <div className="flex items-center gap-3">
        <Link
          to="/"
          className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white transition-colors active:scale-95"
          title="Về Trang chủ"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-3">
            <UserIcon className="w-6 h-6 text-violet-400" />
            Hồ Sơ Cá Nhân
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Quản lý thông tin tài khoản và cập nhật ngày sinh để mua vé xem phim
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Visual Profile Card */}
        <div className="lg:col-span-1">
          <div className="bg-[#1a1d2e]/40 border border-white/5 rounded-3xl p-6 flex flex-col items-center text-center shadow-xl space-y-6">
            {/* Avatar block */}
            <div className="relative group">
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-violet-600 to-purple-600 border border-violet-500/30 flex items-center justify-center text-white font-black text-3xl shadow-lg shadow-violet-500/20 uppercase">
                {user.email.charAt(0)}
              </div>
              <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-500 border border-[#0d0f1a] shadow-sm" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-white leading-tight">
                {user.email.split('@')[0]}
              </h3>
              <p className="text-xs text-gray-500 mt-1">{user.email}</p>
            </div>

            <div className="w-full h-px bg-white/5" />

            <div className="w-full space-y-3.5 text-xs text-gray-400 text-left">
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Vai trò:</span>
                <span className="px-2 py-0.5 rounded bg-violet-500/10 text-violet-300 border border-violet-500/10 font-bold capitalize">
                  {user.role === 'admin' ? 'Quản trị viên' : user.role === 'staff' ? 'Nhân viên' : 'Khách hàng'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Tuổi hiện tại:</span>
                <span className="text-white font-semibold">{displayAge}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Ngày sinh:</span>
                <span className="text-white font-semibold">{displayBirthDate}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Trạng thái:</span>
                <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Đang hoạt động
                </span>
              </div>
            </div>

            <Link
              to="/my-bookings"
              className="w-full py-2.5 px-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white font-semibold text-xs transition-all flex items-center justify-center gap-1.5 active:scale-95"
            >
              <Ticket className="w-3.5 h-3.5 text-violet-400" />
              Lịch sử đặt vé của tôi
            </Link>
          </div>
        </div>

        {/* Right Column: Update Details Form */}
        <div className="lg:col-span-2">
          <form
            onSubmit={handleSubmit}
            className="bg-[#1a1d2e]/40 border border-white/5 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6"
          >
            <h3 className="text-lg font-bold text-white border-b border-white/5 pb-4">
              Cập Nhật Thông Tin Hồ Sơ
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Email (Disabled) */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-violet-400" />
                  Địa chỉ Email (Cố định)
                </label>
                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="w-full bg-white/5 border border-white/5 text-gray-500 text-sm rounded-xl px-4 py-3 cursor-not-allowed"
                />
              </div>

              {/* Birth Date */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-violet-400" />
                  Ngày sinh của bạn
                </label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  required
                  disabled={!!user.birthDate}
                  className={`w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 hover:bg-white/10 transition-all ${
                    user.birthDate ? 'cursor-not-allowed text-gray-400 border-white/5' : 'cursor-pointer'
                  }`}
                />
                <p className="text-[10px] text-gray-500">
                  {user.birthDate 
                    ? '🔒 Ngày sinh không thể thay đổi sau khi đã thiết lập để bảo đảm tính hợp lệ khi mua vé xem phim.' 
                    : '⚠️ Ngày sinh được dùng để xác định độ tuổi hợp lệ khi bạn tiến hành mua vé xem phim.'}
                </p>
              </div>
            </div>

            {!user.birthDate && (
              <div className="border-t border-white/5 pt-6 flex justify-end">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs transition-all shadow-lg shadow-violet-500/20 active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  {isSaving ? 'Đang lưu...' : 'Lưu Thay Đổi'}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
