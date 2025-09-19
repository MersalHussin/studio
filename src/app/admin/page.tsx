"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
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
import { LECTURES } from "@/lib/data";
import { Lecture } from "@/lib/types";
import { PlusCircle, Edit, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ACADEMIC_YEARS } from "@/lib/constants";
import { useToast } from "@/hooks/use-toast";

const lectureSchema = z.object({
    title: z.string().min(1, "العنوان مطلوب"),
    description: z.string().min(1, "الوصف مطلوب"),
    academicYear: z.string().min(1, "الفرقة الدراسية مطلوبة"),
    semester: z.string().min(1, "الفصل الدراسي مطلوب"),
    pdfUrl: z.string().url("رابط PDF غير صالح"),
});


function LectureForm({ lecture, onSave, closeDialog }: { lecture?: Lecture | null, onSave: (data: Lecture) => void, closeDialog: () => void }) {
    const { toast } = useToast();
    const form = useForm<z.infer<typeof lectureSchema>>({
      resolver: zodResolver(lectureSchema),
      defaultValues: lecture || {
        title: "",
        description: "",
        academicYear: "",
        semester: "",
        pdfUrl: "",
      },
    });
  
    function onSubmit(values: z.infer<typeof lectureSchema>) {
        onSave({
            id: lecture?.id || Date.now().toString(),
            ...values,
            quiz: lecture?.quiz || [],
            image: lecture?.image || `lecture-${Math.floor(Math.random() * 5) + 1}`,
        } as Lecture);
        toast({ title: "تم الحفظ بنجاح!" });
        closeDialog();
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <DialogHeader>
                <DialogTitle>{lecture ? 'تعديل المحاضرة' : 'إضافة محاضرة جديدة'}</DialogTitle>
                <DialogDescription>
                    املأ الحقول أدناه لإدارة محتوى المحاضرات.
                </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
                <FormField control={form.control} name="title" render={({ field }) => (
                    <FormItem><FormLabel>عنوان المحاضرة</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem><FormLabel>الوصف</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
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
                <FormField control={form.control} name="pdfUrl" render={({ field }) => (
                    <FormItem><FormLabel>رابط PDF (من Google Drive)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                </div>
            <DialogFooter>
                <DialogClose asChild><Button type="button" variant="secondary">إلغاء</Button></DialogClose>
                <Button type="submit">حفظ</Button>
            </DialogFooter>
            </form>
        </Form>
    )
}

export default function AdminPage() {
  const [lectures, setLectures] = useState<Lecture[]>(LECTURES);
  const [selectedLecture, setSelectedLecture] = useState<Lecture | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const handleSave = (lectureData: Lecture) => {
    setLectures(prev => {
        const existing = prev.find(l => l.id === lectureData.id);
        if (existing) {
            return prev.map(l => l.id === lectureData.id ? lectureData : l);
        }
        return [...prev, lectureData];
    });
  };

  const handleDelete = (id: string) => {
      setLectures(prev => prev.filter(l => l.id !== id));
      toast({ title: "تم الحذف", description: "تم حذف المحاضرة بنجاح.", variant: "destructive" });
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <div>
            <h1 className="text-3xl font-bold">لوحة إدارة المحاضرات</h1>
            <p className="text-muted-foreground">إضافة وتعديل وحذف المحاضرات بسهولة.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setSelectedLecture(null)}>
                <PlusCircle className="mr-2 h-4 w-4" /> إضافة محاضرة
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <LectureForm lecture={selectedLecture} onSave={handleSave} closeDialog={() => setIsDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>العنوان</TableHead>
              <TableHead>الفرقة</TableHead>
              <TableHead>الفصل الدراسي</TableHead>
              <TableHead className="text-left">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {lectures.map((lecture) => (
              <TableRow key={lecture.id}>
                <TableCell className="font-medium">{lecture.title}</TableCell>
                <TableCell>{lecture.academicYear}</TableCell>
                <TableCell>{lecture.semester}</TableCell>
                <TableCell className="text-left">
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => { setSelectedLecture(lecture); setIsDialogOpen(true); }}>
                        <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(lecture.id)}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
