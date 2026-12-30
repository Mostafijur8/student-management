import { Router } from 'express'; // student-এর API route বানানোর Router আনে
import Student from '../models/student.js'; // MongoDB-তে student data রাখার model আনে

const router = Router(); // student-এর route-গুলো রাখার জন্য router তৈরি করে

// POST /api/students এলে নতুন student যোগ করার কাজ করে
router.post('/', async (req, res) => {
  const student = await Student.create(req.body); // request body-এর তথ্য MongoDB-তে save করে
  res.status(201).json(student); // তৈরি হওয়া student-কে 201 status দিয়ে ফেরত পাঠায়
});

// GET /api/students এলে সব student দেখানোর কাজ করে
router.get('/', async (_req, res) => {
  const students = await Student.find(); // MongoDB থেকে সব student খুঁজে আনে
  res.json(students); // student-দের list JSON হিসেবে client-কে পাঠায়
});

export default router; // এই router-কে server.ts-এ ব্যবহার করার জন্য export করে
