
"use client";

import { useState, useEffect, use } from "react";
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
  DialogClose,
  DialogFooter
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
import { LectureGroup, UserData, DevelopmentField, RoadmapLink, Assignment, AssignmentType, Notification, AcademicYear } from "@/lib/types";
import { PlusCircle, Edit, Trash2, Loader2, BookCopy, GripVertical, FileQuestion, Users, CheckCircle, XCircle, Sparkles, PencilRuler, CalendarIcon, Bell } from "lucide-react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ACADEMIC_YEARS } from "@/lib/constants";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { addLectureGroup, deleteLectureGroup, getLectureGroups, updateLectureGroup, seedLectures, getUsers, updateUserApproval, getDevelopmentFields, addDevelopmentField, updateDevelopmentField, deleteDevelopmentField, seedDevelopmentRoadmaps, getAssignments, addAssignment, updateAssignment, deleteAssignment } from "@/lib/lecture-service";
import { getAllNotifications, addNotification, deleteNotification } from "@/lib/notifications-service";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { DynamicIcon } from "@/components/shared/DynamicIcon";
import { format } from "date-fns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

// --- Form Schemas ---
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
    quiz: z.array(quizQuestionSchema).default([]),
});

const lectureGroupSchema = z.object({
    mainTitle: z.string().min(1, "العنوان الرئيسي مطلوب"),
    academicYear: z.enum(['الأولى', 'الثانية', 'الثالثة', 'الرابعة']),
    semester: z.string().min(1, "الفصل الدراسي مطلوب"),
    lectures: z.array(lectureSchema).default([])
});

const roadmapLinkSchema = z.object({
    id: z.string().default(() => `link_${new Date().getTime()}`),
    title: z.string().min(1, "عنوان الرابط مطلوب"),
    url: z.string().url("يجب أن يكون الرابط صالحًا"),
});

const devFieldSchema = z.object({
    title: z.string().min(1, "عنوان المجال مطلوب"),
    description: z.string().min(1, "وصف المجال مطلوب"),
    icon: z.string().min(1, "الأيقونة مطلوبة (اسم أيقونة من Lucide)"),
    roadmap: z.array(roadmapLinkSchema).default([]),
});

const assignmentSchema = z.object({
    title: z.string().min(1, "عنوان التكليف مطلوب"),
    description: z.string().min(1, "وصف التكليف مطلوب"),
    academicYear: z.string().min(1, "الفرقة الدراسية مطلوبة"),
    assignmentType: z.enum(['مكتوب', 'فيديو', 'نشاط'], { required_error: "نوع التكليف مطلوب"}),
    deadline: z.date({ required_error: "موعد التسليم مطلوب" }),
});

const notificationSchema = z.object({
    title: z.string().min(1, "عنوان الإشعار مطلوب"),
    href: z.string().min(1, "الرابط مطلوب (مثال: /lectures)"),
    academicYear: z.string().min(1, "الفرقة الدراسية مطلوبة"),
});


// --- Lecture Management Components ---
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
            const groupData = values as LectureGroup;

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
        append({ id: newLectureId, title: '', description: '', pdfUrl: '', quiz: [] });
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
                <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="academicYear" render={({ field }) => (
                        <FormItem>
                            <FormLabel>الفرقة</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                            <SelectContent>{ACADEMIC_YEARS.filter(y => y !== 'الكل').map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent></Select>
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

function LecturesManagement({ lectureGroups, fetchAndSetLectureGroups, onEdit, onSeed }: { 
    lectureGroups: LectureGroup[], 
    fetchAndSetLectureGroups: () => void,
    onEdit: (group: LectureGroup) => void,
    onSeed: () => void 
}) {
    const { toast } = useToast();

    const handleDelete = async (id: string) => {
        if (!id) return;
        if (confirm("هل أنت متأكد من رغبتك في حذف هذه المجموعة؟ لا يمكن التراجع عن هذا الإجراء.")) {
            try {
              await deleteLectureGroup(id);
              toast({ title: "تم الحذف", description: "تم حذف مجموعة المحاضرات بنجاح.", variant: "destructive" });
              fetchAndSetLectureGroups();
            } catch (error) {
              toast({ title: "خطأ", description: "لم نتمكن من حذف المجموعة.", variant: "destructive" });
            }
        }
    }
  
    return (
        <>
            <div className="flex justify-end items-center mb-4 gap-2">
                {lectureGroups.length === 0 && (
                    <Button onClick={onSeed} variant="outline">
                        <BookCopy className="mr-2 h-4 w-4" /> إضافة بيانات محاضرات أولية
                    </Button>
                )}
                <DialogTrigger asChild>
                    <Button onClick={() => onEdit(null as any)}>
                        <PlusCircle className="mr-2 h-4 w-4" /> إضافة مجموعة
                    </Button>
                </DialogTrigger>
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
                        {lectureGroups.length > 0 ? (
                            lectureGroups.map((group) => (
                            <TableRow key={group.id}>
                                <TableCell className="font-medium">{group.mainTitle}</TableCell>
                                <TableCell>{group.academicYear} - {group.semester}</TableCell>
                                <TableCell>{group.lectures.length}</TableCell>
                                <TableCell>
                                    <div className="flex gap-2">
                                        <Button variant="ghost" size="icon" onClick={() => onEdit(group)}>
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
        </>
    );
}

// --- User Management Components ---
function UsersManagement() {
    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    const fetchUsers = async () => {
        setLoading(true);
        const usersList = await getUsers();
        setUsers(usersList);
        setLoading(false);
    }

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleApprovalChange = async (userId: string, isApproved: boolean) => {
        try {
            await updateUserApproval(userId, isApproved);
            setUsers(users.map(u => u.uid === userId ? { ...u, isApproved } : u));
            toast({
                title: "تم التحديث",
                description: `تم ${isApproved ? 'الموافقة على' : 'إلغاء موافقة'} المستخدم بنجاح.`,
            });
        } catch (error) {
            toast({
                title: "خطأ",
                description: "لم نتمكن من تحديث حالة المستخدم.",
                variant: "destructive",
            });
        }
    }

    return (
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>الاسم</TableHead>
              <TableHead>البريد الإلكتروني</TableHead>
              <TableHead>الفرقة</TableHead>
              <TableHead>الحالة</TableHead>
              <TableHead>تفعيل</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow>
            ) : users.length > 0 ? (
                users.map((user) => (
                <TableRow key={user.uid}>
                    <TableCell className="font-medium">{user.displayName}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{user.academicYear}</TableCell>
                    <TableCell>
                        {user.isApproved ? (
                            <span className="flex items-center gap-2 text-green-600"><CheckCircle className="h-4 w-4" />مُفعّل</span>
                        ) : (
                            <span className="flex items-center gap-2 text-red-600"><XCircle className="h-4 w-4" />غير مُفعّل</span>
                        )}
                    </TableCell>
                    <TableCell>
                        <Switch
                            checked={user.isApproved}
                            onCheckedChange={(checked) => handleApprovalChange(user.uid, checked)}
                            aria-label={`تفعيل حساب ${user.displayName}`}
                        />
                    </TableCell>
                </TableRow>
                ))
            ) : (
                <TableRow><TableCell colSpan={5} className="text-center h-24">لا يوجد مستخدمون مسجلون بعد.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    );
}

// --- Development Roadmap Components ---

function DevFieldForm({ field, onSave, closeDialog }: { field?: DevelopmentField | null, onSave: (data: DevelopmentField) => void, closeDialog: () => void }) {
    const { toast } = useToast();
    const form = useForm<z.infer<typeof devFieldSchema>>({
        resolver: zodResolver(devFieldSchema),
        defaultValues: field || { title: "", description: "", icon: "BookHeart", roadmap: [] },
    });

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "roadmap"
    });
    
    const iconName = form.watch("icon");

    async function onSubmit(values: z.infer<typeof devFieldSchema>) {
        try {
            const fieldData = values as DevelopmentField;
            if (field?.id) {
                await updateDevelopmentField({ ...fieldData, id: field.id });
                toast({ title: "تم تحديث المجال بنجاح!" });
            } else {
                await addDevelopmentField(fieldData);
                toast({ title: "تم إضافة المجال بنجاح!" });
            }
            onSave({ ...fieldData, id: field?.id || '' });
            closeDialog();
        } catch (error) {
            console.error("Error saving dev field", error);
            toast({ title: "حدث خطأ", description: "لم نتمكن من حفظ المجال.", variant: "destructive" });
        }
    }

    const handleAddLink = () => {
        append({ id: `link_${new Date().getTime()}`, title: '', url: '' });
    };
    
    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <DialogHeader>
                    <DialogTitle>{field ? 'تعديل مجال تطوير' : 'إضافة مجال تطوير'}</DialogTitle>
                    <DialogDescription>أدر مجالات ومسارات التطوير الذاتي التي تظهر للطلاب.</DialogDescription>
                </DialogHeader>
                <div className="max-h-[70vh] overflow-y-auto p-4 space-y-4">
                    <FormField control={form.control} name="title" render={({ field }) => (
                        <FormItem><FormLabel>عنوان المجال</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="description" render={({ field }) => (
                        <FormItem><FormLabel>الوصف</FormLabel><FormControl><Textarea {...field} rows={3} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="icon" render={({ field }) => (
                        <FormItem>
                            <FormLabel>الأيقونة</FormLabel>
                            <div className="flex items-center gap-2">
                                <FormControl>
                                    <Input {...field} placeholder="اسم أيقونة من Lucide (مثال: Rocket)"/>
                                </FormControl>
                                <DynamicIcon name={iconName} className="w-8 h-8 p-1 border rounded-md" />
                            </div>
                             <FormMessage />
                             <p className="text-xs text-muted-foreground pt-1">
                                تصفح الأيقونات المتاحة على <a href="https://lucide.dev/icons/" target="_blank" rel="noopener noreferrer" className="underline">lucide.dev/icons</a>
                            </p>
                        </FormItem>
                    )} />

                    <Separator />
                    
                    <h3 className="text-lg font-medium">روابط المسار التعليمي (Roadmap)</h3>
                    <div className="space-y-3">
                        {fields.map((item, index) => (
                            <Card key={item.id} className="p-3 bg-slate-50/50 flex items-center gap-2">
                                <GripVertical className="h-5 w-5 text-muted-foreground cursor-grab" />
                                <div className="flex-grow space-y-2">
                                    <FormField control={form.control} name={`roadmap.${index}.title`} render={({ field }) => (
                                        <FormItem><FormControl><Input {...field} placeholder="عنوان الرابط" /></FormControl><FormMessage /></FormItem>
                                    )} />
                                    <FormField control={form.control} name={`roadmap.${index}.url`} render={({ field }) => (
                                        <FormItem><FormControl><Input {...field} placeholder="https://example.com" /></FormControl><FormMessage /></FormItem>
                                    )} />
                                </div>
                                <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10 shrink-0" onClick={() => remove(index)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </Card>
                        ))}
                         <Button type="button" variant="outline" size="sm" onClick={handleAddLink}>
                            <PlusCircle className="mr-2 h-4 w-4" /> إضافة رابط
                        </Button>
                    </div>
                </div>
                 <DialogFooter>
                    <DialogClose asChild><Button type="button" variant="secondary">إلغاء</Button></DialogClose>
                    <Button type="submit">حفظ</Button>
                </DialogFooter>
            </form>
        </Form>
    );
}

function DevelopmentManagement({ devFields, fetchAndSetDevFields, onEdit, onSeed }: { 
    devFields: DevelopmentField[], 
    fetchAndSetDevFields: () => void,
    onEdit: (field: DevelopmentField) => void,
    onSeed: () => void 
}) {
    const { toast } = useToast();

    const handleDelete = async (id: string) => {
        if (!id) return;
        if (confirm("هل أنت متأكد من رغبتك في حذف هذا المجال؟ لا يمكن التراجع عن هذا الإجراء.")) {
            try {
              await deleteDevelopmentField(id);
              toast({ title: "تم الحذف", description: "تم حذف مجال التطوير بنجاح.", variant: "destructive" });
              fetchAndSetDevFields();
            } catch (error) {
              toast({ title: "خطأ", description: "لم نتمكن من حذف المجال.", variant: "destructive" });
            }
        }
    }

    return (
        <>
            <div className="flex justify-end items-center mb-4 gap-2">
                {devFields.length === 0 && (
                     <Button onClick={onSeed} variant="outline">
                        <Sparkles className="mr-2 h-4 w-4" /> إضافة بيانات تطوير أولية
                    </Button>
                )}
                <DialogTrigger asChild>
                    <Button onClick={() => onEdit(null as any)}>
                        <PlusCircle className="mr-2 h-4 w-4" /> إضافة مجال
                    </Button>
                </DialogTrigger>
            </div>
             <div className="border rounded-lg">
                <Table>
                    <TableHeader><TableRow>
                        <TableHead>عنوان المجال</TableHead>
                        <TableHead>الوصف</TableHead>
                        <TableHead>عدد الروابط</TableHead>
                        <TableHead>الإجراءات</TableHead>
                    </TableRow></TableHeader>
                    <TableBody>
                        {devFields.length > 0 ? (
                            devFields.map((field) => (
                                <TableRow key={field.id}>
                                    <TableCell className="font-medium flex items-center gap-2">
                                        <DynamicIcon name={field.icon} className="h-5 w-5 text-muted-foreground" /> 
                                        {field.title}
                                    </TableCell>
                                    <TableCell className="text-muted-foreground truncate max-w-sm">{field.description}</TableCell>
                                    <TableCell>{field.roadmap.length}</TableCell>
                                    <TableCell><div className="flex gap-2">
                                        <Button variant="ghost" size="icon" onClick={() => onEdit(field)}><Edit className="h-4 w-4" /></Button>
                                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => field.id && handleDelete(field.id)}><Trash2 className="h-4 w-4" /></Button>
                                    </div></TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow><TableCell colSpan={4} className="text-center h-24">لا توجد مجالات تطوير. ابدأ بإضافة واحد أو بالبيانات الأولية.</TableCell></TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </>
    );
}

// --- Assignments Management Components ---
function AssignmentForm({ assignment, onSave, closeDialog }: { assignment?: Assignment | null, onSave: (data: Assignment) => void, closeDialog: () => void }) {
    const { toast } = useToast();
    const form = useForm<z.infer<typeof assignmentSchema>>({
        resolver: zodResolver(assignmentSchema),
        defaultValues: assignment ? { ...assignment, deadline: assignment.deadline } : { title: "", description: "", academicYear: "الأولى", assignmentType: "مكتوب", deadline: new Date() },
    });

    async function onSubmit(values: z.infer<typeof assignmentSchema>) {
        try {
            const assignmentData = {
                ...values,
                deadline: values.deadline,
            };

            if (assignment?.id) {
                await updateAssignment({ ...assignmentData, id: assignment.id, createdAt: assignment.createdAt });
                toast({ title: "تم تحديث التكليف بنجاح!" });
            } else {
                await addAssignment(assignmentData);
                toast({ title: "تم إضافة التكليف بنجاح!" });
            }
            onSave({ ...assignmentData, id: assignment?.id || '', createdAt: assignment?.createdAt || new Date() });
            closeDialog();
        } catch (error) {
            console.error("Error saving assignment", error);
            toast({ title: "حدث خطأ", description: "لم نتمكن من حفظ التكليف.", variant: "destructive" });
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <DialogHeader>
                    <DialogTitle>{assignment ? 'تعديل تكليف' : 'إضافة تكليف جديد'}</DialogTitle>
                    <DialogDescription>أدر التكليفات الدراسية لجميع الفرق.</DialogDescription>
                </DialogHeader>
                <div className="max-h-[70vh] overflow-y-auto p-4 space-y-4">
                    <FormField control={form.control} name="title" render={({ field }) => (
                        <FormItem><FormLabel>عنوان التكليف</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                     <FormField control={form.control} name="description" render={({ field }) => (
                        <FormItem><FormLabel>وصف / نص التكليف</FormLabel><FormControl><Textarea {...field} rows={6} /></FormControl><FormMessage /></FormItem>
                    )} />
                     <div className="grid grid-cols-2 gap-4">
                        <FormField control={form.control} name="academicYear" render={({ field }) => (
                            <FormItem>
                                <FormLabel>الفرقة الدراسية</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                <SelectContent>{ACADEMIC_YEARS.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent></Select>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="assignmentType" render={({ field }) => (
                            <FormItem>
                                <FormLabel>نوع التكليف</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                <SelectContent>
                                    <SelectItem value="مكتوب">مكتوب</SelectItem>
                                    <SelectItem value="فيديو">فيديو</SelectItem>
                                    <SelectItem value="نشاط">نشاط</SelectItem>
                                </SelectContent></Select>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </div>
                     <FormField
                        control={form.control}
                        name="deadline"
                        render={({ field }) => (
                            <FormItem className="flex flex-col">
                            <FormLabel>موعد التسليم</FormLabel>
                            <Popover>
                                <PopoverTrigger asChild>
                                <FormControl>
                                    <Button
                                    variant={"outline"}
                                    className={cn(
                                        "w-full pl-3 text-left font-normal",
                                        !field.value && "text-muted-foreground"
                                    )}
                                    >
                                    {field.value ? (
                                        format(field.value, "PPP")
                                    ) : (
                                        <span>اختر تاريخًا</span>
                                    )}
                                    <CalendarIcon className="mr-auto h-4 w-4 opacity-50" />
                                    </Button>
                                </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    mode="single"
                                    selected={field.value}
                                    onSelect={field.onChange}
                                    initialFocus
                                />
                                </PopoverContent>
                            </Popover>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                </div>
                 <DialogFooter>
                    <DialogClose asChild><Button type="button" variant="secondary">إلغاء</Button></DialogClose>
                    <Button type="submit">حفظ</Button>
                </DialogFooter>
            </form>
        </Form>
    );
}

function AssignmentsManagement({ assignments, fetchAndSetAssignments, onEdit }: { 
    assignments: Assignment[], 
    fetchAndSetAssignments: () => void,
    onEdit: (assignment: Assignment | null) => void,
}) {
    const { toast } = useToast();

    const handleDelete = async (id: string) => {
        if (!id) return;
        if (confirm("هل أنت متأكد من رغبتك في حذف هذا التكليف؟")) {
            try {
              await deleteAssignment(id);
              toast({ title: "تم الحذف", description: "تم حذف التكليف بنجاح.", variant: "destructive" });
              fetchAndSetAssignments();
            } catch (error) {
              toast({ title: "خطأ", description: "لم نتمكن من حذف التكليف.", variant: "destructive" });
            }
        }
    }

    return (
        <>
            <div className="flex justify-end items-center mb-4 gap-2">
                <DialogTrigger asChild>
                    <Button onClick={() => onEdit(null)}>
                        <PlusCircle className="mr-2 h-4 w-4" /> إضافة تكليف
                    </Button>
                </DialogTrigger>
            </div>
             <div className="border rounded-lg">
                <Table>
                    <TableHeader><TableRow>
                        <TableHead>العنوان</TableHead>
                        <TableHead>الفرقة</TableHead>
                        <TableHead>النوع</TableHead>
                        <TableHead>تاريخ النشر</TableHead>
                        <TableHead>موعد التسليم</TableHead>
                        <TableHead>الإجراءات</TableHead>
                    </TableRow></TableHeader>
                    <TableBody>
                        {assignments.length > 0 ? (
                            assignments.map((assignment) => (
                                <TableRow key={assignment.id}>
                                    <TableCell className="font-medium">{assignment.title}</TableCell>
                                    <TableCell>{assignment.academicYear}</TableCell>
                                    <TableCell>{assignment.assignmentType}</TableCell>
                                    <TableCell>{assignment.createdAt ? format(assignment.createdAt, 'yyyy/MM/dd') : 'غير محدد'}</TableCell>
                                    <TableCell>{assignment.deadline ? format(assignment.deadline, 'yyyy/MM/dd') : 'غير محدد'}</TableCell>
                                    <TableCell><div className="flex gap-2">
                                        <Button variant="ghost" size="icon" onClick={() => onEdit(assignment)}><Edit className="h-4 w-4" /></Button>
                                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => assignment.id && handleDelete(assignment.id)}><Trash2 className="h-4 w-4" /></Button>
                                    </div></TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow><TableCell colSpan={6} className="text-center h-24">لا توجد تكليفات حاليًا. ابدأ بإضافة تكليف جديد.</TableCell></TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </>
    );
}

// --- Notifications Management Components ---

function NotificationForm({ onSave, closeDialog }: { onSave: () => void, closeDialog: () => void }) {
    const { toast } = useToast();
    const form = useForm<z.infer<typeof notificationSchema>>({
        resolver: zodResolver(notificationSchema),
        defaultValues: { title: "", href: "", academicYear: "الكل" },
    });

    async function onSubmit(values: z.infer<typeof notificationSchema>) {
        try {
            await addNotification({
                ...values,
                type: 'general', // All manual notifications are 'general'
                academicYear: values.academicYear as AcademicYear,
            });
            toast({ title: "تم إرسال الإشعار بنجاح!" });
            onSave();
            closeDialog();
        } catch (error) {
            console.error("Error sending notification", error);
            toast({ title: "حدث خطأ", description: "لم نتمكن من إرسال الإشعار.", variant: "destructive" });
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <DialogHeader>
                    <DialogTitle>إرسال إشعار جديد</DialogTitle>
                    <DialogDescription>أرسل إشعارًا للطلاب في فرقة دراسية معينة أو للجميع.</DialogDescription>
                </DialogHeader>
                <div className="p-4 space-y-4">
                    <FormField control={form.control} name="title" render={({ field }) => (
                        <FormItem><FormLabel>نص الإشعار</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="href" render={({ field }) => (
                        <FormItem><FormLabel>الرابط عند الضغط</FormLabel><FormControl><Input {...field} placeholder="/lectures" /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="academicYear" render={({ field }) => (
                        <FormItem>
                            <FormLabel>الفرقة الدراسية المستهدفة</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                <SelectContent>
                                    <SelectItem value="الكل">الكل</SelectItem>
                                    {ACADEMIC_YEARS.filter(y => y !== 'الكل').map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />
                </div>
                <DialogFooter>
                    <DialogClose asChild><Button type="button" variant="secondary">إلغاء</Button></DialogClose>
                    <Button type="submit">إرسال</Button>
                </DialogFooter>
            </form>
        </Form>
    );
}

function NotificationsManagement() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const { toast } = useToast();

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const data = await getAllNotifications();
            setNotifications(data);
        } catch (error) {
            console.error(error);
            toast({ title: "خطأ في جلب الإشعارات", variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const handleDelete = async (id: string) => {
        if (!id) return;
        if (confirm("هل أنت متأكد من رغبتك في حذف هذا الإشعار؟")) {
            try {
                await deleteNotification(id);
                toast({ title: "تم الحذف", description: "تم حذف الإشعار بنجاح.", variant: "destructive" });
                fetchNotifications();
            } catch (error) {
                toast({ title: "خطأ", description: "لم نتمكن من حذف الإشعار.", variant: "destructive" });
            }
        }
    };

    const handleSave = () => {
        fetchNotifications();
        setIsFormOpen(false);
    }

    return (
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <div className="flex justify-end items-center mb-4 gap-2">
                <DialogTrigger asChild>
                    <Button>
                        <PlusCircle className="mr-2 h-4 w-4" /> إرسال إشعار
                    </Button>
                </DialogTrigger>
            </div>
            <div className="border rounded-lg">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>الإشعار</TableHead>
                            <TableHead>الفرقة</TableHead>
                            <TableHead>الرابط</TableHead>
                            <TableHead>تاريخ الإرسال</TableHead>
                            <TableHead>الإجراءات</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow><TableCell colSpan={5} className="text-center h-24"><Loader2 className="animate-spin mx-auto" /></TableCell></TableRow>
                        ) : notifications.length > 0 ? (
                            notifications.map((notification) => (
                                <TableRow key={notification.id}>
                                    <TableCell className="font-medium">{notification.title}</TableCell>
                                    <TableCell>{notification.academicYear}</TableCell>
                                    <TableCell>{notification.href}</TableCell>
                                    <TableCell>{notification.createdAt ? format(notification.createdAt, 'yyyy/MM/dd') : 'N/A'}</TableCell>
                                    <TableCell>
                                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => notification.id && handleDelete(notification.id)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow><TableCell colSpan={5} className="text-center h-24">لم يتم إرسال أي إشعارات بعد.</TableCell></TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
            <DialogContent className="sm:max-w-xl">
                <NotificationForm onSave={handleSave} closeDialog={() => setIsFormOpen(false)} />
            </DialogContent>
        </Dialog>
    );
}

// --- Main Admin Page ---
export default function AdminPage() {
  const [lectureGroups, setLectureGroups] = useState<LectureGroup[]>([]);
  const [devFields, setDevFields] = useState<DevelopmentField[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  
  const [selectedGroup, setSelectedGroup] = useState<LectureGroup | null>(null);
  const [selectedDevField, setSelectedDevField] = useState<DevelopmentField | null>(null);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);

  const [isLectureDialogOpen, setIsLectureDialogOpen] = useState(false);
  const [isDevDialogOpen, setIsDevDialogOpen] = useState(false);
  const [isAssignmentDialogOpen, setIsAssignmentDialogOpen] = useState(false);
  
  const { toast } = useToast();
  const { user, userData, loading: authLoading } = useAuth();
  const router = useRouter();

  const fetchAndSetLectureGroups = async () => {
    const groups = await getLectureGroups();
    setLectureGroups(groups);
  }
  
  const fetchAndSetDevFields = async () => {
    const fields = await getDevelopmentFields();
    setDevFields(fields);
  }

  const fetchAndSetAssignments = async () => {
      const assignmentsData = await getAssignments(userData);
      setAssignments(assignmentsData);
  }

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!user) {
      router.push('/');
      return;
    }
    
    if (userData) {
        if(userData.isAdmin) {
            setLoadingData(true);
            Promise.all([
                fetchAndSetLectureGroups(),
                fetchAndSetDevFields(),
                fetchAndSetAssignments(),
            ]).finally(() => setLoadingData(false));
        } else {
            toast({ title: "غير مصرح لك بالدخول", variant: "destructive" });
            router.push('/');
        }
    }

  }, [user, userData, authLoading, router, toast]);


  if (authLoading || !user || !userData || loadingData) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!userData.isAdmin) {
    // This case should be handled by the useEffect redirect, but as a fallback:
    return (
        <div className="flex justify-center items-center h-screen">
          <p>غير مصرح لك بالدخول.</p>
        </div>
    );
  }
  
  const handleLectureSave = () => {
    fetchAndSetLectureGroups();
    setIsLectureDialogOpen(false);
  };
  const handleDevSave = () => {
    fetchAndSetDevFields();
    setIsDevDialogOpen(false);
  };
  const handleAssignmentSave = () => {
    fetchAndSetAssignments();
    setIsAssignmentDialogOpen(false);
  };

  const handleEditLecture = (group: LectureGroup | null) => {
    setSelectedGroup(group);
    setIsLectureDialogOpen(true);
  }
   const handleEditDevField = (field: DevelopmentField | null) => {
    setSelectedDevField(field);
    setIsDevDialogOpen(true);
  }
  const handleEditAssignment = (assignment: Assignment | null) => {
    setSelectedAssignment(assignment);
    setIsAssignmentDialogOpen(true);
  }


  const handleSeedLectures = async () => {
    try {
        await seedLectures();
        toast({ title: "نجاح", description: "تمت إضافة البيانات الأولية للمحاضرات." });
        fetchAndSetLectureGroups();
    } catch (error) {
        console.error("Seeding lectures error:", error);
        toast({ title: "خطأ", description: "حدث خطأ أثناء إضافة البيانات الأولية.", variant: "destructive" });
    }
  }

   const handleSeedDev = async () => {
    try {
        await seedDevelopmentRoadmaps();
        toast({ title: "نجاح", description: "تمت إضافة البيانات الأولية للتطوير." });
        fetchAndSetDevFields();
    } catch (error) {
        console.error("Seeding dev error:", error);
        toast({ title: "خطأ", description: "حدث خطأ أثناء إضافة البيانات الأولية.", variant: "destructive" });
    }
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <div>
            <h1 className="text-3xl font-bold">لوحة الإدارة</h1>
            <p className="text-muted-foreground">إدارة المحتوى التعليمي، المستخدمين، ومسارات التطوير.</p>
        </div>
      </div>
      
      <Tabs defaultValue="lectures" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="lectures"><BookCopy className="ml-2 h-4 w-4" />إدارة المحاضرات</TabsTrigger>
              <TabsTrigger value="users"><Users className="ml-2 h-4 w-4" />إدارة المستخدمين</TabsTrigger>
              <TabsTrigger value="development"><Sparkles className="ml-2 h-4 w-4" />إدارة التطوير</TabsTrigger>
              <TabsTrigger value="assignments"><PencilRuler className="ml-2 h-4 w-4" />إدارة التكليفات</TabsTrigger>
              <TabsTrigger value="notifications"><Bell className="ml-2 h-4 w-4" />إدارة الإشعارات</TabsTrigger>
          </TabsList>
          
          <Dialog open={isLectureDialogOpen} onOpenChange={setIsLectureDialogOpen}>
              <TabsContent value="lectures" className="mt-6">
                  <LecturesManagement 
                      lectureGroups={lectureGroups} 
                      fetchAndSetLectureGroups={fetchAndSetLectureGroups} 
                      onEdit={handleEditLecture}
                      onSeed={handleSeedLectures}
                  />
              </TabsContent>
              <DialogContent className="sm:max-w-3xl">
                  <LectureGroupForm group={selectedGroup} onSave={handleLectureSave} closeDialog={() => setIsLectureDialogOpen(false)} />
              </DialogContent>
          </Dialog>

          <TabsContent value="users" className="mt-6">
              <UsersManagement />
          </TabsContent>

          <Dialog open={isDevDialogOpen} onOpenChange={setIsDevDialogOpen}>
            <TabsContent value="development" className="mt-6">
                <DevelopmentManagement 
                    devFields={devFields}
                    fetchAndSetDevFields={fetchAndSetDevFields}
                    onEdit={handleEditDevField}
                    onSeed={handleSeedDev}
                />
            </TabsContent>
            <DialogContent className="sm:max-w-2xl">
                <DevFieldForm field={selectedDevField} onSave={handleDevSave} closeDialog={() => setIsDevDialogOpen(false)} />
            </DialogContent>
          </Dialog>

          <Dialog open={isAssignmentDialogOpen} onOpenChange={setIsAssignmentDialogOpen}>
            <TabsContent value="assignments" className="mt-6">
                <AssignmentsManagement 
                    assignments={assignments}
                    fetchAndSetAssignments={fetchAndSetAssignments}
                    onEdit={handleEditAssignment}
                />
            </TabsContent>
            <DialogContent className="sm:max-w-2xl">
                <AssignmentForm assignment={selectedAssignment} onSave={handleAssignmentSave} closeDialog={() => setIsAssignmentDialogOpen(false)} />
            </DialogContent>
          </Dialog>

          <TabsContent value="notifications" className="mt-6">
            <NotificationsManagement />
          </TabsContent>

      </Tabs>
    </div>
  );
}
