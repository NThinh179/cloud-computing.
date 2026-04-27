'use client';
import { useState, useEffect } from 'react';

interface SubjectFormProps {
  initialData?: {
    id?: string;
    name: string;
    teacher: string;
    time: string;
    room: string;
    description: string;
  };
  onSubmit: (data: any) => void;
  onClose: () => void;
}

export default function SubjectForm({ initialData, onSubmit, onClose }: SubjectFormProps) {
  const [name, setName] = useState('');
  const [teacher, setTeacher] = useState('');
  const [time, setTime] = useState('');
  const [room, setRoom] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setTeacher(initialData.teacher || '');
      setTime(initialData.time || '');
      setRoom(initialData.room || '');
      setDescription(initialData.description || '');
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ name, teacher, time, room, description, id: initialData?.id });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 border border-blue-100">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">📚</div>
          <h2 className="text-2xl font-bold text-blue-600">
            {initialData ? '✏️ Sửa môn học' : '➕ Thêm môn học'}
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            {initialData ? 'Cập nhật thông tin môn học' : 'Nhập thông tin môn học mới'}
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Tên môn học */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              📖 Tên môn học <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Ví dụ: Lập trình Web"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-gray-800 placeholder-gray-400 bg-white"
              required
            />
          </div>
          
          {/* Tên giảng viên */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              👨‍🏫 Tên giảng viên <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Ví dụ: ThS. Nguyễn Văn A"
              value={teacher}
              onChange={(e) => setTeacher(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-gray-800 placeholder-gray-400 bg-white"
              required
            />
          </div>
          
          {/* Thời gian */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              ⏰ Thời gian <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Ví dụ: Thứ 2 - 13:00"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-gray-800 placeholder-gray-400 bg-white"
              required
            />
          </div>
          
          {/* Phòng học */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              📍 Phòng học <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Ví dụ: A301"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-gray-800 placeholder-gray-400 bg-white"
              required
            />
          </div>
          
          {/* Mô tả */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              📝 Mô tả môn học
            </label>
            <textarea
              placeholder="Ví dụ: Môn học cung cấp kiến thức về..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-gray-800 placeholder-gray-400 bg-white resize-none"
            />
            <p className="text-xs text-gray-400 mt-1">Mô tả ngắn gọn về nội dung môn học</p>
          </div>
          
          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition shadow-md"
            >
              💾 {initialData ? 'Cập nhật' : 'Thêm mới'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
            >
              ❌ Hủy
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}