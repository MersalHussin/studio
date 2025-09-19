"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ACADEMIC_YEARS } from "@/lib/constants";
import { LECTURES, MOCK_USER } from "@/lib/data";
import { zodResolver } from "@hookform/resolvers/zod";
import { Award, Edit, User as UserIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

const profileSchema = z.object({
  academicYear: z.string(),
});

export default function ProfilePage() {
  const [user, setUser] = useState(MOCK_USER);
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      academicYear: user.academicYear,
    },
  });

  function onSubmit(values: z.infer<typeof profileSchema>) {
    setUser(prev => ({ ...prev, academicYear: values.academicYear as typeof user.academicYear }));
    setIsEditing(false);
    toast({
        title: "تم تحديث الملف الشخصي",
        description: "تم تحديث فرقتك الدراسية بنجاح.",
    });
  }

  const earnedBadges = LECTURES.filter(lecture => user.earnedBadges.includes(lecture.id));

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <Card>
            <CardContent className="p-6 flex flex-col items-center text-center">
              <Avatar className="w-24 h-24 mb-4">
                <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`} />
                <AvatarFallback><UserIcon /></AvatarFallback>
              </Avatar>
              <h2 className="text-2xl font-bold">{user.name}</h2>
              <p className="text-muted-foreground">{user.email}</p>
              <div className="mt-4">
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
                        <Button type="submit" size="sm">حفظ</Button>
                        <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)}>إلغاء</Button>
                      </div>
                    </form>
                  </Form>
                ) : (
                  <div className="flex flex-col items-center">
                    <p className="text-lg">الفرقة: <span className="font-semibold text-primary">{user.academicYear}</span></p>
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
                      <Award className="w-12 h-12 text-accent mb-2" />
                      <p className="font-semibold text-sm">{lecture.title}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">لم تحصل على أي شارات بعد. ابدأ بحل الاختبارات!</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
