// Form input-এর value-গুলো string হিসেবে থাকে, age-ও input থেকে string আসে.
export type StudentForm = {
  name: string;
  email: string;
  age: string;
  course: string;
};

// Backend থেকে পাওয়া বা backend-এ সংরক্ষিত student record.
export type Student = {
  _id: string;
  name: string;
  email: string;
  age: number;
  course: string;
};
