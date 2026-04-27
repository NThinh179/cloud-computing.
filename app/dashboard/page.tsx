'use client';
import { useEffect, useState } from 'react';
import { auth, db } from '@/lib/firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import Link from 'next/link';
import SubjectCard from '../components/SubjectCard';
import SubjectForm from '../components/SubjectForm';

interface Subject {
  id: string;
  name: string;
  teacher: string;
  teacherId: string;
  time: string;
  room: string;
  description: string;
  createdAt: string;
}

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [userData, setUserData] = useState<any>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (!user) {
        router.push('/auth/login');
      } else {
        setUser(user);
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setUserData(userDoc.data());
          await loadSubjects(user.uid, userDoc.data()?.role);
        }
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [router]);

  const loadSubjects = async (userId: string, role: string) => {
    try {
      const subjectsRef = collection(db, 'subjects');
      let q;
      
      if (role === 'teacher') {
        q = query(subjectsRef, where('teacherId', '==', userId));
      } else {
        q = query(subjectsRef);
      }
      
      const snapshot = await getDocs(q);
      const subjectsList = snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      } as Subject));
      setSubjects(subjectsList);
    } catch (error) {
      console.error("Lỗi load subjects:", error);
    }
  };

  const handleAddSubject = async (data: any) => {
    try {
      await addDoc(collection(db, 'subjects'), {
        name: data.name,
        teacher: data.teacher,
        teacherId: user?.uid,
        time: data.time,
        room: data.room,
        description: data.description,
        createdAt: new Date().toISOString(),
        status: 'active'
      });
      alert('Thêm môn học thành công!');
      await loadSubjects(user?.uid, userData?.role);
      setShowForm(false);
    } catch (error: any) {
      console.error("Lỗi thêm môn học:", error);
      alert('Lỗi: ' + (error.message || 'Thêm môn học thất bại'));
    }
  };

  const handleUpdateSubject = async (data: any) => {
    try {
      const subjectRef = doc(db, 'subjects', data.id);
      await updateDoc(subjectRef, {
        name: data.name,
        teacher: data.teacher,
        time: data.time,
        room: data.room,
        description: data.description
      });
      alert('Cập nhật thành công!');
      await loadSubjects(user?.uid, userData?.role);
      setShowForm(false);
      setEditingSubject(null);
    } catch (error: any) {
      alert('Lỗi: ' + (error.message || 'Cập nhật thất bại'));
    }
  };

  const handleDeleteSubject = async (id: string) => {
    if (confirm('Bạn có chắc muốn xóa môn học này?')) {
      try {
        await deleteDoc(doc(db, 'subjects', id));
        alert('Xóa thành công!');
        await loadSubjects(user?.uid, userData?.role);
      } catch (error: any) {
        alert('Lỗi: ' + (error.message || 'Xóa thất bại'));
      }
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/auth/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">⏳ Đang tải dữ liệu...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="text-3xl">🎓</div>
            <h1 className="text-xl md:text-2xl font-bold text-blue-600">Điểm Danh Sinh Viên</h1>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Nút Thống kê */}
            <Link
              href="/statistics"
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm flex items-center gap-2"
            >
              📊 Thống kê
            </Link>
            
            <div className="text-right">
              <p className="font-semibold text-gray-800">{userData?.name || user?.email}</p>
              <p className="text-xs text-gray-500">
                {userData?.role === 'teacher' ? '👨‍🏫 Giảng viên' : '📖 Sinh viên'}
              </p>
            </div>
            <button
              onClick={() => router.push('/profile')}
              className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center hover:bg-blue-200"
            >
              👤
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 text-sm"
            >
              Đăng xuất
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
          <h2 className="text-xl font-semibold text-gray-800">
            📚 {userData?.role === 'teacher' ? 'Môn học đang giảng dạy' : 'Danh sách môn học'}
          </h2>
          
          {userData?.role === 'teacher' && (
            <button
              onClick={() => {
                setEditingSubject(null);
                setShowForm(true);
              }}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm flex items-center gap-2"
            >
              ➕ Thêm môn học
            </button>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              id={subject.id}
              name={subject.name}
              teacher={subject.teacher}
              time={subject.time}
              room={subject.room}
              description={subject.description}
              role={userData?.role}
              onEdit={() => {
                setEditingSubject(subject);
                setShowForm(true);
              }}
              onDelete={() => handleDeleteSubject(subject.id)}
              onAttendance={(id) => router.push(`/attendance/${id}`)}
            />
          ))}
        </div>
        
        {subjects.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl border">
            <div className="text-6xl mb-4">📭</div>
            <p className="text-gray-500">Chưa có môn học nào</p>
            {userData?.role === 'teacher' && (
              <button
                onClick={() => setShowForm(true)}
                className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg"
              >
                + Thêm môn học đầu tiên
              </button>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-gray-400 text-sm border-t bg-white">
        Copyright © 2026 Phạm Ngọc Thịnh
      </footer>

      {/* Subject Form Modal */}
      {showForm && (
        <SubjectForm
          initialData={editingSubject || undefined}
          onSubmit={editingSubject ? handleUpdateSubject : handleAddSubject}
          onClose={() => {
            setShowForm(false);
            setEditingSubject(null);
          }}
        />
      )}
    </div>
  );
}