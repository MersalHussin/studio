import type { NavLink } from '@/lib/types';
import { Home, LayoutGrid, Sparkles, User } from 'lucide-react';

export const NAV_LINKS: NavLink[] = [
  { href: '/', label: 'الرئيسية', icon: <Home /> },
  { href: '/lectures', label: 'المحاضرات', icon: <LayoutGrid /> },
  { href: '/development', label: 'التطوير الذاتي', icon: <Sparkles /> },
  { href: '/admin', label: 'الإدارة', icon: <User /> },
];
