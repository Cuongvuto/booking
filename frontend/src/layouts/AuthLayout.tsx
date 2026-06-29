import type { ReactNode } from 'react';
import { Film, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
}

export default function AuthLayout({ children, title }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-950/20 via-[#0b0c10] to-[#050608] py-12 px-4 sm:px-6 lg:px-8 text-[#c5c6c7] selection:bg-violet-600/30 selection:text-white">
      <div className="max-w-md w-full space-y-6 bg-[#1a1d2e]/30 border border-white/5 backdrop-blur-md p-10 rounded-3xl shadow-2xl relative overflow-hidden transition-all duration-300 hover:border-violet-500/20">
        
        {/* Back to Home Link */}
        <Link 
          to="/" 
          className="absolute top-6 left-6 flex items-center gap-1.5 text-xs text-gray-500 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Về trang chủ
        </Link>

        <div className="flex flex-col items-center pt-4">
          {/* Logo */}
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow-lg shadow-violet-500/20 mb-3">
            <Film className="w-6 h-6 text-white" />
          </div>
          
          <h2 className="text-center text-2xl font-black text-white tracking-wide bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-violet-400">
            {title}
          </h2>
        </div>

        {/* Form Content */}
        {children}
      </div>
    </div>
  );
}