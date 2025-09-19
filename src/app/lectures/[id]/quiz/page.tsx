
"use client";

import { notFound, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { generateBadge } from "@/ai/flows/badge-generation-flow";
import { useState, useEffect } from "react";
import { Loader2, Award, XCircle } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import { doc, updateDoc, arrayUnion } from "firebase/firestore";
import { getLectureById } from "@/lib/lecture-service";
import type { Lecture, UserData } from "@/lib/types";


function QuizForm({ lecture, user }: { lecture: Lecture, user: UserData }) {
    const [isLoading, setIsLoading] = useState(false);
    const [showResultDialog, setShowResultDialog] = useState(false);
    const [badgeAwarded, setBadgeAwarded] = useState(false);
    const [reason, setReason] = useState("");
    const { toast } = useToast();
    const router = useRouter();

    // Create a dynamic schema based on the quiz questions
    const schemaObject = lecture.quiz?.reduce((acc, q) => {
        acc[q.id] = z.string({ required_error: "يرجى اختيار إجابة." });
        return acc;
    }, {} as Record<string, z.ZodString>) || {};
    const quizSchema = z.object(schemaObject);
    
    const form = useForm<z.infer<typeof quizSchema>>({
        resolver: zodResolver(quizSchema),
    });

    async function onSubmit(values: z.infer<typeof quizSchema>) {
        if (!user) {
            toast({ title: "يرجى تسجيل الدخول أولاً", variant: "destructive" });
            return;
        }
        if (!lecture?.quiz || lecture.quiz.length === 0) {
            toast({ title: "لا يوجد اختبار لهذه المحاضرة.", variant: "destructive" });
            return;
        }
    
        setIsLoading(true);
        try {
            const studentAnswers = lecture.quiz.map(q => `Q: ${q.question} A: ${values[q.id]}`).join('\n');
            const expectedAnswers = lecture.quiz.map(q => `Q: ${q.question} A: ${q.correctAnswer}`).join('\n');
            
            const result = await generateBadge({
                lectureName: lecture.title,
                studentAnswers,
                expectedAnswers,
            });
    
            setBadgeAwarded(result.badgeAwarded);
            setReason(result.reason);
            setShowResultDialog(true);
            
            if (result.badgeAwarded) {
              const userDocRef = doc(db, "users", user.uid);
              await updateDoc(userDocRef, {
                earnedBadges: arrayUnion(lecture.id)
              });
              toast({ title: "تهانينا!", description: "تمت إضافة الشارة إلى ملفك الشخصي." });
            }
    
        } catch (error) {
          console.error("Error generating badge:", error);
          toast({
            title: "حدث خطأ",
            description: "لم نتمكن من تقييم إجاباتك. يرجى المحاولة مرة أخرى.",
            variant: "destructive",
          });
        } finally {
          setIsLoading(false);
        }
    }


    return (
        <>
            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle className="text-2xl">اختبار قصير: {lecture.title}</CardTitle>
                    <CardDescription>أجب عن الأسئلة التالية لاختبار فهمك للمحاضرة.</CardDescription>
                </CardHeader>
                <CardContent>
                {lecture.quiz && lecture.quiz.length > 0 ? (
                    <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                        {lecture.quiz.map((q, index) => (
                        <FormField
                            key={q.id}
                            control={form.control}
                            name={q.id}
                            render={({ field }) => (
                            <FormItem className="space-y-3">
                                <Label className="text-lg">
                                {index + 1}. {q.question}
                                </Label>
                                <FormControl>
                                <RadioGroup
                                    onValueChange={field.onChange}
                                    defaultValue={field.value}
                                    className="flex flex-col space-y-2"
                                >
                                    {q.options.map((option) => (
                                    <FormItem key={option} className="flex items-center space-x-3 space-y-0 rtl:space-x-reverse">
                                        <FormControl>
                                        <RadioGroupItem value={option} />
                                        </FormControl>
                                        <Label className="font-normal">{option}</Label>
                                    </FormItem>
                                    ))}
                                </RadioGroup>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        ))}

                        <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading ? (
                            <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            جاري التقييم...
                            </>
                        ) : (
                            "إرسال الإجابات"
                        )}
                        </Button>
                    </form>
                    </Form>
                ) : (
                    <div className="text-center text-muted-foreground py-8">
                        <p>لا يوجد اختبار متاح لهذه المحاضرة حاليًا.</p>
                    </div>
                )}
                </CardContent>
            </Card>

            <AlertDialog open={showResultDialog} onOpenChange={setShowResultDialog}>
                <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                        {badgeAwarded ? <Award className="text-green-500" /> : <XCircle className="text-red-500" />}
                        {badgeAwarded ? "تهانينا! لقد حصلت على شارة!" : "للأسف، لم تحصل على الشارة"}
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                    {reason}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogAction asChild>
                        <Button onClick={() => router.push('/profile')}>
                            {badgeAwarded ? "عرض الشارة في ملفي الشخصي" : "العودة إلى الملف الشخصي"}
                        </Button>
                    </AlertDialogAction>
                </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}


export default function QuizPage({ params }: { params: { id: string } }) {
  const [lecture, setLecture] = useState<Lecture | null | undefined>(undefined);
  const router = useRouter();
  const { user, userData, loading: authLoading } = useAuth();
  const { id } = params;

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else {
        const fetchLecture = async () => {
            const foundLecture = await getLectureById(id);
            setLecture(foundLecture);
        }
        fetchLecture();
    }
  }, [user, authLoading, router, id]);
  
  if (lecture === undefined || authLoading || !user || !userData) {
    return <div className="flex justify-center items-center h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>
  }

  if (!lecture) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-12">
        <QuizForm lecture={lecture} user={userData} />
    </div>
  );
}
