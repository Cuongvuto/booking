import AuthLayout from '../../layouts/AuthLayout';
import RegisterForm from '../../features/auth/components/RegisterForm';

export default function RegisterPage() {
  return (
    <AuthLayout title="Tạo tài khoản mới">
      <RegisterForm />
    </AuthLayout>
  );
}