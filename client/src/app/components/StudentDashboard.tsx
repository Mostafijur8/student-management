'use client'; // এই ফাইলে React-এর client-side state ও event ব্যবহার হবে

import { useEffect, useState, type FormEvent } from 'react'; // useState state রাখে; FormEvent form submit event-এর type
import { deleteStudent, getStudents, updateStudent } from '@/lib/studentApi'; // student-এর GET, PATCH, DELETE API function
import type { Student, StudentForm } from '@/types/student'; // আলাদা ফাইলের form data type import করে

export default function StudentDashboard() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoadingStudents, setIsLoadingStudents] = useState(true);
  const [studentListError, setStudentListError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('all');
  // form-এর প্রতিটি input-এর বর্তমান মান এখানে রাখা হয়
  const [form, setForm] = useState<StudentForm>({ name: '', email: '', age: '', course: '' });
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Component প্রথমবার UI-তে দেখালে backend থেকে student list আনার কাজ শুরু করে
  useEffect(() => {
    getStudents() // GET /api/students call করে
      .then(setStudents) // পাওয়া list-টা students state-এ রাখে
      .catch((error) => {
        console.error('Error fetching students:', error);
        setStudentListError('Could not load students. Check that the server is running.');
      })
      .finally(() => setIsLoadingStudents(false)); // request শেষ হলে loading indicator সরায়
  }, []); // খালি dependency list: component প্রথমবার load হলেই একবার চালাবে

  // form submit হলে API-তে student data পাঠায়
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // submit-এর পর browser-কে page reload করা থেকে আটকায়
    if (isSubmitting) return; // request চলার সময় দ্বিতীয়বার submit হতে দেয় না
    setErrorMessage(''); // নতুন submit-এর আগে আগের error message সরায়

    // List-এ একই email থাকলে POST request না পাঠিয়ে এখানেই থামায়
    const emailAlreadyExists = students.some(
      (student) =>
        student._id !== editingStudentId &&
        student.email.trim().toLowerCase() === form.email.trim().toLowerCase(),
    );
    if (emailAlreadyExists) {
      setErrorMessage('Email already exists');
      return;
    }

    // backend-এর student create endpoint-এ POST request পাঠায়
    setIsSubmitting(true); // POST চলাকালে button disable করে
    try {
      if (editingStudentId) {
        const updatedStudent = await updateStudent(editingStudentId, form);
        setStudents((currentStudents) =>
          currentStudents.map((student) =>
            student._id === editingStudentId ? updatedStudent : student,
          ),
        );
        setForm({ name: '', email: '', age: '', course: '' });
        setEditingStudentId(null);
        setSuccessMessage('Student updated successfully!');
        window.setTimeout(() => setSuccessMessage(''), 3000);
        return;
      }

    const response = await fetch('http://localhost:5000/api/students', {
      method: 'POST', // নতুন student তৈরি করার HTTP method
      headers: {
        'Content-Type': 'application/json', // request body JSON format-এ আছে জানায়
      },
      body: JSON.stringify({
        // JavaScript object-কে JSON string বানিয়ে পাঠায়
        ...form, // name, email, age, course-এর বর্তমান মান যোগ করে
        age: Number(form.age), // age input-এর string value-কে number-এ বদলায়
      }),
    });

    const result = await response.json(); // API থেকে পাওয়া JSON response পড়ে

    console.log('API response:', result); // API response console-এ দেখায়

    if (!response.ok) {
      // HTTP response সফল না হলে
      console.error('Error adding student:', result.message); // API-র error message console-এ দেখায়
      setErrorMessage(result.message || 'Could not add student. Please try again.');
    } else {
      // HTTP response সফল হলে
      console.log('Student added successfully:', result); // তৈরি হওয়া student console-এ দেখায়
      setStudents((currentStudents) => [result as Student, ...currentStudents]);
      setForm({ name: '', email: '', age: '', course: '' });
      setEditingStudentId(null);
      setErrorMessage('');
      setSuccessMessage('Student added successfully!');
      window.setTimeout(() => setSuccessMessage(''), 3000);
    }
    } catch (error) {
      console.error('Error adding student:', error);
      setErrorMessage('Could not save student. Check the server and try again.');
    } finally {
      setIsSubmitting(false); // request শেষ হলে button আবার চালু করে
    }
  }

  // নির্বাচিত student-এর তথ্য form-এ বসিয়ে edit mode চালু করে
  function handleEditStudent(student: Student) {
    setEditingStudentId(student._id);
    setForm({
      name: student.name,
      email: student.email,
      age: String(student.age),
      course: student.course,
    });
    setErrorMessage('');
    setSuccessMessage('');
  }

  // Edit বাতিল করে form আবার খালি করে
  function cancelEdit() {
    setEditingStudentId(null);
    setForm({ name: '', email: '', age: '', course: '' });
    setErrorMessage('');
  }

  // Student list-এ থাকা আলাদা course-গুলো dropdown-এর জন্য বের করে
  const courses = [...new Set(students.map((student) => student.course))].sort();

  // Search text এবং selected course দুটো দিয়েই student list filter করে
  const filteredStudents = students.filter((student) => {
    const query = searchTerm.trim().toLowerCase();
    const matchesSearch =
      student.name.toLowerCase().includes(query) ||
      student.email.toLowerCase().includes(query);
    const matchesCourse = selectedCourse === 'all' || student.course === selectedCourse;

    return matchesSearch && matchesCourse;
  });

  // Confirmation নিয়ে backend-এ student delete করে এবং UI list update করে
  async function handleDeleteStudent(id: string) {
    if (!window.confirm('এই student-কে delete করবে?')) return;

    setErrorMessage('');
    try {
      await deleteStudent(id);
      setStudents((currentStudents) =>
        currentStudents.filter((student) => student._id !== id),
      );
      setSuccessMessage('Student deleted successfully!');
      window.setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error deleting student:', error);
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not delete student',
      );
    }
  }

  return (
    <main className="dashboard">
      {successMessage && (
        <div className="success-toast" role="status" aria-live="polite">
          <span aria-hidden="true">✓</span> {successMessage}
        </div>
      )}
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Campus home">
          <span className="brand-mark">C</span>
          <span>
            campus<span className="brand-light">desk</span>
          </span>
        </a>
        <div className="topbar-right">
          <span className="status-dot" /> Student management <span className="avatar">A</span>
        </div>
      </header>

      <section className="content" id="home">
        <div className="eyebrow">
          <span>ACADEMIC OFFICE</span>
          <span className="eyebrow-line" />
        </div>
        <div className="page-heading">
          <div>
            <h1>Students</h1>
            <p>Keep track of your students and their course details.</p>
          </div>
          <div className="count-card">
            <span className="count-number">{String(students.length).padStart(2, '0')}</span>
            <span className="count-label">
              ENROLLED
              <br />
              STUDENTS
            </span>
          </div>
        </div>

        <div className="workspace">
          <section className="list-panel">
            <div className="panel-heading">
              <div>
                <h2>Student directory</h2>
                <p>Your current student records</p>
              </div>
              <div className="directory-filters">
                <input
                  className="directory-search"
                  type="search"
                  placeholder="Search name or email"
                  aria-label="Search students by name or email"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
                <select
                  className="course-filter"
                  aria-label="Filter students by course"
                  value={selectedCourse}
                  onChange={(event) => setSelectedCourse(event.target.value)}
                >
                  <option value="all">All courses</option>
                  {courses.map((course) => (
                    <option key={course} value={course}>
                      {course}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>STUDENT</th>
                    <th>AGE</th>
                    <th>COURSE</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoadingStudents ? (
                    <tr>
                      <td className="empty-state" colSpan={4}>
                        Loading students...
                      </td>
                    </tr>
                  ) : studentListError ? (
                    <tr>
                      <td className="empty-state" colSpan={4}>
                        {studentListError}
                      </td>
                    </tr>
                  ) : students.length === 0 ? (
                    <tr>
                      <td className="empty-state" colSpan={4}>
                        No students added yet.
                      </td>
                    </tr>
                  ) : filteredStudents.length === 0 ? (
                    <tr>
                      <td className="empty-state" colSpan={4}>
                        No students match these filters.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((student, index) => (
                      <tr key={student.email}>
                        <td>
                          <div className="student-cell">
                            <span className={`student-avatar avatar-${index % 5}`}>
                              {student.name.charAt(0)}
                            </span>
                            <span>
                              <strong>{student.name}</strong>
                              <small>{student.email}</small>
                            </span>
                          </div>
                        </td>
                        <td>
                          {student.age} <span className="muted">yrs</span>
                        </td>
                        <td>
                          <span className="course-pill">{student.course}</span>
                        </td>
                        <td>
                          <button
                            className="edit-button"
                            type="button"
                            onClick={() => handleEditStudent(student)}
                          >
                            Edit
                          </button>
                          <button
                            className="delete-button"
                            type="button"
                            onClick={() => handleDeleteStudent(student._id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="table-footer">
              Showing <strong>{filteredStudents.length}</strong> of{' '}
              <strong>{students.length}</strong> students
            </div>
          </section>

          <aside className="form-panel">
            <div className="form-heading">
              <span className="form-icon">＋</span>
              <div>
                <h2>{editingStudentId ? 'Edit student' : 'Add a student'}</h2>
                <p>{editingStudentId ? 'Update the student details below.' : 'Enter the student details below.'}</p>
              </div>
            </div>
            <form onSubmit={handleSubmit}>
              {/* submit হলে API request পাঠানোর function চালায় */}
              {errorMessage && (
                <p className="alert" role="alert">
                  {errorMessage}
                </p>
              )}
              <label>
                FULL NAME
                {/* state থেকে নাম দেখায়; input বদলালে নতুন নাম state-এ রাখে */}
                <input
                  type="text"
                  placeholder="e.g. Alex Morgan"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                />
              </label>
              <label>
                EMAIL ADDRESS
                {/* state থেকে email দেখায়; input বদলালে নতুন email state-এ রাখে */}
                <input
                  type="email"
                  placeholder="alex@example.com"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                />
              </label>
              <div className="form-row">
                <label>
                  AGE
                  {/* state থেকে বয়স দেখায়; input বদলালে নতুন বয়স state-এ রাখে */}
                  <input
                    type="number"
                    min={1}
                    placeholder="18"
                    value={form.age}
                    onChange={(event) => setForm({ ...form, age: event.target.value })}
                  />
                </label>
                <label>
                  COURSE
                  {/* state থেকে course দেখায়; input বদলালে নতুন course state-এ রাখে */}
                  <input
                    type="text"
                    placeholder="e.g. Computer Science"
                    value={form.course}
                    onChange={(event) => setForm({ ...form, course: event.target.value })}
                  />
                </label>
              </div>
              <button className="submit-button" type="submit" disabled={isSubmitting}>
                {/* click করলে form submit করে */}
                {isSubmitting
                  ? editingStudentId ? 'Updating...' : 'Adding...'
                  : editingStudentId ? 'Update student' : 'Add student'}
                <span aria-hidden="true">{isSubmitting ? '…' : '↗'}</span>
              </button>
              {editingStudentId && (
                <button className="cancel-edit-button" type="button" onClick={cancelEdit}>
                  Cancel edit
                </button>
              )}
              <p className="form-footnote">
                <span>✳</span> All fields are required
              </p>
            </form>
          </aside>
        </div>
        <footer className="page-footer">
          <span>
            CampusDesk <span>·</span> Student records
          </span>
          <span>Keep learning, keep growing.</span>
        </footer>
      </section>
    </main>
  );
}
