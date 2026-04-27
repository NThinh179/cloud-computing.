'use client';
import { db } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';

export default function TestAdd() {
  const handleTest = async () => {
    try {
      const docRef = await addDoc(collection(db, 'subjects'), {
        name: "Test Subject",
        test: true,
        createdAt: new Date().toISOString()
      });
      alert("Thành công! ID: " + docRef.id);
    } catch (error: any) {
      alert("Lỗi: " + error.message);
    }
  };

  return (
    <div className="p-8">
      <button onClick={handleTest} className="bg-blue-500 text-white p-4 rounded">
        Test Add Subject
      </button>
    </div>
  );
}