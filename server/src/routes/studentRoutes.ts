import { Router } from 'express'; // student-এর API route বানানোর Router আনে
import Student from '../models/student.js'; // MongoDB-তে student data রাখার model আনে

const router = Router(); // student-এর route-গুলো রাখার জন্য router তৈরি করে

// POST /api/students এলে নতুন student যোগ করার কাজ করে
router.post('/', async (req, res) => {
  try {
    // একই email আগে থেকে থাকলে database-এ save করার আগেই request থামায়
    const email = typeof req.body.email === 'string' ? req.body.email.trim() : '';
    const existingStudent = email ? await Student.exists({ email }) : null;
    if (existingStudent) {
      return res.status(409).json({ message: 'Email already exists' });
    }

    const student = await Student.create(req.body); // request body-এর তথ্য MongoDB-তে save করে
    res.status(201).json(student); // তৈরি হওয়া student-কে 201 status দিয়ে ফেরত পাঠায়
  } catch (error) {
    // MongoDB duplicate key error হলে একই email দিয়ে আরেকটি student তৈরি হতে দেয় না
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 11000
    ) {
      return res.status(409).json({ message: 'Email already exists' });
    }

    const message =
      error instanceof Error ? error.message : 'Could not create student'; // error object থাকলে তার message নেয়

    res.status(400).json({ message }); // save ব্যর্থ হলে 400 status ও JSON message পাঠায়
  }
});

// GET /api/students এলে সব student দেখানোর কাজ করে
router.get('/', async (_req, res) => {
  try {
    const students = await Student.find(); // MongoDB থেকে সব student খুঁজে আনে
    res.json(students); // student-দের list JSON হিসেবে client-কে পাঠায়
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Could not fetch students'; // error থাকলে তার message নেয়

    res.status(500).json({ message }); // query ব্যর্থ হলে 500 status ও JSON message পাঠায়
  }
});

// GET /api/students/:id এলে নির্দিষ্ট ID-এর student দেখানোর কাজ করে
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id); // MongoDB থেকে নির্দিষ্ট ID-এর student খুঁজে আনে

    if (!student) {
      return res.status(404).json({ message: 'Student not found' }); // student না থাকলে 404 status দিয়ে message পাঠায়
    }

    res.json(student); // student-কে JSON হিসেবে client-কে পাঠায়
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Could not find student'; // error থাকলে তার message নেয়

    res.status(500).json({ message }); // lookup ব্যর্থ হলে 500 status ও JSON message পাঠায়
  }
});


// patch /api/students/:id এলে নির্দিষ্ট ID-এর student update করার কাজ করে
router.patch('/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { returnDocument: 'after', runValidators: true }, // update-এর পরের data ফেরত দেয় এবং schema validation চালায়
    );

    if (!student) {
      return res.status(404).json({ message: 'Student not found' }); // student না থাকলে 404 status ও message পাঠায়
    }

    res.json(student); // update হওয়া student-কে JSON হিসেবে পাঠায়
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Could not update student'; // error থাকলে তার message নেয়

    res.status(400).json({ message }); // update ব্যর্থ হলে 400 status ও JSON message পাঠায়
  }
});


// DELETE /api/students/:id এলে নির্দিষ্ট student মুছে ফেলার কাজ করে
router.delete('/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id); // URL-এর ID দিয়ে student খুঁজে delete করে

    if (!student) {
      return res.status(404).json({ message: 'Student not found' }); // ID না পেলে 404 status ও message পাঠায়
    }

    res.json({ message: 'Student deleted successfully' }); // delete সফল হলে confirmation পাঠায়
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Could not delete student'; // error থাকলে তার message নেয়

    res.status(400).json({ message }); // delete ব্যর্থ হলে 400 status ও JSON message পাঠায়
  }
});

export default router; // এই router-কে server.ts-এ ব্যবহার করার জন্য export করে
