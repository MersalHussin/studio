
'use client'

import { getLectureById } from "@/lib/lecture-service";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, FileText, Loader2 } from "lucide-react";
import { useEffect, useState, use } from "react";
import { Lecture } from "@/lib/types";

function getGoogleDriveEmbedUrl(url: string): string | null {
    if (!url) return null;
    const fileIdMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
    if (fileIdMatch && fileIdMatch[1]) {
      return `https://drive.google.com/file/d/${fileIdMatch[1]}/preview`;
    }
    // Fallback for generic URLs - this might not always work perfectly
    if (url.startsWith('http')) {
        return `https://docs.google.com/gview?url=${url}&embedded=true`;
    }
    return null;
}


export default function LecturePage({ params }: { params: Promise<{ id: string }> }) {
  const [lecture, setLecture] = useState<Lecture | null | undefined>(undefined);
  const { id } = use(params);
  
  useEffect(() => {
    const fetchLecture = async () => {
        if (id) {
            const foundLecture = await getLectureById(id);
            setLecture(foundLecture);
        }
    }
    fetchLecture();
  }, [id]);


  if (lecture === undefined) {
    return <div className="flex justify-center items-center h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>
  }

  if (!lecture) {
    notFound();
  }

  const embedUrl = getGoogleDriveEmbedUrl(lecture.pdfUrl);

  return (
    <div className="container mx-auto px-4 py-12">
        <div className="mb-8">
            <Link href="/lectures" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4">
                <ArrowLeft className="w-4 h-4" />
                العودة إلى المحاضرات
            </Link>
            <h1 className="text-4xl font-bold">{lecture.title}</h1>
            <p className="text-lg text-muted-foreground mt-2">{lecture.description}</p>
        </div>

        <div className="aspect-video border rounded-lg overflow-hidden shadow-lg mb-8">
            {embedUrl ? (
                <iframe
                    src={embedUrl}
                    className="w-full h-full"
                    allow="autoplay"
                    title={lecture.title}
                ></iframe>
            ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-muted">
                    <FileText className="w-16 h-16 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">تعذر عرض ملف PDF. الرابط قد يكون غير صالح.</p>
                </div>
            )}
        </div>

        <div className="text-center">
            <Button size="lg" asChild>
                <Link href={`/lectures/${lecture.id}/quiz`}>
                    لقد انتهيت من القراءة، ابدأ الاختبار!
                </Link>
            </Button>
        </div>
    </div>
  );
}
