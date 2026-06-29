import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Film, LogOut, Ticket, User as UserIcon, ShieldAlert } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { toast } from 'react-toastify';
import SupportChat from '../components/SupportChat';

export default function ClientLayout() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    toast.success('Đã đăng xuất thành công!');
    navigate('/');
  };

  const isLoggedIn = isAuthenticated && !!user;
  const isAdmin = isLoggedIn && (user.role === 'admin' || user.role === 'staff');
  const isActiveLink = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen flex flex-col bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-950/20 via-[#0b0c10] to-[#050608] text-[#c5c6c7] selection:bg-violet-600/30 selection:text-white">
      {/* Frosted Glass Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#0b0c10]/70 backdrop-blur-md border-b border-white/5 shadow-[0_4px_30px_rgba(0,0,0,0.4)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-white hover:text-violet-400 transition-colors group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow-lg shadow-violet-500/20 group-hover:scale-105 transition-transform duration-200">
              <Film className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-lg tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-violet-400 group-hover:to-violet-300">CINEBOOK</span>
          </Link>

          {/* Links and User Actions */}
          <nav className="flex items-center gap-6">
            <Link
              to="/"
              className={`text-sm font-semibold transition-colors relative py-1 active:scale-95 duration-200 ${
                isActiveLink('/') ? 'text-violet-400 font-bold' : 'text-gray-300 hover:text-white'
              }`}
            >
              Trang Chủ
              {isActiveLink('/') && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-500 to-purple-500 rounded-full shadow-[0_0_8px_rgba(139,92,246,0.6)]" />
              )}
            </Link>

            <Link
              to="/schedule"
              className={`text-sm font-semibold transition-colors relative py-1 active:scale-95 duration-200 ${
                isActiveLink('/schedule') ? 'text-violet-400 font-bold' : 'text-gray-300 hover:text-white'
              }`}
            >
              Lịch Chiếu
              {isActiveLink('/schedule') && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-500 to-purple-500 rounded-full shadow-[0_0_8px_rgba(139,92,246,0.6)]" />
              )}
            </Link>

            <Link
              to="/theaters"
              className={`text-sm font-semibold transition-colors relative py-1 active:scale-95 duration-200 ${
                isActiveLink('/theaters') ? 'text-violet-400 font-bold' : 'text-gray-300 hover:text-white'
              }`}
            >
              Rạp Chiếu
              {isActiveLink('/theaters') && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-500 to-purple-500 rounded-full shadow-[0_0_8px_rgba(139,92,246,0.6)]" />
              )}
            </Link>

            <Link
              to="/prices"
              className={`text-sm font-semibold transition-colors relative py-1 active:scale-95 duration-200 ${
                isActiveLink('/prices') ? 'text-violet-400 font-bold' : 'text-gray-300 hover:text-white'
              }`}
            >
              Giá Vé
              {isActiveLink('/prices') && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-500 to-purple-500 rounded-full shadow-[0_0_8px_rgba(139,92,246,0.6)]" />
              )}
            </Link>

            {isLoggedIn ? (
              <>
                <Link
                  to="/my-bookings"
                  className={`text-sm font-semibold transition-colors relative py-1 flex items-center gap-1.5 active:scale-95 duration-200 ${
                    isActiveLink('/my-bookings') ? 'text-violet-400 font-bold' : 'text-gray-300 hover:text-white'
                  }`}
                >
                  <Ticket className="w-4 h-4 text-violet-400" />
                  Vé Của Tôi
                  {isActiveLink('/my-bookings') && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-500 to-purple-500 rounded-full shadow-[0_0_8px_rgba(139,92,246,0.6)]" />
                  )}
                </Link>

                {isAdmin && (
                  <Link
                    to="/admin"
                    className="text-sm font-semibold text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1.5 py-1 active:scale-95 duration-200"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    Quản Trị
                  </Link>
                )}

                <div className="h-5 w-px bg-white/10" />

                <div className="flex items-center gap-4">
                  <Link
                    to="/profile"
                    className="flex items-center gap-2.5 bg-white/5 border border-white/10 px-3.5 py-1.5 rounded-xl shadow-inner backdrop-blur-md hover:bg-white/10 hover:border-violet-500/30 transition-all active:scale-95 cursor-pointer"
                  >
                    <div className="w-5 h-5 rounded-full bg-violet-600/30 flex items-center justify-center text-violet-400 font-bold text-xs uppercase shadow-sm">
                      {user.email.charAt(0)}
                    </div>
                    <span className="text-xs font-semibold text-white max-w-[120px] truncate">
                      {user.email.split('@')[0]}
                    </span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="p-2 rounded-xl text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all border border-transparent hover:border-rose-500/20 active:scale-90"
                    title="Đăng xuất"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="h-5 w-px bg-white/10" />
                <Link
                  to="/login"
                  className="text-xs font-semibold px-4 py-2 rounded-xl border border-white/10 text-white hover:bg-white/5 transition-all duration-200 active:scale-95"
                >
                  Đăng Nhập
                </Link>
                <Link
                  to="/register"
                  className="text-xs font-semibold px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white transition-all duration-200 shadow-md shadow-violet-600/15 active:scale-95"
                >
                  Đăng Ký
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      {/* Premium Footer */}
      <footer className="bg-gradient-to-b from-transparent to-black/60 border-t border-white/5 pt-16 pb-12 text-[#c5c6c7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            {/* Col 1: Brand details */}
            <div className="md:col-span-2 space-y-4">
              <Link to="/" className="flex items-center gap-2 text-white">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow-lg shadow-violet-500/20">
                  <Film className="w-5 h-5 text-white" />
                </div>
                <span className="font-extrabold text-lg tracking-wider">CINEBOOK</span>
              </Link>
              <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
                CineBook là hệ thống đặt vé xem phim trực tuyến hiện đại bậc nhất. Chúng tôi cam kết mang tới trải nghiệm giải trí điện ảnh tuyệt vời và tiện lợi nhất cho bạn.
              </p>
              {/* Social links */}
              <div className="flex items-center gap-3 pt-2">
                <a href="#" className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-violet-400 hover:bg-violet-500/15 hover:border-violet-500/30 transition-all font-bold text-sm">
                  F
                </a>
                <a href="#" className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-violet-400 hover:bg-violet-500/15 hover:border-violet-500/30 transition-all font-bold text-sm">
                  I
                </a>
                <a href="#" className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-violet-400 hover:bg-violet-500/15 hover:border-violet-500/30 transition-all font-bold text-sm">
                  Y
                </a>
                <a href="#" className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-violet-400 hover:bg-violet-500/15 hover:border-violet-500/30 transition-all font-bold text-sm">
                  T
                </a>
              </div>
            </div>

            {/* Col 2: Quick links */}
            <div className="space-y-4">
              <h4 className="text-white text-sm font-bold uppercase tracking-wider">Khám phá</h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/" className="text-gray-400 hover:text-white transition-colors">Trang Chủ</Link>
                </li>
                <li>
                  <Link to="/schedule" className="text-gray-400 hover:text-white transition-colors">Lịch Chiếu</Link>
                </li>
                <li>
                  <Link to="/theaters" className="text-gray-400 hover:text-white transition-colors">Danh Sách Rạp</Link>
                </li>
                <li>
                  <Link to="/prices" className="text-gray-400 hover:text-white transition-colors">Bảng Giá Vé</Link>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white transition-colors">Tin Tức Điện Ảnh</a>
                </li>
              </ul>
            </div>

            {/* Col 3: Support info */}
            <div className="space-y-4">
              <h4 className="text-white text-sm font-bold uppercase tracking-wider">Hỗ trợ</h4>
              <ul className="space-y-2.5 text-sm text-gray-400">
                <li>Hotline: <span className="text-white font-medium">1900 6000</span></li>
                <li>Email: <span className="text-white font-medium">support@cinebook.com</span></li>
                <li>Giờ làm việc: <span className="text-white font-medium">8:00 - 22:00</span></li>
                <li>Địa chỉ: Quận 1, TP. Hồ Chí Minh</li>
              </ul>
            </div>
          </div>

          {/* Bottom section */}
          <div className="border-t border-white/5 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500">
            <p>© {new Date().getFullYear()} CineBook Inc. Bảo lưu mọi quyền.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-gray-300 transition-colors">Điều khoản sử dụng</a>
              <a href="#" className="hover:text-gray-300 transition-colors">Chính sách bảo mật</a>
            </div>
          </div>
        </div>
      </footer>
      <SupportChat />
    </div>
  );
}
