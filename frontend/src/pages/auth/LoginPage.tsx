import AuthLayout from '../../layouts/AuthLayout';
import LoginForm from '../../features/auth/components/LoginForm';

export default function LoginPage() {
  return (
    <AuthLayout title="Đăng nhập Hệ thống">
      <LoginForm />
    </AuthLayout>
  );
}