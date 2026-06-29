import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import axiosClient from '../../../api/axiosClient';

// 1. Định nghĩa Rule Zod (Có check khớp mật khẩu)
const registerSchema = z.object({
  email: z.string().email({ message: 'Email không đúng định dạng!' }),
  password: z.string().min(6, { message: 'Mật khẩu phải từ 6 ký tự trở lên!' }),
  confirmPassword: z.string(),
  birthDate: z.string().min(1, { message: 'Vui lòng chọn ngày sinh!' }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Mật khẩu xác nhận không khớp!",
  path: ["confirmPassword"], // Chỉ định lỗi sẽ hiển thị ở field nào
});

type RegisterFormInputs = z.infer<typeof registerSchema>;

export default function RegisterForm() {
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterFormInputs>({
    resolver: zodResolver(registerSchema),
  });

  // 2. Xử lý Submit API
  const onSubmit = async (data: RegisterFormInputs) => {
    try {
      // Lưu ý: Tùy thuộc vào backend của bạn, endpoint có thể là '/auth/register' hoặc '/users'
      // Ở đây tôi dùng '/users' dựa theo cái UsersService.create() bạn đã làm trước đó
      await axiosClient.post('/auth/register', {
        email: data.email,
        password: data.password,
        birthDate: data.birthDate,
        role: 'client' // Mặc định tài khoản đăng ký mới là khách hàng
      });

      toast.success('Đăng ký thành công! Vui lòng đăng nhập.');
      navigate('/login'); // Đẩy về trang đăng nhập
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Đăng ký thất bại, email có thể đã tồn tại!');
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
            placeholder="nguyenvana@gmail.com"
          />
          {errors.email && <p className="text-rose-500 text-xs mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Ngày sinh</label>
          <input
            {...register('birthDate')}
            type="date"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 hover:bg-white/10 transition-all cursor-pointer"
          />
          {errors.birthDate && <p className="text-rose-500 text-xs mt-1">{errors.birthDate.message}</p>}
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

        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Xác nhận mật khẩu</label>
          <input
            {...register('confirmPassword')}
            type="password"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 hover:bg-white/10 transition-all"
            placeholder="••••••••"
          />
          {errors.confirmPassword && <p className="text-rose-500 text-xs mt-1">{errors.confirmPassword.message}</p>}
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-bold text-sm transition-all shadow-md shadow-violet-600/15 hover:shadow-violet-600/25 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none flex justify-center items-center gap-2"
      >
        {isSubmitting ? 'Đang tạo tài khoản...' : 'Đăng ký'}
      </button>

      <div className="text-xs text-center text-gray-500">
        Đã có tài khoản?{' '}
        <Link to="/login" className="font-semibold text-violet-400 hover:text-violet-300 transition-colors">
          Đăng nhập
        </Link>
      </div>
    </form>
  );
}