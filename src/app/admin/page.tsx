"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
  } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { LectureGroup } from "@/lib/types";
import { PlusCircle, Edit, Trash2, Loader2, BookCopy, GripVertical, FileQuestion } from "lucide-react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ACADEMIC_YEARS } from "@/lib/constants";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { addLectureGroup, deleteLectureGroup, getLectureGroups, updateLectureGroup, seedLectures } from "@/lib/lecture-service";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";

const quizQuestionSchema = z.object({
    id: z.string().default(() => `question_${new Date().getTime()}`),
    question: z.string().min(1, "نص السؤال مطلوب"),
    options: z.array(z.string().min(1, "خيار الإجابة مطلوب")).length(4, "يجب توفير 4 خيارات"),
    correctAnswer: z.string().min(1, "يجب تحديد الإجابة الصحيحة"),
});

const lectureSchema = z.object({
    id: z.string().default(() => `lecture_${new Date().getTime()}`),
    title: z.string().min(1, "العنوان مطلوب"),
    description: z.string().min(1, "الوصف مطلوب"),
    pdfUrl: z.string().optional(),
    image: z.string().optional(), // Now optional
    quiz: z.array(quizQuestionSchema).default([]),
});

const lectureGroupSchema = z.object({
    mainTitle: z.string().min(1, "العنوان الرئيسي مطلوب"),
    academicYear: z.string().min(1, "الفرقة الدراسية مطلوبة"),
    semester: z.string().min(1, "الفصل الدراسي مطلوب"),
    imageUrl: z.string().optional(),
    lectures: z.array(lectureSchema).default([])
});


function LectureGroupForm({ group, onSave, closeDialog }: { group?: LectureGroup | null, onSave: (data: LectureGroup) => void, closeDialog: () => void }) {
    const { toast } = useToast();
    const form = useForm<z.infer<typeof lectureGroupSchema>>({
      resolver: zodResolver(lectureGroupSchema),
      defaultValues: group ? {
          ...group,
          lectures: group.lectures.map(l => ({...l, quiz: l.quiz || []})) // Ensure quiz is an array
      } : {
        mainTitle: "",
        academicYear: "الأولى",
        semester: "الأول",
        imageUrl: "",
        lectures: [],
      },
    });

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "lectures"
    });

    const [activeAccordionItem, setActiveAccordionItem] = useState<string | undefined>(fields.length > 0 ? fields[fields.length - 1].id : undefined);
  
    async function onSubmit(values: z.infer<typeof lectureGroupSchema>) {
        try {
            // Populate the image for each lecture from the group's imageUrl
            const lecturesWithImage = values.lectures.map(lecture => ({
                ...lecture,
                image: values.imageUrl || '' // Keep it as an empty string for Firestore
            }));
            const groupData = { ...values, lectures: lecturesWithImage, imageUrl: values.imageUrl || '' };

            if (group?.id) {
                await updateLectureGroup({ ...groupData, id: group.id });
                toast({ title: "تم تحديث المجموعة بنجاح!" });
            } else {
                await addLectureGroup(groupData);
                toast({ title: "تم إضافة المجموعة بنجاح!" });
            }
            onSave({ ...groupData, id: group?.id });
            closeDialog();
        } catch (error) {
            console.error("Error saving lecture group", error);
            toast({ title: "حدث خطأ", description: "لم نتمكن من حفظ المجموعة.", variant: "destructive" });
        }
    }

    const handleAddLecture = () => {
        const newLectureId = `lecture_${new Date().getTime()}`;
        append({ id: newLectureId, title: '', description: '', pdfUrl: '', image: '', quiz: [] });
        // Automatically open the newly added lecture
        setActiveAccordionItem(newLectureId);
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <DialogHeader>
                <DialogTitle>{group ? 'تعديل مجموعة المحاضرات' : 'إضافة مجموعة محاضرات'}</DialogTitle>
                <DialogDescription>
                    أدر مجموعة محاضرات كاملة بما في ذلك المحاضرات الفردية والاختبارات بداخلها.
                </DialogDescription>
            </DialogHeader>
            <div className="max-h-[70vh] overflow-y-auto p-4 space-y-4">
                <FormField control={form.control} name="mainTitle" render={({ field }) => (
                    <FormItem><FormLabel>عنوان المجموعة</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                 <FormField control={form.control} name="imageUrl" render={({ field }) => (
                    <FormItem><FormLabel>رابط صورة المجموعة</FormLabel><FormControl><Input {...field} placeholder="https://example.com/image.jpg" /></FormControl><FormMessage /></FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="academicYear" render={({ field }) => (
                        <FormItem>
                            <FormLabel>الفرقة</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                            <SelectContent>{ACADEMIC_YEARS.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent></Select>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="semester" render={({ field }) => (
                        <FormItem>
                            <FormLabel>الفصل الدراسي</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                            <SelectContent><SelectItem value="الأول">الأول</SelectItem><SelectItem value="الثاني">الثاني</SelectItem></SelectContent></Select>
                            <FormMessage />
                        </FormItem>
                    )} />
                </div>

                <div className="space-y-2">
                    <h3 className="text-lg font-medium border-b pb-2">المحاضرات</h3>
                    <Accordion 
                        type="single" 
                        collapsible 
                        className="w-full" 
                        value={activeAccordionItem}
                        onValueChange={setActiveAccordionItem}
                    >
                        {fields.map((field, index) => (
                            <LectureAccordionItem key={field.id} lectureIndex={index} form={form} removeLecture={remove} />
                        ))}
                    </Accordion>
                     <Button type="button" variant="outline" size="sm" onClick={handleAddLecture}>
                        <PlusCircle className="mr-2 h-4 w-4" /> إضافة محاضرة
                    </Button>
                </div>
            </div>
            <DialogFooter>
                <DialogClose asChild><Button type="button" variant="secondary">إلغاء</Button></DialogClose>
                <Button type="submit">حفظ</Button>
            </DialogFooter>
            </form>
        </Form>
    )
}

function LectureAccordionItem({ lectureIndex, form, removeLecture }: { lectureIndex: number, form: any, removeLecture: (index: number) => void }) {
    const lecture = form.watch(`lectures.${lectureIndex}`);
    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: `lectures.${lectureIndex}.quiz`,
    });

    const handleAddQuestion = () => {
        append({ id: `question_${new Date().getTime()}`, question: '', options: ['', '', '', ''], correctAnswer: '' });
    };

    const options = form.watch(`lectures.${lectureIndex}.quiz`)?.flatMap((q:any, qi:number) => {
        return form.watch(`lectures.${lectureIndex}.quiz.${qi}.options`) || [];
    }) || [];


    return (
        <AccordionItem value={lecture.id} className="border-b-0 border rounded-md mb-2 overflow-hidden">
            <div className="flex items-center bg-slate-50">
                <AccordionTrigger className="p-3 hover:no-underline flex-1">
                    <div className="flex items-center gap-2 w-full">
                        <GripVertical className="h-5 w-5 text-muted-foreground" />
                        <span className="font-medium text-sm flex-1 text-right truncate">
                            {lecture.title || 'محاضرة جديدة'}
                        </span>
                    </div>
                </AccordionTrigger>
                <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10 mr-2" onClick={(e) => { e.stopPropagation(); removeLecture(lectureIndex);}}>
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>
            <AccordionContent className="p-4 pt-2">
                 <div className="space-y-4">
                    <FormField control={form.control} name={`lectures.${lectureIndex}.title`} render={({ field }) => (
                        <FormItem><FormLabel>عنوان المحاضرة</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name={`lectures.${lectureIndex}.description`} render={({ field }) => (
                        <FormItem><FormLabel>الوصف</FormLabel><FormControl><Textarea {...field} rows={2} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name={`lectures.${lectureIndex}.pdfUrl`} render={({ field }) => (
                        <FormItem><FormLabel>رابط PDF</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    
                    <Separator />

                    <div className="space-y-3">
                        <h4 className="font-medium flex items-center gap-2"><FileQuestion className="h-5 w-5 text-primary" /> أسئلة الاختبار</h4>
                        {fields.map((field, questionIndex) => (
                            <Card key={field.id} className="p-4 bg-slate-50/50">
                                <div className="space-y-3">
                                    <div className="flex justify-between items-start">
                                        <FormField control={form.control} name={`lectures.${lectureIndex}.quiz.${questionIndex}.question`} render={({ field }) => (
                                            <FormItem className="flex-grow"><FormLabel>السؤال {questionIndex + 1}</FormLabel><FormControl><Textarea {...field} rows={1} placeholder="نص السؤال..." /></FormControl><FormMessage /></FormItem>
                                        )} />
                                        <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10 mr-2 shrink-0" onClick={() => remove(questionIndex)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        {[0, 1, 2, 3].map(optionIndex => (
                                             <FormField key={optionIndex} control={form.control} name={`lectures.${lectureIndex}.quiz.${questionIndex}.options.${optionIndex}`} render={({ field }) => (
                                                <FormItem><FormControl><Input {...field} placeholder={`الخيار ${optionIndex + 1}`} /></FormControl><FormMessage /></FormItem>
                                             )} />
                                        ))}
                                    </div>
                                    <Controller
                                        control={form.control}
                                        name={`lectures.${lectureIndex}.quiz.${questionIndex}.correctAnswer`}
                                        render={({ field }) => (
                                            <RadioGroup onValueChange={field.onChange} value={field.value} className="grid grid-cols-2 lg:grid-cols-4 gap-2 pt-2">
                                                 <FormLabel className="col-span-full text-sm">الإجابة الصحيحة:</FormLabel>
                                                {form.watch(`lectures.${lectureIndex}.quiz.${questionIndex}.options`).map((option: string, optionIdx: number) => (
                                                    <FormItem key={optionIdx} className="flex items-center space-x-2 space-y-0 rtl:space-x-reverse bg-white border p-2 rounded-md">
                                                        <FormControl>
                                                            <RadioGroupItem value={option} disabled={!option} />
                                                        </FormControl>
                                                        <FormLabel className="font-normal truncate text-xs">{option || `الخيار ${optionIdx + 1}`}</FormLabel>
                                                    </FormItem>
                                                ))}
                                            </RadioGroup>
                                        )}
                                    />
                                    <FormMessage>{form.formState.errors.lectures?.[lectureIndex]?.quiz?.[questionIndex]?.correctAnswer?.message}</FormMessage>
                                </div>
                            </Card>
                        ))}

                        <Button type="button" variant="outline" size="sm" onClick={handleAddQuestion}>
                            <PlusCircle className="mr-2 h-4 w-4" /> إضافة سؤال
                        </Button>
                    </div>
                </div>
            </AccordionContent>
        </AccordionItem>
    );
}


export default function AdminPage() {
  const [lectureGroups, setLectureGroups] = useState<LectureGroup[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState<LectureGroup | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const { user, userData, loading: authLoading } = useAuth();
  const router = useRouter();

  const fetchAndSetLectureGroups = async () => {
    setLoadingData(true);
    const groups = await getLectureGroups();
    setLectureGroups(groups);
    setLoadingData(false);
  }

  useEffect(() => {
    if (!authLoading && (!user || !userData?.isAdmin)) {
      toast({title: "غير مصرح لك بالدخول", variant: "destructive"});
      router.push('/');
    } else if (user && userData?.isAdmin) {
        fetchAndSetLectureGroups();
    }
  }, [user, userData, authLoading, router, toast]);


  if (authLoading || !user || !userData?.isAdmin) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  
  const handleSave = () => {
    fetchAndSetLectureGroups();
  };

  const handleDelete = async (id: string) => {
      if (!id) return;
      try {
        await deleteLectureGroup(id);
        toast({ title: "تم الحذف", description: "تم حذف مجموعة المحاضرات بنجاح.", variant: "destructive" });
        fetchAndSetLectureGroups();
      } catch (error) {
        toast({ title: "خطأ", description: "لم نتمكن من حذف المجموعة.", variant: "destructive" });
      }
  }

  const handleSeed = async () => {
    try {
        await seedLectures();
        toast({ title: "نجاح", description: "تمت إضافة البيانات الأولية للمحاضرات." });
        fetchAndSetLectureGroups();
    } catch (error) {
        console.error("Seeding error:", error);
        toast({ title: "خطأ", description: "حدث خطأ أثناء إضافة البيانات الأولية.", variant: "destructive" });
    }
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <div>
            <h1 className="text-3xl font-bold">لوحة إدارة المحاضرات</h1>
            <p className="text-muted-foreground">إدارة مجموعات المحاضرات والمحتوى التعليمي.</p>
        </div>
        <div className="flex gap-2">
            {lectureGroups.length === 0 && (
                <Button onClick={handleSeed} variant="outline">
                    <BookCopy className="mr-2 h-4 w-4" /> إضافة البيانات الأولية
                </Button>
            )}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => { setSelectedGroup(null); setIsDialogOpen(true); }}>
                    <PlusCircle className="mr-2 h-4 w-4" /> إضافة مجموعة
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-3xl">
                <LectureGroupForm group={selectedGroup} onSave={handleSave} closeDialog={() => setIsDialogOpen(false)} />
              </DialogContent>
            </Dialog>
        </div>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>عنوان المجموعة</TableHead>
              <TableHead>الفرقة</TableHead>
              <TableHead>عدد المحاضرات</TableHead>
              <TableHead>الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loadingData ? (
                <TableRow><TableCell colSpan={4} className="text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow>
            ) : lectureGroups.length > 0 ? (
                lectureGroups.map((group) => (
                <TableRow key={group.id}>
                    <TableCell className="font-medium">{group.mainTitle}</TableCell>
                    <TableCell>{group.academicYear} - {group.semester}</TableCell>
                    <TableCell>{group.lectures.length}</TableCell>
                    <TableCell>
                    <div className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => { setSelectedGroup(group); setIsDialogOpen(true); }}>
                            <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => group.id && handleDelete(group.id)}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                    </TableCell>
                </TableRow>
                ))
            ) : (
                <TableRow><TableCell colSpan={4} className="text-center h-24">لا توجد مجموعات محاضرات. ابدأ بإضافة واحدة أو بإضافة البيانات الأولية.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

    