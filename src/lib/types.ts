export type NavLink = {
  href: string;
  label: string;
  icon: React.ReactNode;
};

export type AcademicYear = 'الأولى' | 'الثانية' | 'الثالثة' | 'الرابعة';
export type Semester = 'الأول' | 'الثاني';

export type UserData = {
    uid: string;
    displayName: string;
    email: string;
    academicYear: AcademicYear;
    earnedBadges: string[];
    isAdmin?: boolean;
};

export type User = {
  id: string;
  name: string;
  email: string;
  academicYear: AcademicYear;
  earnedBadges: string[]; // Array of lecture IDs
};

export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
};

export type Lecture = {
  id: string;
  title: string;
  description: string;
  pdfUrl: string;
  image?: string; // Now an optional URL, not a placeholder ID
  quiz: QuizQuestion[];
};

export type LectureGroup = {
  id?: string; // ID is optional, will be assigned by Firestore
  mainTitle: string;
  academicYear: AcademicYear;
  semester: Semester;
  imageUrl?: string; // URL for the group's image, now optional
  lectures: Lecture[];
}
export type Article = {
  id: string;
  title: string;
  category: 'تطوير الذات' | 'سوق العمل';
  content: string;
  image: string; // Placeholder image ID
};

    