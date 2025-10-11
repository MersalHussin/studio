import type { NavLink } from '@/lib/types';
import { Home, LayoutGrid, Sparkles, User, PencilRuler } from 'lucide-react';

export const NAV_LINKS: NavLink[] = [
  { href: '/', label: 'الرئيسية', icon: <Home /> },
  { href: '/lectures', label: 'المحاضرات', icon: <LayoutGrid /> },
  { href: '/assignments', label: 'التكليفات', icon: <PencilRuler /> },
  { href: '/development', label: 'التطوير الذاتي', icon: <Sparkles /> },
  { href: '/admin', label: 'الإدارة', icon: <User /> },
];
