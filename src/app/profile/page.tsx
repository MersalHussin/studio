"use client";

import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ACADEMIC_YEARS } from "@/lib/constants";
import { zodResolver } from "@hookform/resolvers/zod";
import { Award, Edit, User as UserIcon, Loader2, BookOpen, Image as ImageIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import Link from "next/link";
import { getLectureById } from "@/lib/lecture-service";
import { Lecture } from "@/lib/types";
import Image from "next/image";

const profileSchema = z.object({
  academicYear: z.string(),
});

const boyAvatarUrl = 'https://i.suar.me/81XmV/l';
const girlAvatarUrl = 'https://i.suar.me/j5Q7x/l';

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();
  const { user, userData, loading: authLoading, updateUserPhoto } = useAuth();
  const router = useRouter();
  const [isUpdating, setIsUpdating] = useState(false);
  const [earnedBadges, setEarnedBadges] = useState<Lecture[]>([]);

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      academicYear: userData?.academicYear || '',
    },
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
    if (userData) {
      form.reset({ academicYear: userData.academicYear });
      
      const fetchBadges = async () => {
        if (userData.earnedBadges && userData.earnedBadges.length > 0) {
          const badgePromises = userData.earnedBadges.map(id => getLectureById(id));
          const badges = (await Promise.all(badgePromises)).filter(b => b !== null) as Lecture[];
          setEarnedBadges(badges);
        }
      }
      fetchBadges();
    }
  }, [user, userData, authLoading, router, form]);

  async function onSubmit(values: z.infer<typeof profileSchema>) {
    if (!user) return;
    setIsUpdating(true);
    try {
        const userDocRef = doc(db, "users", user.uid);
        await updateDoc(userDocRef, {
            academicYear: values.academicYear
        });
        setIsEditing(false);
        toast({
            title: "تم تحديث الملف الشخصي",
            description: "تم تحديث فرقتك الدراسية بنجاح.",
        });
    } catch (error) {
        toast({
            title: "خطأ",
            description: "لم نتمكن من تحديث ملفك الشخصي. حاول مرة أخرى.",
            variant: "destructive"
        });
    } finally {
        setIsUpdating(false);
    }
  }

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
                <Avatar className="w-24 h-24 mb-4">
                    <AvatarImage src={user.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${userData.name}`} alt={userData.name} />
                    <AvatarFallback><UserIcon /></AvatarFallback>
                </Avatar>
                <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <ImageIcon className="text-white h-8 w-8" />
                </div>
              </div>

              <h2 className="text-2xl font-bold">{userData.name}</h2>
              <p className="text-muted-foreground">{userData.email}</p>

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

              <div className="mt-4 w-full">
                {isEditing ? (
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="academicYear"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>الفرقة الدراسية</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="اختر فرقتك الدراسية" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {ACADEMIC_YEARS.map((year) => (
                                  <SelectItem key={year} value={year}>{year}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="flex gap-2 justify-center">
                        <Button type="submit" size="sm" disabled={isUpdating}>
                            {isUpdating ? <Loader2 className="animate-spin" /> : "حفظ"}
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)} disabled={isUpdating}>إلغاء</Button>
                      </div>
                    </form>
                  </Form>
                ) : (
                  <div className="flex flex-col items-center">
                    <p className="text-lg">الفرقة: <span className="font-semibold text-primary">{userData.academicYear}</span></p>
                    <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)} className="mt-2">
                      <Edit className="w-4 h-4 ml-2" />
                      تعديل
                    </Button>
                  </div>
                )}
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
