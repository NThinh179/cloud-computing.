'use client';
import { useEffect, useState } from 'react';
import { auth, db } from '@/lib/firebase';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface Subject {
  id: string;
  name: string;
}

interface AttendanceRecord {
  id: string;
  studentId: string;
  subjectId: string;
  status: string;
  date: string;
}

interface Student {
  id: string;
  name: string;
  email: string;
}

export default function StatisticsPage() {
  const [user, setUser] = useState<any>(null);
  const [userData, setUserData] = useState<any>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (!user) {
        router.push('/auth/login');
      } else {
        setUser(user);
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        setUserData(userDoc.data());
        await loadData();
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [router]);

  const loadData = async () => {
    try {
      const subjectsRef = collection(db, 'subjects');
      const subjectsSnapshot = await getDocs(subjectsRef);
      const subjectsList = subjectsSnapshot.docs.map(doc => ({ id: doc.id, name: doc.data().name }));
      setSubjects(subjectsList);

      const studentsRef = collection(db, 'users');
      const studentsQuery = query(studentsRef, where('role', '==', 'student'));
      const studentsSnapshot = await getDocs(studentsQuery);
      const studentsList = studentsSnapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().name,
        email: doc.data().email
      }));
      setStudents(studentsList);

      const attendanceRef = collection(db, 'attendance');
      const attendanceSnapshot = await getDocs(attendanceRef);
      const records = attendanceSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AttendanceRecord));
      setAttendanceRecords(records);
    } catch (error) {
      console.error("Lỗi load dữ liệu:", error);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/auth/login');
  };

  const getFilteredRecords = () => {
    let records = attendanceRecords;
    if (selectedSubject !== 'all') {
      records = records.filter(r => r.subjectId === selectedSubject);
    }
    if (selectedMonth) {
      records = records.filter(r => r.date.startsWith(selectedMonth));
    }
    return records;
  };

  const getStatusStatistics = () => {
    const records = getFilteredRecords();
    const present = records.filter(r => r.status === 'present').length;
    const late = records.filter(r => r.status === 'late').length;
    const absent = records.filter(r => r.status === 'absent').length;
    const total = records.length || 1;
    return [
      { name: 'Có mặt', value: present, color: '#10b981', percent: Math.round((present / total) * 100) },
      { name: 'Đi muộn', value: late, color: '#f59e0b', percent: Math.round((late / total) * 100) },
      { name: 'Vắng mặt', value: absent, color: '#ef4444', percent: Math.round((absent / total) * 100) }
    ];
  };

  const getStudentStatistics = () => {
    const records = getFilteredRecords();
    return students.map(student => {
      const studentRecords = records.filter(r => r.studentId === student.id);
      const total = studentRecords.length || 1;
      const present = studentRecords.filter(r => r.status === 'present').length;
      const late = studentRecords.filter(r => r.status === 'late').length;
      const absent = studentRecords.filter(r => r.status === 'absent').length;
      return {
        name: student.name,
        present,
        late,
        absent,
        attendanceRate: Math.round((present / total) * 100)
      };
    }).sort((a, b) => b.attendanceRate - a.attendanceRate);
  };

  const getDailyStatistics = () => {
    const records = getFilteredRecords();
    const dailyMap = new Map();
    records.forEach(record => {
      const date = record.date;
      if (!dailyMap.has(date)) {
        dailyMap.set(date, { date, present: 0, late: 0, absent: 0 });
      }
      const stats = dailyMap.get(date);
      if (record.status === 'present') stats.present++;
      else if (record.status === 'late') stats.late++;
      else stats.absent++;
    });
    return Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date)).slice(-7);
  };

  const getOverview = () => {
    const records = getFilteredRecords();
    const total = records.length;
    const present = records.filter(r => r.status === 'present').length;
    const late = records.filter(r => r.status === 'late').length;
    const absent = records.filter(r => r.status === 'absent').length;
    return { total, present, late, absent };
  };

  const overview = getOverview();
  const statusStats = getStatusStatistics();
  const studentStats = getStudentStatistics();
  const dailyStats = getDailyStatistics();

  const getMonthDisplay = () => {
    if (!selectedMonth) return '';
    const [year, month] = selectedMonth.split('-');
    const monthNames = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
    return `${monthNames[parseInt(month) - 1]} ${year}`;
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">⏳ Đang tải dữ liệu...</div>;
  }

  const CustomPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = outerRadius * 1.1;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    
    return (
      <text x={x} y={y} fill="#374151" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" className="text-sm font-medium">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <header className="bg-white shadow-sm border-b border-blue-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button onClick={() => router.push('/dashboard')} className="text-blue-600 hover:text-blue-700">← Quay lại</button>
            <h1 className="text-xl font-bold text-blue-600">📊 Thống kê chuyên cần</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-700">{userData?.name}</span>
            <button onClick={handleLogout} className="px-3 py-1 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600">Đăng xuất</button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-md p-5 mb-6 border border-blue-100">
          <div className="flex flex-wrap gap-6 items-end">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">📚 Môn học</label>
              <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-800">
                <option value="all">Tất cả môn học</option>
                {subjects.map(subject => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">📅 Tháng</label>
              <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-800" />
            </div>
            <div className="text-sm text-gray-500 bg-blue-50 px-4 py-2 rounded-lg">
              📍 {selectedSubject === 'all' ? 'Tất cả môn' : subjects.find(s => s.id === selectedSubject)?.name} - {getMonthDisplay()}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-6">
          <div className="bg-white rounded-xl shadow-md p-5 text-center border-l-4 border-blue-500"><div className="text-4xl mb-2">📚</div><div className="text-3xl font-bold text-blue-600">{overview.total}</div><p className="text-gray-600 text-sm mt-1">Tổng số buổi</p></div>
          <div className="bg-white rounded-xl shadow-md p-5 text-center border-l-4 border-green-500"><div className="text-4xl mb-2">✅</div><div className="text-3xl font-bold text-green-600">{overview.present}</div><p className="text-gray-600 text-sm mt-1">Có mặt</p></div>
          <div className="bg-white rounded-xl shadow-md p-5 text-center border-l-4 border-yellow-500"><div className="text-4xl mb-2">⏰</div><div className="text-3xl font-bold text-yellow-600">{overview.late}</div><p className="text-gray-600 text-sm mt-1">Đi muộn</p></div>
          <div className="bg-white rounded-xl shadow-md p-5 text-center border-l-4 border-red-500"><div className="text-4xl mb-2">❌</div><div className="text-3xl font-bold text-red-600">{overview.absent}</div><p className="text-gray-600 text-sm mt-1">Vắng mặt</p></div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 mb-6 border border-blue-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4">📊 Tỷ lệ điểm danh</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusStats} cx="50%" cy="50%" labelLine={true} label={CustomPieLabel} outerRadius={80} dataKey="value">
                  {statusStats.map((entry, idx) => <Cell key={idx} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(value, name, props) => [`${value} lượt`, props.payload.name]} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {dailyStats.length > 0 && (
          <div className="bg-white rounded-xl shadow-md p-6 mb-6 border border-blue-100">
            <h2 className="text-lg font-bold text-gray-800 mb-4">📈 Xu hướng điểm danh 7 ngày gần nhất</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fill: '#6b7280' }} />
                  <YAxis tick={{ fill: '#6b7280' }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="present" name="✅ Có mặt" fill="#10b981" />
                  <Bar dataKey="late" name="⏰ Đi muộn" fill="#f59e0b" />
                  <Bar dataKey="absent" name="❌ Vắng mặt" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-blue-100">
          <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-4"><h2 className="text-white font-semibold text-lg">🏆 Bảng xếp hạng chuyên cần sinh viên</h2></div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b"><tr><th className="px-6 py-3 text-left">STT</th><th className="px-6 py-3 text-left">Họ tên</th><th className="px-6 py-3 text-center">✅ Có mặt</th><th className="px-6 py-3 text-center">⏰ Đi muộn</th><th className="px-6 py-3 text-center">❌ Vắng</th><th className="px-6 py-3 text-center">📊 Tỷ lệ</th></tr></thead>
              <tbody className="divide-y divide-gray-100">
                {studentStats.map((student, idx) => (
                  <tr key={idx} className="hover:bg-blue-50">
                    <td className="px-6 py-4">{idx + 1}{idx === 0 && ' 🥇'}{idx === 1 && ' 🥈'}{idx === 2 && ' 🥉'}</td>
                    <td className="px-6 py-4 font-medium text-gray-800">{student.name}</td>
                    <td className="px-6 py-4 text-center text-green-600 font-semibold">{student.present}</td>
                    <td className="px-6 py-4 text-center text-yellow-600 font-semibold">{student.late}</td>
                    <td className="px-6 py-4 text-center text-red-600 font-semibold">{student.absent}</td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center gap-2 justify-center">
                        <div className="w-20 bg-gray-200 rounded-full h-2.5"><div className="bg-green-500 rounded-full h-2.5" style={{ width: `${student.attendanceRate}%` }}></div></div>
                        <span className="text-sm font-bold text-gray-700">{student.attendanceRate}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
      <footer className="text-center py-6 text-gray-400 text-sm border-t bg-white">Copyright © 2026 Phạm Ngọc Thịnh</footer>
    </div>
  );
}