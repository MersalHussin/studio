
import type { LectureGroup, User, DevelopmentField } from './types';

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
            pdfUrl: 'https://drive.google.com/file/d/1B2F_.../view?usp=sharing',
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
            quiz: [
               { id: 'q1', question: 'ما هو أشهر وزن في الشعر الفارسي الكلاسيكي؟', options: ['الرباعي', 'المثنوي', 'الغزل', 'القصيدة'], correctAnswer: 'المثنوي' },
            ],
          },
    ]
  },
];


export const DEVELOPMENT_ROADMAPS: DevelopmentField[] = [
    {
        id: 'programming',
        title: 'البرمجة وتطوير المواقع',
        icon: 'programming',
        description: 'ابدأ رحلتك في عالم البرمجة وتعلم كيفية بناء المواقع والتطبيقات. هذا المسار يغطي الأساسيات والتقنيات المتقدمة.',
        roadmap: [
            { title: 'أساسيات HTML', url: '#' },
            { title: 'تعلم CSS للتصميم', url: '#' },
            { title: 'مقدمة في JavaScript', url: '#' },
            { title: 'تعلم React لبناء الواجهات', url: '#' },
            { title: 'بناء الواجهات الخلفية مع Node.js', url: '#' },
        ]
    },
    {
        id: 'design',
        title: 'التصميم والجرافيك',
        icon: 'design',
        description: 'أطلق العنان لإبداعك وتعلم أساسيات التصميم الجرافيكي وتصميم واجهات المستخدم لتصنع تجارب بصرية مذهلة.',
        roadmap: [
            { title: 'مبادئ التصميم الجرافيكي', url: '#' },
            { title: 'تعلم Adobe Photoshop', url: '#' },
            { title: 'أساسيات تصميم الشعارات', url: '#' },
            { title: 'تصميم واجهات المستخدم (UI/UX) مع Figma', url: '#' },
        ]
    },
    {
        id: 'linkedin',
        title: 'بناء ملف شخصي احترافي على LinkedIn',
        icon: 'linkedin',
        description: 'تعلم كيفية إنشاء ملف شخصي قوي على LinkedIn يجذب فرص العمل ويساعدك على بناء شبكة علاقات مهنية.',
        roadmap: [
            { title: 'كتابة عنوان احترافي (Headline)', url: '#' },
            { title: 'صياغة قسم "حول" (About) جذاب', url: '#' },
            { title: 'إضافة المهارات والتوصيات', url: '#' },
            { title: 'استراتيجيات التواصل وبناء الشبكات', url: '#' },
        ]
    }
];


export const MOCK_USER: User = {
    id: 'user-1',
    name: 'أحمد علي',
    email: 'ahmed@example.com',
    academicYear: 'الثانية',
    earnedBadges: ['2-1'] // Earned badge for lecture with id '2-1'
};
