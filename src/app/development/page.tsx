
"use client";

import { useState, useEffect } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getDevelopmentFields } from "@/lib/lecture-service";
import { DevelopmentField } from "@/lib/types";
import { ArrowLeft, Link as LinkIcon, Loader2 } from "lucide-react";
import Link from "next/link";
import { DynamicIcon } from "@/components/shared/DynamicIcon";

function RoadmapSection({ field }: { field: DevelopmentField }) {
    return (
        <AccordionItem value={field.id}>
            <AccordionTrigger className="text-xl font-bold hover:no-underline">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/10 rounded-lg">
                        <DynamicIcon name={field.icon} className="w-10 h-10 text-primary" />
                    </div>
                    <span>{field.title}</span>
                </div>
            </AccordionTrigger>
            <AccordionContent>
                <p className="text-muted-foreground mb-6 px-4">{field.description}</p>
                <div className="flex flex-col gap-3">
                    {field.roadmap.map((item) => (
                        <Link
                            key={item.id}
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-4 rounded-lg bg-secondary hover:bg-secondary/80 transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <LinkIcon className="h-5 w-5 text-primary" />
                                <span className="font-medium">{item.title}</span>
                            </div>
                            <ArrowLeft className="h-5 w-5 text-muted-foreground" />
                        </Link>
                    ))}
                </div>
            </AccordionContent>
        </AccordionItem>
    );
}

export default function DevelopmentPage() {
    const [devFields, setDevFields] = useState<DevelopmentField[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDevFields = async () => {
            setLoading(true);
            try {
                const fields = await getDevelopmentFields();
                setDevFields(fields);
            } catch (error) {
                console.error("Failed to fetch development fields:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchDevFields();
    }, []);

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-bold">التطوير الذاتي وسوق العمل</h1>
                <p className="text-lg text-muted-foreground mt-2">
                    مسارات تعليمية وموارد لمساعدتك على النجاح الأكاديمي والمهني.
                </p>
            </div>

            <div className="max-w-3xl mx-auto">
                {loading ? (
                    <div className="flex justify-center items-center h-48">
                        <Loader2 className="w-8 h-8 animate-spin" />
                    </div>
                ) : devFields.length > 0 ? (
                    <Accordion type="single" collapsible className="w-full space-y-4">
                        {devFields.map((field) => (
                            <RoadmapSection key={field.id} field={field} />
                        ))}
                    </Accordion>
                ) : (
                    <p className="text-center text-muted-foreground">
                        لا توجد مسارات تطوير متاحة حاليًا.
                    </p>
                )}
            </div>
        </div>
    );
}
