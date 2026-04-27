'use client';
import { useEffect, useState } from 'react';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [userData, setUserData] = useState<any>(null);
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (!user) {
        router.push('/auth/login');
      } else {
        setUser(user);
        setName(user.displayName || '');
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setUserData(userDoc.data());
        }
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [router]);

  const handleUpdateProfile = async () => {
    try {
      if (user) {
        await updateProfile(user, { displayName: name });
        await updateDoc(doc(db, 'users', user.uid), { name });
        alert('Cập nhật thông tin thành công!');
        setEditing(false);
        // Refresh user data
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setUserData(userDoc.data());
        }
      }
    } catch (error) {
      alert('Cập nhật thất bại');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/auth/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">⏳ Đang tải...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b px-4 py-4">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <button 
            onClick={() => router.push('/dashboard')} 
            className="text-blue-600 hover:text-blue-700 flex items-center gap-2"
          >
            ← Quay lại Dashboard
          </button>
          <h1 className="text-xl font-bold text-blue-600">Hồ sơ cá nhân</h1>
          <button 
            onClick={handleLogout} 
            className="text-red-500 hover:text-red-600 text-sm"
          >
            Đăng xuất
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          {/* Banner */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 h-32"></div>
          
          {/* Avatar */}
          <div className="flex justify-center -mt-12 mb-4">
            <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center text-4xl border-4 border-white shadow">
              👤
            </div>
          </div>
          
          {/* Info */}
          <div className="px-6 pb-6">
            {editing ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Họ và tên
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Vai trò
                  </label>
                  <input
                    type="text"
                    value={userData?.role === 'teacher' ? 'Giảng viên' : 'Sinh viên'}
                    disabled
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-500"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleUpdateProfile}
                    className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    Lưu thay đổi
                  </button>
                  <button
                    onClick={() => {
                      setEditing(false);
                      setName(userData?.name || user?.displayName);
                    }}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition"
                  >
                    Hủy
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-800">{userData?.name || user?.displayName}</h2>
                <p className="text-gray-500 mt-1">{user?.email}</p>
                <div className="inline-block mt-2 px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-sm">
                  {userData?.role === 'teacher' ? '👨‍🏫 Giảng viên' : '📖 Sinh viên'}
                </div>
                
                <div className="mt-6 pt-6 border-t">
                  <h3 className="text-lg font-semibold text-gray-700 mb-3">Thông tin tài khoản</h3>
                  <div className="space-y-2 text-left">
                    <p className="text-sm">
                      <span className="font-medium text-gray-600">Ngày tạo:</span>{' '}
                      {userData?.createdAt ? new Date(userData.createdAt).toLocaleDateString('vi-VN') : 'Chưa có'}
                    </p>
                    <p className="text-sm">
                      <span className="font-medium text-gray-600">UID:</span>{' '}
                      <span className="text-xs text-gray-400">{user?.uid}</span>
                    </p>
                  </div>
                </div>
                
                <button
                  onClick={() => setEditing(true)}
                  className="mt-6 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
                >
                  ✏️ Chỉnh sửa hồ sơ
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-gray-400 text-sm border-t bg-white mt-8">
        Copyright © 2026 Phạm Ngọc Thịnh
      </footer>
    </div>
  );
}