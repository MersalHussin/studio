

"use client";

import { notFound, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect, useMemo } from "react";
import { Loader2, Award, XCircle, RefreshCw, ArrowLeft, ArrowRight } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import { doc, updateDoc, arrayUnion } from "firebase/firestore";
import { getLectureById } from "@/lib/lecture-service";
import type { Lecture, UserData } from "@/lib/types";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";


function QuizForm({ lecture, user, onRetake }: { lecture: Lecture, user: UserData, onRetake?: () => void }) {
    const [isLoading, setIsLoading] = useState(false);
    const [showResultDialog, setShowResultDialog] = useState(false);
    const [quizResult, setQuizResult] = useState<{ score: number; message: string; passed: boolean } | null>(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const { toast } = useToast();
    const router = useRouter();

    const quizQuestions = useMemo(() => lecture.quiz || [], [lecture]);
    const isLastQuestion = currentQuestionIndex === quizQuestions.length - 1;

    const schemaObject = useMemo(() => quizQuestions.reduce((acc, q) => {
        acc[q.id] = z.string({ required_error: "يرجى اختيار إجابة." });
        return acc;
    }, {} as Record<string, z.ZodString>), [quizQuestions]) || {};

    const quizSchema = z.object(schemaObject);
    
    const form = useForm<z.infer<typeof quizSchema>>({
        resolver: zodResolver(quizSchema),
        defaultValues: {},
    });

    const handleNext = async () => {
        if (quizQuestions[currentQuestionIndex]) {
            const isValid = await form.trigger(quizQuestions[currentQuestionIndex].id);
            if (isValid && !isLastQuestion) {
                setCurrentQuestionIndex(prev => prev + 1);
            }
        }
    };

    const handleBack = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(prev => prev - 1);
        }
    };

    async function onSubmit(values: z.infer<typeof quizSchema>) {
        if (!user || !quizQuestions || quizQuestions.length === 0) {
            return;
        }
    
        setIsLoading(true);

        let correctAnswers = 0;
        quizQuestions.forEach(q => {
            if (values[q.id] === q.correctAnswer) {
                correctAnswers++;
            }
        });
        
        const score = Math.round((correctAnswers / quizQuestions.length) * 100);

        let message = "";
        const passed = score >= 50;

        if (score >= 90) {
            message = "أداء ممتاز! لقد أظهرت فهمًا عميقًا للمادة.";
        } else if (score >= 70) {
            message = "جيد جدًا! استمر في التقدم.";
        } else if (score >= 50) {
            message = "جيد، لقد نجحت في الاختبار. يمكنك تحقيق نتيجة أفضل في المرة القادمة!";
        } else {
            message = "للأسف لم تتجاوز الاختبار. نوصيك بمراجعة المحاضرة مرة أخرى والمحاولة مجددًا.";
        }

        setQuizResult({ score, message, passed });

        // Add badge only if they passed and don't have it already
        if (passed && !user.earnedBadges?.includes(lecture.id)) {
            try {
                const userDocRef = doc(db, "users", user.uid);
                await updateDoc(userDocRef, {
                    earnedBadges: arrayUnion(lecture.id)
                });
                toast({ title: "تهانينا!", description: "تمت إضافة الشارة إلى ملفك الشخصي." });
            } catch (error) {
                console.error("Error saving badge:", error);
                toast({ title: "خطأ", description: "لم نتمكن من حفظ الشارة.", variant: "destructive" });
            }
        }
        
        setIsLoading(false);
        setShowResultDialog(true);
    }

    const progressValue = quizQuestions.length > 0 ? ((currentQuestionIndex + 1) / quizQuestions.length) * 100 : 0;
    const currentQuestion = quizQuestions[currentQuestionIndex];


    return (
        <>
            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle className="text-2xl">اختبار قصير: {lecture.title}</CardTitle>
                    <CardDescription>
                        سؤال {currentQuestionIndex + 1} من {quizQuestions.length}
                    </CardDescription>
                    <Progress value={progressValue} className="mt-2" />
                </CardHeader>
                <CardContent>
                {quizQuestions && quizQuestions.length > 0 ? (
                    <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                        {currentQuestion && (
                            <FormField
                                key={currentQuestion.id}
                                control={form.control}
                                name={currentQuestion.id}
                                render={({ field }) => (
                                <FormItem className="space-y-4">
                                    <Label className="text-xl font-bold text-primary text-right w-full block">
                                        {currentQuestion.question}
                                    </Label>
                                    <FormControl>
                                        <div className="flex flex-col space-y-2 items-end">
                                            {currentQuestion.options.map((option) => (
                                                <Button
                                                    key={option}
                                                    type="button"
                                                    variant={field.value === option ? "default" : "outline"}
                                                    className="w-full justify-end"
                                                    onClick={() => field.onChange(option)}
                                                >
                                                    {option}
                                                </Button>
                                            ))}
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                        )}

                        <div className="flex justify-between items-center">
                            <Button type="button" variant="outline" onClick={handleBack} disabled={currentQuestionIndex === 0}>
                                <ArrowRight className="ml-2 h-4 w-4" />
                                السابق
                            </Button>
                            
                            {isLastQuestion ? (
                                <Button type="submit" className="w-auto" disabled={isLoading}>
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            جاري التقييم...
                                        </>
                                    ) : (
                                        "إرسال الإجابات"
                                    )}
                                </Button>
                            ) : (
                                <Button type="button" onClick={handleNext}>
                                    التالي
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                </Button>
                            )}
                        </div>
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
                {quizResult && (
                    <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2 text-2xl justify-center mb-4">
                            {quizResult.passed ? <Award className="text-green-500 w-8 h-8" /> : <XCircle className="text-red-500 w-8 h-8" />}
                            {quizResult.passed ? "تهانينا! لقد نجحت!" : "حظًا أوفر في المرة القادمة"}
                        </AlertDialogTitle>
                        <div className="text-center">
                            <p className="text-lg">نتيجتك هي:</p>
                            <p className="text-5xl font-bold my-2">{quizResult.score}%</p>
                            <AlertDialogDescription className="text-base">
                                {quizResult.message}
                            </AlertDialogDescription>
                        </div>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-col-reverse sm:flex-row gap-2 mt-4">
                        <AlertDialogAction asChild>
                            <Button onClick={() => router.push('/lectures')} variant="outline">
                                العودة للمحاضرات
                            </Button>
                        </AlertDialogAction>
                        <AlertDialogAction asChild>
                            <Button onClick={() => {
                                setShowResultDialog(false);
                                form.reset();
                                setCurrentQuestionIndex(0);
                                if(onRetake) onRetake();
                            }}>
                                <RefreshCw className="ml-2 h-4 w-4" />
                                إعادة الاختبار
                            </Button>
                        </AlertDialogAction>
                        {quizResult.passed && (
                            <AlertDialogAction asChild>
                                <Button onClick={() => router.push('/profile')}>
                                    عرض الملف الشخصي
                                </Button>
                            </AlertDialogAction>
                        )}
                    </AlertDialogFooter>
                    </AlertDialogContent>
                )}
            </AlertDialog>
        </>
    )
}


export default function QuizPage({ params }: { params: { id: string } }) {
  const [lecture, setLecture] = useState<Lecture | null | undefined>(undefined);
  const router = useRouter();
  const { user, userData, loading: authLoading } = useAuth();
  const [showQuiz, setShowQuiz] = useState(false);
  
  useEffect(() => {
    const id = params.id;
    if (!authLoading && !user) {
      router.push('/login');
    } else if (user) {
        const fetchLecture = async () => {
            if (id) {
                const foundLecture = await getLectureById(id);
                setLecture(foundLecture);
                if (foundLecture && !userData?.earnedBadges?.includes(id)) {
                    setShowQuiz(true);
                }
            }
        }
        fetchLecture();
    }
  }, [user, authLoading, router, params.id, userData]);
  
  if (lecture === undefined || authLoading || !user || !userData) {
    return <div className="flex justify-center items-center h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>
  }

  if (!lecture) {
    notFound();
  }
  
  const id = params.id;
  if (!showQuiz && userData.earnedBadges?.includes(id)) {
    return (
        <div className="container mx-auto px-4 py-12 text-center">
            <Card className="max-w-md mx-auto">
                <CardHeader>
                    <CardTitle className="flex items-center justify-center gap-2">
                        <Award className="text-green-500 w-7 h-7" />
                        لقد أكملت هذا الاختبار بالفعل!
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground mb-6">لقد حصلت على شارة هذه المحاضرة. هل ترغب في إعادة الاختبار للمراجعة؟</p>
                    <div className="flex justify-center gap-4">
                        <Button asChild variant="outline">
                            <Link href="/lectures">العودة للمحاضرات</Link>
                        </Button>
                        <Button onClick={() => setShowQuiz(true)}>
                            <RefreshCw className="ml-2 h-4 w-4" />
                            إعادة الاختبار
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12">
        <QuizForm lecture={lecture} user={userData} onRetake={() => setShowQuiz(false)} />
    </div>
  );
}
