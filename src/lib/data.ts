import type { Lecture, Article, User } from './types';

export const LECTURES: Lecture[] = [
  {
    id: '1',
    title: 'مقدمة في الأدب الفارسي الحديث',
    description: 'نظرة شاملة على تطور الأدب الفارسي في العصر الحديث وأبرز رواده.',
    academicYear: 'الأولى',
    semester: 'الأول',
    pdfUrl: 'https://drive.google.com/file/d/1B2F__T2p3-m4nI32sY_V0X6ZqY3R4w5q/view?usp=sharing', // Dummy link
    image: 'lecture-1',
    quiz: [
      { id: 'q1', question: 'من هو أبرز رواد الشعر الفارسي الحديث؟', options: ['حافظ الشيرازي', 'سعدي الشيرازي', 'نيما يوشيج', 'الفردوسي'], correctAnswer: 'نيما يوشيج' },
      { id: 'q2', question: 'ما هي السمة الرئيسية للأدب الحديث؟', options: ['التقليد', 'التجديد', 'الواقعية', 'الرمزية'], correctAnswer: 'التجديد' },
    ],
  },
  {
    id: '2',
    title: 'قواعد اللغة الفارسية (1)',
    description: 'أساسيات قواعد اللغة الفارسية من الألف إلى الياء.',
    academicYear: 'الأولى',
    semester: 'الأول',
    pdfUrl: 'https://drive.google.com/file/d/1B2F_.../view?usp=sharing', // Dummy link
    image: 'lecture-2',
    quiz: [
      { id: 'q1', question: 'ما هو ضمير المتكلم المفرد في الفارسية؟', options: ['من', 'تو', 'او', 'ما'], correctAnswer: 'من' },
    ],
  },
  {
    id: '3',
    title: 'تاريخ إيران القديم',
    description: 'استعراض لتاريخ الإمبراطوريات الفارسية القديمة.',
    academicYear: 'الثانية',
    semester: 'الأول',
    pdfUrl: 'https://drive.google.com/file/d/1B2F_.../view?usp=sharing', // Dummy link
    image: 'lecture-3',
    quiz: [
       { id: 'q1', question: 'من هو مؤسس الإمبراطورية الأخمينية؟', options: ['داريوس الأول', 'كورش الكبير', 'أردشير الأول', 'قمبيز الثاني'], correctAnswer: 'كورش الكبير' },
    ],
  },
  {
    id: '4',
    title: 'الترجمة من الفارسية إلى العربية',
    description: 'تقنيات وأساليب الترجمة الأدبية والإعلامية.',
    academicYear: 'الثالثة',
    semester: 'الثاني',
    pdfUrl: 'https://drive.google.com/file/d/1B2F_.../view?usp=sharing', // Dummy link
    image: 'lecture-4',
    quiz: [
       { id: 'q1', question: 'ما هو التحدي الأكبر في الترجمة الشعرية؟', options: ['نقل المعنى', 'نقل الوزن والقافية', 'نقل الصورة الشعرية', 'كل ما سبق'], correctAnswer: 'كل ما سبق' },
    ],
  },
  {
    id: '5',
    title: 'علم العروض الفارسي',
    description: 'دراسة أوزان الشعر الفارسي وبحوره.',
    academicYear: 'الرابعة',
    semester: 'الثاني',
    pdfUrl: 'https://drive.google.com/file/d/1B2F_.../view?usp=sharing', // Dummy link
    image: 'lecture-5',
    quiz: [
       { id: 'q1', question: 'ما هو أشهر وزن في الشعر الفارسي الكلاسيكي؟', options: ['الرباعي', 'المثنوي', 'الغزل', 'القصيدة'], correctAnswer: 'المثنوي' },
    ],
  },
];

export const ARTICLES: Article[] = [
    {
        id: '1',
        title: 'كيف تستخدم مهاراتك في اللغة الفارسية بسوق العمل؟',
        category: 'سوق العمل',
        content: 'محتوى المقال هنا...',
        image: 'article-1'
    },
    {
        id: '2',
        title: 'أفضل 5 طرق لتطوير مهارة المحادثة',
        category: 'تطوير الذات',
        content: 'محتوى المقال هنا...',
        image: 'article-2'
    },
    {
        id: '3',
        title: 'فرص الدراسات العليا في إيران للطلاب الأجانب',
        category: 'سوق العمل',
        content: 'محتوى المقال هنا...',
        image: 'article-3'
    }
];

export const MOCK_USER: User = {
    id: 'user-1',
    name: 'أحمد علي',
    email: 'ahmed@example.com',
    academicYear: 'الثانية',
    currentSemester: 'الأول',
    earnedBadges: ['2'] // Earned badge for lecture with id '2'
};
