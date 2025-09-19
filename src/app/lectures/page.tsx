"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getLectureGroups, getLecturesByGroupId } from "@/lib/lecture-service";
import type { Lecture, LectureGroup } from "@/lib/types";
import { Search, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";

function LectureCard({ lecture }: { lecture: Lecture }) {
  const lectureImage = PlaceHolderImages.find(img => img.id === lecture.image);
  return (
    <Link href={`/lectures/${lecture.id}`}>
      <Card className="overflow-hidden h-full flex flex-col group hover:shadow-xl transition-shadow duration-300">
        <CardHeader className="p-0">
          <div className="aspect-video overflow-hidden">
             {lectureImage && (
              <Image
                src={lectureImage.imageUrl}
                alt={lectureImage.description}
                width={400}
                height={250}
                data-ai-hint={lectureImage.imageHint}
                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
              />
            )}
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
  const { user, loading: authLoading } = useAuth();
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


  if (authLoading || !user) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const filteredGroups = lectureGroups.map(group => ({
    ...group,
    lectures: group.lectures.filter(lecture =>
      lecture.title.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(group => group.lectures.length > 0 || searchTerm.length === 0);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold">المحاضرات الدراسية</h1>
        <p className="text-lg text-muted-foreground mt-2">
          تصفح المحاضرات وابدأ رحلتك التعليمية.
        </p>
      </div>

      <div className="max-w-md mx-auto mb-8">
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

      {loadingGroups ? (
         <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
         </div>
      ) : (
        <Accordion type="multiple" defaultValue={filteredGroups.map(g => g.id || '')} className="w-full max-w-4xl mx-auto">
            {filteredGroups.map((group) => (
            <AccordionItem value={group.id || ''} key={group.id}>
                <AccordionTrigger className="text-xl font-bold">
                    <div className="flex items-center gap-4">
                        <Badge variant="secondary">{group.academicYear}</Badge>
                        <span>{group.mainTitle} - {group.semester}</span>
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
      )}
    </div>
  );
}
