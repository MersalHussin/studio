import Link from "next/link";
import { BookMarked } from 'lucide-react';

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" prefetch={false}>
      <BookMarked className="h-6 w-6 text-primary" />
      <span className="text-xl font-bold font-headline text-foreground">فارسي هب</span>
    </Link>
  );
}
