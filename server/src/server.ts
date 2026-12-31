import 'dotenv/config'; // .env ফাইলের variable-গুলো process.env-এ লোড করে
import express from 'express'; // Express দিয়ে API server তৈরি করে
import cors from 'cors'; // অন্য origin-এর frontend-কে API request করার অনুমতি দেয়
import { connectDB } from './config/db.js'; // আলাদা db.ts ফাইল থেকে MongoDB connection function আনে
import studentRoutes from './routes/studentRoutes.js'; // student-এর API route-গুলো আনে

const app = express(); // Express application তৈরি করে
const port = process.env.PORT || 5000; // .env-এর PORT নেয়; না থাকলে 5000 ব্যবহার করে

app.use(cors()); // incoming cross-origin request গ্রহণ করতে দেয়
app.use(express.json()); // request body-র JSON data পড়ার ব্যবস্থা করে
app.use('/api/students', studentRoutes); // student router-কে /api/students path-এর সঙ্গে যুক্ত করে

app.get('/', (_req, res) => {
  // root URL-এ GET request এলে এই route চালায়
  res.send('student management api is running'); // API চালু আছে—এমন response পাঠায়
});

connectDB() // আগে MongoDB-তে connection শুরু করে
  .then(() => {
    // connection সফল হলে এই অংশ চালায়
    console.log('Database connected successfully'); // success message terminal-এ দেখায়

    app.listen(port, () => {
      // database connected হওয়ার পর নির্ধারিত port-এ server চালু করে
      console.log(`Server is running on port ${port}`); // server চালুর message terminal-এ দেখায়
    });
  })
  .catch((error) => {
    // connection ব্যর্থ হলে এই অংশ চালায়
    console.error('Database connection failed:', error.message); // error message terminal-এ দেখায়
    process.exit(1); // failure code দিয়ে application বন্ধ করে
  });

  export default app; // অন্য module-এ import করার জন্য app export করে
