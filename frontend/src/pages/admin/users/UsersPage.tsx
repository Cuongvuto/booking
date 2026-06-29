import { useUsers } from '../../../features/auth/hooks/useUserQueries';
import { Users, Shield, User as UserIcon, Calendar, Mail } from 'lucide-react';

export default function UsersPage() {
  const { data: users = [], isLoading, isError } = useUsers();

  const getRoleBadge = (role: string) => {
    switch (role?.toLowerCase()) {
      case 'admin':
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <Shield className="w-3 h-3" />
            Admin
          </span>
        );
      case 'staff':
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-violet-500/10 text-violet-400 border border-violet-500/20">
            <Shield className="w-3 h-3" />
            Nhân viên
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <UserIcon className="w-3 h-3" />
            Khách hàng
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <Users className="w-6 h-6 text-violet-400" />
          Quản Lý Người Dùng
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Xem danh sách tài khoản đã đăng ký trong hệ thống CineBook
        </p>
      </div>

      {isLoading && (
        <div className="text-center py-10 text-gray-400">
          ⏳ Đang tải danh sách người dùng...
        </div>
      )}

      {isError && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          ⚠️ Không thể tải danh sách người dùng. Đảm bảo bạn có quyền truy cập Admin.
        </div>
      )}

      {!isLoading && users.length === 0 && (
        <div className="text-center py-12 rounded-2xl bg-[#1a1d2e] border border-white/10 text-gray-400">
          📭 Chưa có người dùng nào.
        </div>
      )}

      {users.length > 0 && (
        <div className="rounded-2xl bg-[#1a1d2e] border border-white/10 overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  <th className="px-6 py-4">ID Người Dùng</th>
                  <th className="px-6 py-4">Tài Khoản Email</th>
                  <th className="px-6 py-4">Vai Trò (Role)</th>
                  <th className="px-6 py-4">Ngày Đăng Ký</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-gray-500 select-all">
                      {u.id}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-500" />
                        <span className="font-semibold text-white">{u.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getRoleBadge(u.role)}
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-400 flex items-center gap-1.5 mt-4">
                      <Calendar className="w-3.5 h-3.5 text-violet-400" />
                      {u.createdAt || u.created_at ? new Date(u.createdAt || u.created_at).toLocaleString('vi-VN') : 'N/A'}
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
