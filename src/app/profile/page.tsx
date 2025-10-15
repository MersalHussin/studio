
"use client";

import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Award, User as UserIcon, Loader2, BookOpen, Image as ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getLectureById } from "@/lib/lecture-service";
import { Lecture } from "@/lib/types";
import Image from "next/image";

const boyAvatarUrl = 'https://i.suar.me/81XmV/l';
const girlAvatarUrl = 'https://i.suar.me/j5Q7x/l';

export default function ProfilePage() {
  const { toast } = useToast();
  const { user, userData, loading: authLoading, updateUserPhoto } = useAuth();
  const router = useRouter();
  const [isUpdating, setIsUpdating] = useState(false);
  const [earnedBadges, setEarnedBadges] = useState<Lecture[]>([]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
    if (userData) {
      const fetchBadges = async () => {
        if (userData.earnedBadges && userData.earnedBadges.length > 0) {
          const badgePromises = userData.earnedBadges.map(id => getLectureById(id));
          const badges = (await Promise.all(badgePromises)).filter(b => b !== null) as Lecture[];
          setEarnedBadges(badges);
        }
      }
      fetchBadges();
    }
  }, [user, userData, authLoading, router]);

  const handleAvatarChange = async (newUrl: string) => {
    if (!user) return;
    setIsUpdating(true);
    try {
        await updateUserPhoto(newUrl);
        toast({
            title: "تم تحديث الصورة الرمزية",
            description: "تم تغيير صورتك الشخصية بنجاح.",
        });
    } catch (error) {
         toast({
            title: "خطأ",
            description: "لم نتمكن من تحديث صورتك. حاول مرة أخرى.",
            variant: "destructive"
        });
    } finally {
        setIsUpdating(false);
    }
  }

  if (authLoading || !user || !userData) {
    return (
        <div className="flex justify-center items-center h-screen">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <Card>
            <CardContent className="p-6 flex flex-col items-center text-center">
              <div className="relative group">
                <Avatar className="w-24 h-24">
                    <AvatarImage src={user.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${userData.displayName}`} alt={userData.displayName} />
                    <AvatarFallback><UserIcon /></AvatarFallback>
                </Avatar>
                 {isUpdating ? (
                    <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center">
                        <Loader2 className="text-white h-8 w-8 animate-spin" />
                    </div>
                 ) : (
                    <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <ImageIcon className="text-white h-8 w-8" />
                    </div>
                 )}
              </div>
              
              <div className="text-center mt-4">
                <h2 className="text-2xl font-bold">{userData.displayName}</h2>
                <p className="text-lg text-muted-foreground">الفرقة: {userData.academicYear}</p>
                <p className="text-sm text-muted-foreground mt-2">{user.email}</p>
              </div>

              <div className="flex gap-2 my-4">
                <Button size="sm" variant="outline" onClick={() => handleAvatarChange(boyAvatarUrl)} disabled={isUpdating}>
                    <Image src={boyAvatarUrl} alt="ولد" width={20} height={20} className="rounded-full ml-2"/>
                    ولد
                </Button>
                 <Button size="sm" variant="outline" onClick={() => handleAvatarChange(girlAvatarUrl)} disabled={isUpdating}>
                    <Image src={girlAvatarUrl} alt="بنت" width={20} height={20} className="rounded-full ml-2"/>
                    بنت
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>الشارات المكتسبة</CardTitle>
              <CardDescription>هنا تظهر الشارات التي حصلت عليها بعد إتمام الاختبارات.</CardDescription>
            </CardHeader>
            <CardContent>
              {earnedBadges.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {earnedBadges.map((lecture) => (
                    <div key={lecture.id} className="flex flex-col items-center text-center p-4 border rounded-lg bg-secondary/50">
                      <Award className="w-12 h-12 text-primary mb-2" />
                      <p className="font-semibold text-sm">{lecture.title}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">لم تحصل على أي شارات بعد. ابدأ رحلتك الآن!</p>
                    <Button asChild>
                        <Link href="/lectures">
                            <BookOpen className="w-4 h-4 ml-2"/>
                            اكتشف المحاضرات
                        </Link>
                    </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
