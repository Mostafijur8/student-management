import type { Student, StudentForm } from '@/types/student';

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

// Backend-এর GET /api/students endpoint থেকে সব student আনে
export async function getStudents(): Promise<Student[]> {
  const response = await fetch(`${API_URL}/api/students`);

  if (!response.ok) {
    throw new Error('Students আনতে সমস্যা হয়েছে');
  }

  return response.json(); // পাওয়া JSON student list হিসেবে ফেরত দেয়
}

// Backend-এর DELETE /api/students/:id endpoint দিয়ে student মুছে ফেলে
export async function deleteStudent(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/api/students/${id}`, {
    method: 'DELETE',
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || 'Could not delete student');
  }
}

// PATCH request দিয়ে student-এর তথ্য update করে
export async function updateStudent(id: string, studentData: StudentForm): Promise<Student> {
  const response = await fetch(`${API_URL}/api/students/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ...studentData,
      age: Number(studentData.age),
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || 'Could not update student');
  }

  return result as Student;
}
