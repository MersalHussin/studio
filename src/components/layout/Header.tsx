
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, User, LogOut, Bell } from "lucide-react";
import { NAV_LINKS } from "@/lib/nav-links";
import { Logo } from "@/components/shared/Logo";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { useEffect, useState } from "react";
import { Notification } from "@/lib/types";
import { getNotifications, markNotificationsAsRead } from "@/lib/notifications-service";
import { formatDistanceToNow } from 'date-fns';
import { ar } from 'date-fns/locale';

function NotificationsBell() {
    const { user, userData } = useAuth();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        // Ensure both user and userData are fully loaded before fetching notifications
        if (user && userData) {
            const unsubscribe = getNotifications(userData, (newNotifications) => {
                setNotifications(newNotifications);
                setUnreadCount(newNotifications.filter(n => !n.isRead).length);
            });
            return () => unsubscribe();
        }
    }, [user, userData]);

    const handleOpenChange = async (open: boolean) => {
        setIsOpen(open);
        if (!open && unreadCount > 0) {
            // When closing the popover, mark all as read
            if (user) {
                await markNotificationsAsRead(user.uid);
            }
        }
    };
    
    // Do not render this component if there is no user data
    // This is a crucial guard against running hooks with null data.
    if (!userData) {
        return null;
    }

    return (
        <Popover open={isOpen} onOpenChange={handleOpenChange}>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                        <span className="absolute top-1 right-1 flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                        </span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="end">
                <div className="space-y-2 p-4 pb-2">
                    <h4 className="font-medium leading-none">الإشعارات</h4>
                    <p className="text-sm text-muted-foreground">
                        آخر التحديثات للمحاضرات والتكليفات.
                    </p>
                </div>
                <div className="grid gap-1 max-h-96 overflow-y-auto p-2">
                    {notifications.length > 0 ? (
                        notifications.map((notification) => (
                            <Link
                                key={notification.id}
                                href={notification.href}
                                className="flex items-start rounded-lg p-3 transition-all hover:bg-secondary"
                                onClick={() => handleOpenChange(false)}
                            >
                                {!notification.isRead && <div className="h-2 w-2 rounded-full bg-primary mt-1.5 ml-3 shrink-0" />}
                                <div className="space-y-1 overflow-hidden">
                                    <p className="text-sm font-medium leading-none truncate">{notification.title}</p>
                                    <p className="text-xs text-muted-foreground">
                                       {notification.createdAt ? formatDistanceToNow(notification.createdAt, { addSuffix: true, locale: ar }) : 'الآن...'}
                                    </p>
                                </div>
                            </Link>
                        ))
                    ) : (
                        <p className="text-sm text-muted-foreground text-center py-4">لا توجد إشعارات جديدة.</p>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    )
}


export function Header() {
  const pathname = usePathname();
  const { user, userData, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">فتح قائمة التنقل</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <nav className="grid gap-6 text-lg font-medium mt-8">
                <Logo />
                {NAV_LINKS.map((link) => {
                  if (link.href === '/admin' && !userData?.isAdmin) {
                    return null;
                  }
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </SheetContent>
          </Sheet>
        </div>

        <div className="hidden md:flex items-center gap-6">
          <Logo />
          <nav className="flex items-center gap-6 text-sm font-medium">
            {NAV_LINKS.map((link) => {
               if (link.href === '/admin' && !userData?.isAdmin) {
                return null;
              }
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "transition-colors hover:text-foreground",
                    pathname === link.href ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
        
        <div className="flex items-center gap-2 ms-auto">
          {user ? (
            <>
             {userData && <NotificationsBell />}
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${user.displayName}`} alt={user.displayName || 'User'} />
                    <AvatarFallback><User /></AvatarFallback>
                  </Avatar>
                  <span className="sr-only">تبديل قائمة المستخدم</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                    <div className="flex flex-col">
                        <span>{user.displayName}</span>
                        <span className="text-xs text-muted-foreground">{user.email}</span>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild><Link href="/profile">الملف الشخصي</Link></DropdownMenuItem>
                {userData?.isAdmin && <DropdownMenuItem asChild><Link href="/admin">لوحة الإدارة</Link></DropdownMenuItem>}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>تسجيل الخروج</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            </>
          ) : (
            <>
              <Button asChild variant="ghost">
                <Link href="/login">تسجيل الدخول</Link>
              </Button>
              <Button asChild>
                  <Link href="/register">إنشاء حساب</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
