'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        router.push('/dashboard');
      } else {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">⏳ Đang tải...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16 md:py-24 text-center">
        <div className="text-6xl md:text-7xl mb-6">🎓</div>
        <h1 className="text-4xl md:text-6xl font-bold text-blue-600 mb-4">
          Hệ Thống Điểm Danh Sinh Viên
        </h1>
        <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Giải pháp điểm danh thông minh, realtime, giúp quản lý chuyên cần hiệu quả
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            href="/auth/login"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition shadow-md"
          >
            🔐 Đăng nhập
          </Link>
        </div>
      </div>

      {/* Features Section - Chỉ còn 2 tính năng */}
      <div className="bg-white py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">
            Tính năng nổi bật
          </h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Card 1: Điểm danh Realtime */}
            <div className="text-center p-6 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 shadow-md hover:shadow-lg transition-all hover:-translate-y-1">
              <div className="text-5xl mb-4">⚡</div>
              <h3 className="text-xl font-bold text-blue-700 mb-2">Điểm danh Realtime</h3>
              <p className="text-gray-700 leading-relaxed">
                Cập nhật trạng thái ngay lập tức khi sinh viên điểm danh
              </p>
            </div>
            
            {/* Card 2: Thống kê chi tiết */}
            <div className="text-center p-6 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 shadow-md hover:shadow-lg transition-all hover:-translate-y-1">
              <div className="text-5xl mb-4">📊</div>
              <h3 className="text-xl font-bold text-blue-700 mb-2">Thống kê chi tiết</h3>
              <p className="text-gray-700 leading-relaxed">
                Báo cáo tỷ lệ chuyên cần theo tuần/tháng/học kỳ
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center py-6 text-gray-400 text-sm border-t bg-white">
        Copyright © 2026 Phạm Ngọc Thịnh
      </footer>
    </div>
  );
}