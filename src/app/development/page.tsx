import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { ARTICLES } from "@/lib/data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Article } from "@/lib/types";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

function ArticleCard({ article }: { article: Article }) {
    const articleImage = PlaceHolderImages.find(img => img.id === article.image);
    return (
        <Card className="flex flex-col h-full overflow-hidden group">
            <CardHeader className="p-0">
                {articleImage && (
                    <div className="aspect-video overflow-hidden">
                        <Image
                            src={articleImage.imageUrl}
                            alt={articleImage.description}
                            width={400}
                            height={250}
                            data-ai-hint={articleImage.imageHint}
                            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                        />
                    </div>
                )}
            </CardHeader>
            <CardContent className="p-6 flex-grow">
                <Badge className="mb-2 bg-accent text-accent-foreground">{article.category}</Badge>
                <h3 className="text-xl font-bold mb-2">{article.title}</h3>
            </CardContent>
            <CardFooter>
                <Link href="#" className="flex items-center gap-2 text-primary font-semibold">
                    اقرأ المزيد
                    <ArrowLeft className="h-4 w-4" />
                </Link>
            </CardFooter>
        </Card>
    );
}


export default function DevelopmentPage() {
    return (
        <div className="container mx-auto px-4 py-12">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-bold">التطوير الذاتي وسوق العمل</h1>
                <p className="text-lg text-muted-foreground mt-2">
                    مقالات وموارد لمساعدتك على النجاح الأكاديمي والمهني.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {ARTICLES.map((article) => (
                    <ArticleCard key={article.id} article={article} />
                ))}
            </div>
        </div>
    )
}
