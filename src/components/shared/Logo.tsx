import Link from "next/link";
import Image from 'next/image';

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" prefetch={false}>
      <Image src="https://i.suar.me/lpqVn/l" alt="فارسي هب logo" width={24} height={24} className="h-6 w-6 rounded-sm" />
      <span className="text-xl font-bold font-headline text-foreground">فارسي هب</span>
    </Link>
  );
}
