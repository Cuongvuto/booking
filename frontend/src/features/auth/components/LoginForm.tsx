import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuthStore } from '../../../store/useAuthStore';
import axiosClient from '../../../api/axiosClient';

// 1. Định nghĩa Rule Zod
const loginSchema = z.object({
  email: z.string().email({ message: 'Email không đúng định dạng!' }),
  password: z.string().min(3, { message: 'Mật khẩu phải từ 3 ký tự trở lên!' }),
});

type LoginFormInputs = z.infer<typeof loginSchema>;

export default function LoginForm() {
  const navigate = useNavigate();
  const setLoginInfo = useAuthStore((state) => state.login);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
  });

  // 2. Xử lý Submit API
  const onSubmit = async (data: LoginFormInputs) => {
    try {
      const response = await axiosClient.post('/auth/login', data);
      const { access_token } = response.data;

      // Gọi profile để lấy role
      const profileRes = await axiosClient.get('/users/profile', {
        headers: { Authorization: `Bearer ${access_token}` }
      });

      // Lưu trạng thái vào Zustand
      setLoginInfo(profileRes.data, access_token);
      toast.success('Đăng nhập thành công!');
      
      // Điều hướng dựa theo role
      navigate(profileRes.data.role === 'admin' ? '/admin/dashboard' : '/');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Email hoặc mật khẩu không đúng!');
    }
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Email</label>
          <input
            {...register('email')}
            type="email"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 hover:bg-white/10 transition-all"
            placeholder="admin@booking.com"
          />
          {errors.email && <p className="text-rose-500 text-xs mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Mật khẩu</label>
          <input
            {...register('password')}
            type="password"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 hover:bg-white/10 transition-all"
            placeholder="••••••••"
          />
          {errors.password && <p className="text-rose-500 text-xs mt-1">{errors.password.message}</p>}
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-bold text-sm transition-all shadow-md shadow-violet-600/15 hover:shadow-violet-600/25 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none flex justify-center items-center gap-2"
      >
        {isSubmitting ? 'Đang xử lý...' : 'Đăng nhập'}
      </button>

      <div className="text-xs text-center text-gray-500">
        Chưa có tài khoản?{' '}
        <Link to="/register" className="font-semibold text-violet-400 hover:text-violet-300 transition-colors">
          Đăng ký ngay
        </Link>
      </div>
    </form>
  );
}