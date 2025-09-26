"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getLectureGroups } from "@/lib/lecture-service";
import type { Lecture, LectureGroup, Semester } from "@/lib/types";
import { Search, Loader2, ShieldAlert } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

function LectureCard({ lecture }: { lecture: Lecture }) {
  const imageUrl = lecture.image || 'https://cdn.thecollector.com/wp-content/uploads/2022/03/persepolis-chipiez-darius-drawing.jpg';
  return (
    <Link href={`/lectures/${lecture.id}`}>
      <Card className="overflow-hidden h-full flex flex-col group hover:shadow-xl transition-shadow duration-300">
        <CardHeader className="p-0">
          <div className="aspect-video overflow-hidden relative bg-muted">
              <Image
                src={imageUrl}
                alt={lecture.title}
                fill
                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
              />
          </div>
        </CardHeader>
        <CardContent className="p-4 flex flex-col flex-grow">
          <h3 className="text-lg font-bold mb-2 flex-grow">{lecture.title}</h3>
          <p className="text-sm text-muted-foreground">{lecture.description}</p>
        </CardContent>
      </Card>
    </Link>
  );
}

export default function LecturesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [lectureGroups, setLectureGroups] = useState<LectureGroup[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [selectedSemester, setSelectedSemester] = useState<Semester>("الأول");
  const { user, userData, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else if (user) {
      const fetchGroups = async () => {
        setLoadingGroups(true);
        const groups = await getLectureGroups();
        setLectureGroups(groups);
        setLoadingGroups(false);
      };
      fetchGroups();
    }
  }, [user, authLoading, router]);


  if (authLoading || !user || !userData) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!userData.isApproved && !userData.isAdmin) {
    return (
        <div className="container mx-auto px-4 py-12 flex justify-center items-center">
            <Alert variant="destructive" className="max-w-lg text-center">
                <ShieldAlert className="h-4 w-4" />
                <AlertTitle>الحساب قيد المراجعة</AlertTitle>
                <AlertDescription>
                    حسابك في انتظار الموافقة من قبل المسؤول. لن تتمكن من الوصول إلى المحاضرات حتى تتم الموافقة على حسابك.
                    <br />
                    شكرًا لصبرك.
                </AlertDescription>
            </Alert>
        </div>
    )
  }
  
  const userFilteredGroups = lectureGroups.filter(
      (group) => group.academicYear === userData.academicYear && group.semester === selectedSemester
  );

  const searchFilteredGroups = userFilteredGroups.map(group => ({
    ...group,
    lectures: group.lectures.filter(lecture =>
      lecture.title.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(group => group.lectures.length > 0 || searchTerm.length === 0);

  const semesterHasContent = lectureGroups.some(group => group.academicYear === userData.academicYear && group.semester === selectedSemester);


  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold">محاضرات {userData.academicYear}</h1>
        <p className="text-lg text-muted-foreground mt-2">
          تصفح المحاضرات المخصصة لك وابدأ رحلتك التعليمية.
        </p>
      </div>

      <div className="flex flex-col items-center gap-8 mb-8">
        <div className="max-w-md w-full">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="ابحث باسم المحاضرة..."
              className="pr-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <Tabs defaultValue="الأول" onValueChange={(value) => setSelectedSemester(value as Semester)}>
            <TabsList>
                <TabsTrigger value="الأول">الفصل الدراسي الأول</TabsTrigger>
                <TabsTrigger value="الثاني">الفصل الدراسي الثاني</TabsTrigger>
            </TabsList>
        </Tabs>
      </div>

      {loadingGroups ? (
         <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
         </div>
      ) : searchFilteredGroups.length > 0 ? (
        <Accordion type="multiple" defaultValue={searchFilteredGroups.map(g => g.id || '')} className="w-full max-w-4xl mx-auto">
            {searchFilteredGroups.map((group) => (
            <AccordionItem value={group.id || ''} key={group.id}>
                <AccordionTrigger className="text-xl font-bold">
                    <div className="flex items-center gap-4">
                        <span>{group.mainTitle}</span>
                    </div>
                </AccordionTrigger>
                <AccordionContent>
                {group.lectures.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
                        {group.lectures.map((lecture) => (
                        <LectureCard key={lecture.id} lecture={lecture} />
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground text-center mt-4">لا توجد محاضرات تطابق بحثك في هذه المجموعة.</p>
                )}
                </AccordionContent>
            </AccordionItem>
            ))}
        </Accordion>
      ) : (
        <div className="text-center text-muted-foreground py-8">
            {semesterHasContent ? (
                <p>لا توجد محاضرات تطابق بحثك.</p>
            ) : (
                <p>لا يوجد محتوى متاح للفصل الدراسي {selectedSemester} حاليًا.</p>
            )}
        </div>
      )}
    </div>
  );
}
