'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, getDocs, addDoc, updateDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';

interface Subject {
  id: string;
  name: string;
  teacher: string;
  time: string;
  room: string;
  description: string;
}

interface Student {
  id: string;
  name: string;
  email: string;
}

interface AttendanceRecord {
  id: string;
  studentId: string;
  status: 'present' | 'absent' | 'late';
  date: string;
}

interface Complaint {
  id: string;
  studentId: string;
  studentName: string;
  subjectId: string;
  subjectName: string;
  attendanceId: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  teacherResponse?: string;
  createdAt: string;
}

export default function AttendancePage() {
  const { id } = useParams();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [userData, setUserData] = useState<any>(null);
  const [subject, setSubject] = useState<Subject | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [todayDate, setTodayDate] = useState('');
  const [showComplaintModal, setShowComplaintModal] = useState(false);
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [complaintReason, setComplaintReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setTodayDate(today);
    
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (!user) {
        router.push('/auth/login');
      } else {
        setUser(user);
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        setUserData(userDoc.data());
        await loadSubject();
        await loadStudents();
        await loadAttendance(today);
        await loadComplaints();
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [id]);

  const loadSubject = async () => {
    try {
      const subjectDoc = await getDoc(doc(db, 'subjects', id as string));
      if (subjectDoc.exists()) {
        setSubject({ id: subjectDoc.id, ...subjectDoc.data() } as Subject);
      }
    } catch (error) {
      console.error("Lỗi load môn học:", error);
    }
  };

  const loadStudents = async () => {
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('role', '==', 'student'));
      const snapshot = await getDocs(q);
      const studentList = snapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().name,
        email: doc.data().email,
      }));
      setStudents(studentList);
    } catch (error) {
      console.error("Lỗi load sinh viên:", error);
    }
  };

  const loadAttendance = async (date: string) => {
    try {
      const attendanceRef = collection(db, 'attendance');
      const q = query(attendanceRef, where('subjectId', '==', id), where('date', '==', date));
      const snapshot = await getDocs(q);
      const records = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AttendanceRecord));
      setAttendanceRecords(records);
    } catch (error) {
      console.error("Lỗi load điểm danh:", error);
    }
  };

  const loadComplaints = async () => {
    try {
      const complaintsRef = collection(db, 'complaints');
      const q = query(complaintsRef, where('subjectId', '==', id));
      const snapshot = await getDocs(q);
      const complaintsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Complaint));
      setComplaints(complaintsList);
    } catch (error) {
      console.error("Lỗi load khiếu nại:", error);
    }
  };

  const getStudentStatus = (studentId: string): 'present' | 'absent' | 'late' => {
    const record = attendanceRecords.find(r => r.studentId === studentId);
    return record ? record.status : 'absent';
  };

  const getAttendanceRecordId = (studentId: string): string | null => {
    const record = attendanceRecords.find(r => r.studentId === studentId);
    return record ? record.id : null;
  };

  const getStudentComplaint = (studentId: string): Complaint | null => {
    const attendanceId = getAttendanceRecordId(studentId);
    return complaints.find(c => c.attendanceId === attendanceId) || null;
  };

  const handleAttendance = async (studentId: string, status: 'present' | 'absent' | 'late') => {
    if (userData?.role !== 'teacher') {
      alert('Bạn không có quyền điểm danh!');
      return;
    }
    
    try {
      const existingRecord = attendanceRecords.find(r => r.studentId === studentId);
      
      if (existingRecord) {
        const recordRef = doc(db, 'attendance', existingRecord.id);
        await updateDoc(recordRef, { status });
        setAttendanceRecords(prev => prev.map(r => r.studentId === studentId ? { ...r, status } : r));
      } else {
        const newRecord = {
          subjectId: id,
          studentId: studentId,
          status: status,
          date: todayDate,
          teacherId: user?.uid,
          createdAt: new Date().toISOString()
        };
        const docRef = await addDoc(collection(db, 'attendance'), newRecord);
        setAttendanceRecords(prev => [...prev, { id: docRef.id, ...newRecord }]);
      }
      
      alert(`Đã điểm danh: ${status === 'present' ? 'Có mặt' : status === 'late' ? 'Đi muộn' : 'Vắng mặt'}`);
    } catch (error) {
      console.error("Lỗi điểm danh:", error);
      alert("Điểm danh thất bại");
    }
  };

  const handleComplaint = async () => {
    if (!selectedStudent || !complaintReason.trim()) {
      alert('Vui lòng nhập lý do khiếu nại');
      return;
    }

    setSubmitting(true);
    try {
      const attendanceId = getAttendanceRecordId(selectedStudent.id);
      if (!attendanceId) {
        alert('Chưa có bản ghi điểm danh cho sinh viên này');
        setShowComplaintModal(false);
        setSubmitting(false);
        return;
      }

      await addDoc(collection(db, 'complaints'), {
        studentId: selectedStudent.id,
        studentName: selectedStudent.name,
        subjectId: id,
        subjectName: subject?.name,
        attendanceId: attendanceId,
        reason: complaintReason,
        status: 'pending',
        createdAt: new Date().toISOString()
      });

      alert('Đã gửi khiếu nại thành công!');
      setShowComplaintModal(false);
      setComplaintReason('');
      setSelectedStudent(null);
      await loadComplaints();
    } catch (error) {
      console.error("Lỗi gửi khiếu nại:", error);
      alert('Gửi khiếu nại thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/auth/login');
  };

  const getStatusText = (status: 'present' | 'absent' | 'late') => {
    switch(status) {
      case 'present': return '✅ Có mặt';
      case 'late': return '⏰ Đi muộn';
      default: return '❌ Vắng mặt';
    }
  };

  const getStatusColor = (status: 'present' | 'absent' | 'late') => {
    switch(status) {
      case 'present': return 'text-green-600';
      case 'late': return 'text-yellow-600';
      default: return 'text-red-600';
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">⏳ Đang tải...</div>;
  }

  const currentUserRole = userData?.role;
  const currentStudentId = user?.uid;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button onClick={() => router.push('/dashboard')} className="text-blue-600">← Quay lại</button>
            <h1 className="text-xl font-bold text-blue-600">Điểm Danh</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{userData?.name}</span>
            <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">{todayDate}</span>
            <button onClick={handleLogout} className="px-3 py-1 bg-red-500 text-white rounded-lg text-sm">Đăng xuất</button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {subject && (
          <div className="bg-white rounded-xl shadow-md p-6 mb-8">
            <h2 className="text-2xl font-bold text-blue-600 mb-2">{subject.name}</h2>
            <p className="text-gray-600">👨‍🏫 {subject.teacher}</p>
            <p className="text-gray-500">⏰ {subject.time}</p>
            <p className="text-gray-500">📍 {subject.room}</p>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="bg-blue-600 px-6 py-4">
            <h3 className="text-white font-semibold text-lg">📋 Danh sách sinh viên</h3>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr><th className="px-6 py-3 text-left">STT</th><th className="px-6 py-3 text-left">Họ tên</th><th className="px-6 py-3 text-left">Email</th><th className="px-6 py-3 text-center">Trạng thái</th>{currentUserRole === 'teacher' && <th className="px-6 py-3 text-center">Điểm danh</th>}<th className="px-6 py-3 text-center">Khiếu nại</th></tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {students.map((student, idx) => {
                  const status = getStudentStatus(student.id);
                  const complaint = getStudentComplaint(student.id);
                  const isCurrentStudent = student.id === currentStudentId;
                  
                  return (
                    <tr key={student.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">{idx + 1}</td>
                      <td className={`px-6 py-4 font-medium ${isCurrentStudent ? 'text-blue-600' : 'text-gray-800'}`}>
                        {student.name} {isCurrentStudent && <span className="ml-2 text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">Bạn</span>}
                      </td>
                      <td className="px-6 py-4 text-gray-500">{student.email}</td>
                      <td className={`px-6 py-4 text-center font-medium ${getStatusColor(status)}`}>{getStatusText(status)}</td>
                      {currentUserRole === 'teacher' && (
                        <td className="px-6 py-4">
                          <div className="flex gap-2 justify-center">
                            <button onClick={() => handleAttendance(student.id, 'present')} className={`px-3 py-1 rounded-lg text-sm ${status === 'present' ? 'bg-green-500 text-white' : 'bg-gray-200 hover:bg-green-500 hover:text-white'}`}>✅ Có mặt</button>
                            <button onClick={() => handleAttendance(student.id, 'late')} className={`px-3 py-1 rounded-lg text-sm ${status === 'late' ? 'bg-yellow-500 text-white' : 'bg-gray-200 hover:bg-yellow-500 hover:text-white'}`}>⏰ Đi muộn</button>
                            <button onClick={() => handleAttendance(student.id, 'absent')} className={`px-3 py-1 rounded-lg text-sm ${status === 'absent' ? 'bg-red-500 text-white' : 'bg-gray-200 hover:bg-red-500 hover:text-white'}`}>❌ Vắng</button>
                          </div>
                        </td>
                      )}
                      <td className="px-6 py-4 text-center">
                        {currentUserRole === 'student' && isCurrentStudent && (
                          !complaint ? (
                            <button onClick={() => { setSelectedStudent(student); setShowComplaintModal(true); }} className="px-3 py-1 bg-orange-500 text-white rounded-lg text-sm">📝 Khiếu nại</button>
                          ) : complaint.status === 'pending' ? (
                            <div className="text-yellow-600 text-sm">⏳ Đang chờ xử lý</div>
                          ) : complaint.status === 'approved' ? (
                            <span className="text-green-600 text-sm">✅ Đã giải quyết</span>
                          ) : (
                            <span className="text-red-600 text-sm">❌ Đã từ chối</span>
                          )
                        )}
                        {currentUserRole === 'teacher' && complaint && complaint.status === 'pending' && (
                          <span className="text-yellow-600 text-sm cursor-pointer hover:underline" onClick={() => alert(`Lý do: ${complaint.reason}`)}>⏳ Có khiếu nại</span>
                        )}
                        {currentUserRole === 'teacher' && complaint && complaint.status !== 'pending' && (
                          <span className={complaint.status === 'approved' ? 'text-green-600 text-sm' : 'text-red-600 text-sm'}>
                            {complaint.status === 'approved' ? '✅ Đã xử lý' : '❌ Đã từ chối'}
                          </span>
                        )}
                        {((currentUserRole === 'student' && !isCurrentStudent) || (currentUserRole !== 'teacher' && !complaint)) && <span className="text-gray-400 text-sm">-</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 bg-white rounded-xl shadow-md p-4">
          <h4 className="font-semibold text-gray-700 mb-2">📊 Tổng kết hôm nay</h4>
          <div className="flex gap-4 text-sm">
            <span className="text-green-600">✅ Có mặt: {students.filter(s => getStudentStatus(s.id) === 'present').length}</span>
            <span className="text-yellow-600">⏰ Đi muộn: {students.filter(s => getStudentStatus(s.id) === 'late').length}</span>
            <span className="text-red-600">❌ Vắng: {students.filter(s => getStudentStatus(s.id) === 'absent').length}</span>
          </div>
        </div>
      </main>

      <footer className="text-center py-6 text-gray-400 text-sm border-t bg-white">Copyright © 2026 Phạm Ngọc Thịnh</footer>

      {showComplaintModal && selectedStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-orange-600 mb-4">📝 Gửi khiếu nại</h2>
            <div className="bg-orange-50 p-3 rounded mb-4">
              <p><strong>Sinh viên:</strong> {selectedStudent.name}</p>
              <p><strong>Môn học:</strong> {subject?.name}</p>
            </div>
            <textarea placeholder="Nhập lý do khiếu nại..." rows={4} className="w-full p-3 border rounded-lg mb-4" value={complaintReason} onChange={(e) => setComplaintReason(e.target.value)} />
            <div className="flex gap-3">
              <button onClick={handleComplaint} disabled={submitting} className="flex-1 bg-orange-500 text-white py-2 rounded-lg">Gửi</button>
              <button onClick={() => setShowComplaintModal(false)} className="flex-1 bg-gray-300 py-2 rounded-lg">Hủy</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}