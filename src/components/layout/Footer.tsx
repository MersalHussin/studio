import { Logo } from "@/components/shared/Logo";

export function Footer() {
  return (
    <footer className="w-full border-t bg-secondary">
      <div className="container mx-auto py-8 px-4 flex flex-col md:flex-row justify-between items-center gap-4">
        <Logo />
        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} فارسي هب. جميع الحقوق محفوظة.
        </p>
      </div>
    </footer>
  );
}
