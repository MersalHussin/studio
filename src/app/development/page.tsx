
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { DEVELOPMENT_ROADMAPS } from "@/lib/data";
import { DevelopmentField } from "@/lib/types";
import { ArrowLeft, BookMarked, Code, Linkedin, Palette, Link as LinkIcon } from "lucide-react";
import Link from "next/link";

const iconMap: { [key: string]: React.ReactNode } = {
    programming: <Code className="w-10 h-10 text-primary" />,
    design: <Palette className="w-10 h-10 text-primary" />,
    linkedin: <Linkedin className="w-10 h-10 text-primary" />,
    default: <BookMarked className="w-10 h-10 text-primary" />
};

function RoadmapSection({ field }: { field: DevelopmentField }) {
    return (
        <AccordionItem value={field.id}>
            <AccordionTrigger className="text-xl font-bold hover:no-underline">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/10 rounded-lg">
                        {iconMap[field.icon] || iconMap.default}
                    </div>
                    <span>{field.title}</span>
                </div>
            </AccordionTrigger>
            <AccordionContent>
                <p className="text-muted-foreground mb-6 px-4">{field.description}</p>
                <div className="flex flex-col gap-3">
                    {field.roadmap.map((item, index) => (
                        <Link
                            key={index}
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
    return (
        <div className="container mx-auto px-4 py-12">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-bold">التطوير الذاتي وسوق العمل</h1>
                <p className="text-lg text-muted-foreground mt-2">
                    مسارات تعليمية وموارد لمساعدتك على النجاح الأكاديمي والمهني.
                </p>
            </div>

            <div className="max-w-3xl mx-auto">
                <Accordion type="single" collapsible className="w-full space-y-4">
                    {DEVELOPMENT_ROADMAPS.map((field) => (
                        <RoadmapSection key={field.id} field={field} />
                    ))}
                </Accordion>
            </div>
        </div>
    );
}
