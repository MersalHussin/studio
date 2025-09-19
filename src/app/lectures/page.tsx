"use client";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LECTURES } from "@/lib/data";
import type { Lecture } from "@/lib/types";
import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Badge } from "@/components/ui/badge";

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
          <Badge variant="secondary" className="w-fit mb-2">{lecture.academicYear}</Badge>
          <h3 className="text-lg font-bold mb-2 flex-grow">{lecture.title}</h3>
          <p className="text-sm text-muted-foreground">{lecture.description}</p>
        </CardContent>
      </Card>
    </Link>
  );
}

export default function LecturesPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const filterLectures = (semester: "الأول" | "الثاني") => {
    return LECTURES.filter(
      (lecture) =>
        lecture.semester === semester &&
        lecture.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold">المحاضرات الدراسية</h1>
        <p className="text-lg text-muted-foreground mt-2">
          اختر الفصل الدراسي وابدأ رحلتك التعليمية.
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

      <Tabs defaultValue="semester1" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-sm mx-auto">
          <TabsTrigger value="semester1">الفصل الدراسي الأول</TabsTrigger>
          <TabsTrigger value="semester2">الفصل الدراسي الثاني</TabsTrigger>
        </TabsList>
        <TabsContent value="semester1">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">
            {filterLectures("الأول").map((lecture) => (
              <LectureCard key={lecture.id} lecture={lecture} />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="semester2">
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">
            {filterLectures("الثاني").map((lecture) => (
              <LectureCard key={lecture.id} lecture={lecture} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
