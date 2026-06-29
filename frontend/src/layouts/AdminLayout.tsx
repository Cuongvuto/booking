import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Film, LogOut, LayoutDashboard, Users, Ticket, MapPin, Calendar, MessageSquare, Percent, Utensils } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { toast } from 'react-toastify';

const navItems = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/movies', icon: Film, label: 'Phim' },
  { to: '/admin/theaters', icon: MapPin, label: 'Rạp chiếu' },
  { to: '/admin/showtimes', icon: Calendar, label: 'Lịch chiếu' },
  { to: '/admin/users', icon: Users, label: 'Người dùng' },
  { to: '/admin/bookings', icon: Ticket, label: 'Đặt vé' },
  { to: '/admin/coupons', icon: Percent, label: 'Khuyến mãi' },
  { to: '/admin/food-beverages', icon: Utensils, label: 'Bắp nước' },
  { to: '/admin/support', icon: MessageSquare, label: 'Hỗ trợ chat' },
];

export default function AdminLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Đã đăng xuất!');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-[#0c0d12] text-white selection:bg-violet-600/30 selection:text-white">
      {/* Sidebar */}
      <aside className="w-66 flex-shrink-0 flex flex-col bg-[#11131e]/85 border-r border-white/[0.04] backdrop-blur-md">
        {/* Logo */}
        <div className="px-6 py-5 border-b border-white/[0.04]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow-lg shadow-violet-500/20">
              <Film className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <p className="font-extrabold text-white text-sm tracking-wider leading-tight">CINEBOOK</p>
              <p className="text-[10px] text-violet-400/80 font-bold uppercase tracking-wider mt-0.5">Admin Area</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 relative group active:scale-98 ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600/15 to-purple-600/5 text-violet-300 border border-violet-500/20 shadow-[0_0_15px_rgba(124,58,237,0.07)]'
                    : 'text-gray-400 hover:bg-white/[0.02] hover:text-gray-100 border border-transparent'
                }`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0 transition-transform group-hover:scale-110 duration-200" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User info & logout */}
        <div className="px-3 py-4 border-t border-white/[0.04]">
          <div className="flex items-center gap-3 px-3 py-2.5 mb-2 rounded-xl bg-white/[0.03] border border-white/[0.04] shadow-inner">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center text-xs font-bold flex-shrink-0 shadow-md">
              {user?.email?.[0]?.toUpperCase() ?? 'A'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-gray-200 truncate">{user?.email ?? 'Admin'}</p>
              <p className="text-[10px] text-gray-400/80 font-semibold uppercase tracking-wider capitalize mt-0.5">{user?.role ?? 'admin'}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:bg-rose-500/10 hover:text-rose-400 transition-all border border-transparent hover:border-rose-500/20 active:scale-95"
          >
            <LogOut className="w-4 h-4" />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="px-8 py-4 border-b border-white/[0.04] bg-[#0c0d12]/75 backdrop-blur-md flex items-center justify-between flex-shrink-0 z-10 shadow-[0_2px_15px_rgba(0,0,0,0.15)]">
          <div>
            <h1 className="text-sm font-bold text-white tracking-wide">Quản Trị Hệ Thống</h1>
            <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider mt-0.5">CineBook — Control Panel</p>
          </div>
          <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wide">Hoạt Động</span>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-y-auto p-8 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-950/10 via-[#0c0d12] to-[#0c0d12] relative">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
