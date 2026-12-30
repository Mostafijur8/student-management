import type { Student } from '@/types/student';

// Backend-এর GET /api/students endpoint থেকে সব student আনে
export async function getStudents(): Promise<Student[]> {
  const response = await fetch('http://localhost:5000/api/students');

  if (!response.ok) {
    throw new Error('Students আনতে সমস্যা হয়েছে');
  }

  return response.json(); // পাওয়া JSON student list হিসেবে ফেরত দেয়
}
