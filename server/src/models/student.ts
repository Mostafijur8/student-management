import mongoose, { Schema } from 'mongoose'; // MongoDB model ও schema বানানোর জন্য Mongoose আনে

const studentSchema = new Schema( // student document-এ কী field থাকবে তার schema তৈরি করে
  {
    name: { // student-এর নাম রাখার field
      type: String, // নাম text হিসেবে রাখে
      required: true, // নাম দেওয়া বাধ্যতামূলক করে
      trim: true, // নামের আগে-পরে extra space সরায়
    },
    email: { // student-এর email রাখার field
      type: String, // email text হিসেবে রাখে
      required: true, // email দেওয়া বাধ্যতামূলক করে
      unique: true, // একই email দিয়ে আরেকটি record আটকাতে unique index চায়
      trim: true, // email-এর আগে-পরে extra space সরায়
    },
    age: { // student-এর বয়স রাখার field
      type: Number, // বয়স সংখ্যা হিসেবে রাখে
      required: true, // বয়স দেওয়া বাধ্যতামূলক করে
      min: 1, // বয়স ১-এর কম হতে দেয় না
    },
    course: { // student-এর course রাখার field
      type: String, // course-এর নাম text হিসেবে রাখে
      required: true, // course দেওয়া বাধ্যতামূলক করে
      trim: true, // course-এর আগে-পরে extra space সরায়
    },
  },
  { timestamps: true }, // document তৈরি ও update-এর সময় createdAt/updatedAt যোগ করে
);

const Student = mongoose.model('Student', studentSchema); // schema দিয়ে model বানায়; Mongoose সাধারণত students collection ব্যবহার করে

export default Student; // অন্য file-এ Student model import করে ব্যবহার করতে দেয়
