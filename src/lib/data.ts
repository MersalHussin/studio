import type { LectureGroup, Article, User } from './types';

// This data is now seeded into Firestore and will be fetched from there.
// See src/lib/lecture-service.ts
export const LECTURES: LectureGroup[] = [
  {
    mainTitle: 'مقدمة في الأدب الفارسي',
    academicYear: 'الأولى',
    semester: 'الأول',
    imageUrl: 'https://picsum.photos/seed/literature/600/400',
    lectures: [
      {
        id: '1-1',
        title: 'المحاضرة الأولى: الشعر الحديث',
        description: 'نظرة شاملة على تطور الأدب الفارسي في العصر الحديث وأبرز رواده.',
        pdfUrl: 'https://drive.google.com/file/d/1B2F__T2p3-m4nI32sY_V0X6ZqY3R4w5q/view?usp=sharing',
        image: 'https://picsum.photos/seed/literature/600/400',
        quiz: [
          { id: 'q1', question: 'من هو أبرز رواد الشعر الفارسي الحديث؟', options: ['حافظ الشيرازي', 'سعدي الشيرازي', 'نيما يوشيج', 'الفردوسي'], correctAnswer: 'نيما يوشيج' },
          { id: 'q2', question: 'ما هي السمة الرئيسية للأدب الحديث؟', options: ['التقليد', 'التجديد', 'الواقعية', 'الرمزية'], correctAnswer: 'التجديد' },
        ],
      },
      {
        id: '1-2',
        title: 'المحاضرة الثانية: النثر الحديث',
        description: 'تحليل لأهم الأعمال النثرية الفارسية الحديثة.',
        pdfUrl: 'https://drive.google.com/file/d/1B2F_.../view?usp=sharing',
        image: 'https://picsum.photos/seed/literature/600/400',
        quiz: [
          { id: 'q1', question: 'من هو مؤلف رواية "البومة العمياء"؟', options: ['صادق هدايت', 'بزرك علوي', 'جلال آل أحمد', 'محمد علي جمال زادة'], correctAnswer: 'صادق هدايت' },
        ],
      }
    ]
  },
  {
    mainTitle: 'قواعد اللغة الفارسية',
    academicYear: 'الأولى',
    semester: 'الأول',
    imageUrl: 'https://picsum.photos/seed/grammar/600/400',
    lectures: [
        {
            id: '2-1',
            title: 'المحاضرة الأولى: الأبجدية والضمائر',
            description: 'أساسيات قواعد اللغة الفارسية من الألف إلى الياء.',
            pdfUrl: 'https://drive.google.com/file/d/1B2F_.../view?usp=sharing',
            image: 'https://picsum.photos/seed/grammar/600/400',
            quiz: [
              { id: 'q1', question: 'ما هو ضمير المتكلم المفرد في الفارسية؟', options: ['من', 'تو', 'او', 'ما'], correctAnswer: 'من' },
            ],
        },
    ]
  },
  {
    mainTitle: 'تاريخ إيران',
    academicYear: 'الثانية',
    semester: 'الأول',
    imageUrl: 'https://picsum.photos/seed/history/600/400',
    lectures: [
        {
            id: '3-1',
            title: 'المحاضرة الأولى: الإمبراطورية الأخمينية',
            description: 'استعراض لتاريخ الإمبراطوريات الفارسية القديمة.',
            pdfUrl: 'https://drive.google.com/file/d/1B2F_.../view?usp=sharing',
            image: 'https://picsum.photos/seed/history/600/400',
            quiz: [
               { id: 'q1', question: 'من هو مؤسس الإمبراطورية الأخمينية؟', options: ['داريوس الأول', 'كورش الكبير', 'أردشير الأول', 'قمبيز الثاني'], correctAnswer: 'كورش الكبير' },
            ],
          },
    ]
  },
  {
    mainTitle: 'فنون الترجمة',
    academicYear: 'الثالثة',
    semester: 'الثاني',
    imageUrl: 'https://picsum.photos/seed/translation/600/400',
    lectures: [
        {
            id: '4-1',
            title: 'المحاضرة الأولى: الترجمة الأدبية',
            description: 'تقنيات وأساليب الترجمة الأدبية والإعلامية.',
            pdfUrl: 'https://drive.google.com/file/d/1B2F_.../view?usp=sharing', // Dummy link
            image: 'https://picsum.photos/seed/translation/600/400',
            quiz: [
               { id: 'q1', question: 'ما هو التحدي الأكبر في الترجمة الشعرية؟', options: ['نقل المعنى', 'نقل الوزن والقافية', 'نقل الصورة الشعرية', 'كل ما سبق'], correctAnswer: 'كل ما سبق' },
            ],
          },
    ]
  },
  {
    mainTitle: 'الأوزان الشعرية',
    academicYear: 'الرابعة',
    semester: 'الثاني',
    imageUrl: 'https://picsum.photos/seed/poetry/600/400',
    lectures: [
        {
            id: '5-1',
            title: 'المحاضرة الأولى: علم العروض',
            description: 'دراسة أوزان الشعر الفارسي وبحوره.',
            pdfUrl: 'https://drive.google.com/file/d/1B2F_.../view?usp=sharing',
            image: 'https://picsum.photos/seed/poetry/600/400',
            quiz: [
               { id: 'q1', question: 'ما هو أشهر وزن في الشعر الفارسي الكلاسيكي؟', options: ['الرباعي', 'المثنوي', 'الغزل', 'القصيدة'], correctAnswer: 'المثنوي' },
            ],
          },
    ]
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
    earnedBadges: ['2-1'] // Earned badge for lecture with id '2-1'
};
