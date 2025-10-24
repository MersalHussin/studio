

export type NavLink = {
  href: string;
  label: string;
  icon: React.ReactNode;
};

export type AcademicYear = 'الأولى' | 'الثانية' | 'الثالثة' | 'الرابعة' | 'الكل';
export type Semester = 'الأول' | 'الثاني';

export type UserData = {
    uid: string;
    displayName: string;
    email: string;
    photoURL?: string;
    academicYear: 'الأولى' | 'الثانية' | 'الثالثة' | 'الرابعة';
    earnedBadges: string[];
    isAdmin: boolean;
    isApproved: boolean;
    createdAt: Date; // User registration timestamp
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
  id:string;
  title: string;
  description: string;
  pdfUrl: string;
  quiz: QuizQuestion[];
};

export type LectureGroup = {
  id?: string;
  mainTitle: string;
  academicYear: 'الأولى' | 'الثانية' | 'الثالثة' | 'الرابعة';
  semester: Semester;
  lectures: Lecture[];
}

// Types for Development Page
export type RoadmapLink = {
  id: string;
  title: string;
  url: string;
};

export type DevelopmentField = {
  id: string;
  title: string;
  description: string;
  icon: string;
  roadmap: RoadmapLink[];
};

// Types for Assignments
export type AssignmentType = 'مكتوب' | 'فيديو' | 'نشاط';

export type Assignment = {
    id: string;
    title: string;
    description: string;
    academicYear: AcademicYear;
    assignmentType: AssignmentType;
    createdAt: Date; 
    deadline: Date;
};

// Types for Notifications
export type NotificationType = 'lecture' | 'assignment' | 'general';

export type Notification = {
    id: string;
    title: string;
    type: NotificationType;
    academicYear: AcademicYear;
    href: string;
    createdAt: Date;
    isRead: boolean;
    readBy?: string[]; // Array of user IDs who have read it
};

