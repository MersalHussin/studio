import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, Briefcase, FileQuestion, Sparkles } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const features = [
  {
    title: 'محاضرات القسم',
    description: 'وصول سهل ومنظم لجميع محاضرات الفرق الدراسية.',
    icon: <BookOpen className="w-10 h-10 text-primary" />,
  },
  {
    title: 'اختبارات على المحاضرات',
    description: 'اختبر فهمك واحصل على شارات تفاعلية بعد كل محاضرة.',
    icon: <FileQuestion className="w-10 h-10 text-primary" />,
  },
  {
    title: 'تطوير الذات',
    description: 'مقالات وموارد لتنمية مهاراتك الشخصية واللغوية.',
    icon: <Sparkles className="w-10 h-10 text-primary" />,
  },
  {
    title: 'تكليفات',
    description: 'استكشف الفرص الوظيفية المتاحة لمتخصصي اللغة الفارسية.',
    icon: <Briefcase className="w-10 h-10 text-primary" />,
  },
];

export default function Home() {
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-1');

  return (
    <div className="flex flex-col items-center">
      {/* Hero Section */}
      <section className="w-full bg-secondary py-20 md:py-32">
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
          <div className="text-center md:text-right">
            <h1 className="text-4xl md:text-6xl font-headline font-bold text-foreground mb-4">
              فارسي هب
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-8">
              منصة تعليمية متكاملة لطلاب قسم اللغة الفارسية، توفر وصولاً سهلاً للمحاضرات، الاختبارات، وموارد التطوير الذاتي.
            </p>
            <div className="flex justify-center md:justify-start gap-4">
              <Button asChild size="lg">
                <Link href="/register">ابدأ الآن</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/lectures">تصفح المحاضرات</Link>
              </Button>
            </div>
          </div>
          <div className="flex justify-center md:justify-start">
             {heroImage && (
               <Image
                src={heroImage.imageUrl}
                alt={heroImage.description}
                width={600}
                height={400}
                data-ai-hint={heroImage.imageHint}
                className="rounded-lg shadow-2xl object-cover"
              />
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="w-full py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">مميزات المنصة</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature) => (
              <Card key={feature.title} className="text-center hover:shadow-lg transition-shadow duration-300">
                <CardHeader>
                  <div className="mx-auto bg-primary/10 rounded-full p-4 w-fit mb-4">
                    {feature.icon}
                  </div>
                  <CardTitle className=''>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
