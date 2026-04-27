'use client';

interface SubjectCardProps {
  id: string;
  name: string;
  teacher: string;
  time: string;
  room: string;
  description: string;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onAttendance?: (id: string) => void;
  role?: 'student' | 'teacher';
}

export default function SubjectCard({
  id,
  name,
  teacher,
  time,
  room,
  description,
  onEdit,
  onDelete,
  onAttendance,
  role = 'student'
}: SubjectCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all hover:-translate-y-1 overflow-hidden border border-gray-100">
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-4 py-2">
        <div className="text-white text-sm font-semibold">📚 Môn học</div>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-bold text-gray-800 mb-2">{name}</h3>
        <p className="text-gray-600 text-sm flex items-center gap-2 mb-2">
          <span>👨‍🏫</span> {teacher}
        </p>
        <p className="text-gray-500 text-sm flex items-center gap-2 mb-2">
          <span>⏰</span> {time}
        </p>
        <p className="text-gray-500 text-sm flex items-center gap-2 mb-3">
          <span>📍</span> {room}
        </p>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          📝 {description}
        </p>
        
        <div className="flex gap-2">
          <button
            onClick={() => onAttendance?.(id)}
            className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition font-medium text-sm"
          >
            {role === 'teacher' ? '📊 Xem điểm danh' : '✅ Điểm danh'}
          </button>
          
          {/* CHỈ GIẢNG VIÊN MỚI THẤY NÚT SỬA/XÓA */}
          {role === 'teacher' && (
            <>
              <button
                onClick={() => onEdit?.(id)}
                className="px-3 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition"
              >
                ✏️
              </button>
              <button
                onClick={() => onDelete?.(id)}
                className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
              >
                🗑️
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}