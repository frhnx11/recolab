import {
  LayoutGrid,
  Search,
  Layers,
  BookOpen,
  FlaskConical,
  SlidersHorizontal,
  CircleUser,
  Building2,
  Users,
  GraduationCap,
  MessageSquare,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const researcherNavItems: NavItem[] = [
  { href: "/dashboard/home", label: "Home", icon: LayoutGrid },
  { href: "/dashboard/explore", label: "Explore", icon: Search },
  { href: "/dashboard/projects", label: "Projects", icon: Layers },
  { href: "/dashboard/student-portal", label: "Student Portal", icon: BookOpen },
  { href: "/dashboard/instruments", label: "Instruments", icon: FlaskConical },
  { href: "/dashboard/messages", label: "Messages", icon: MessageSquare },
  { href: "/dashboard/settings", label: "Settings", icon: SlidersHorizontal },
  { href: "/dashboard/profile", label: "Profile", icon: CircleUser },
];

export const studentNavItems: NavItem[] = [
  { href: "/dashboard/home", label: "Home", icon: LayoutGrid },
  { href: "/dashboard/explore", label: "Explore", icon: Search },
  { href: "/dashboard/messages", label: "Messages", icon: MessageSquare },
  { href: "/dashboard/profile", label: "Profile", icon: CircleUser },
];

export const instituteNavItems: NavItem[] = [
  { href: "/dashboard/institute/home", label: "Home", icon: LayoutGrid },
  { href: "/dashboard/institute/professors", label: "Professors", icon: Users },
  { href: "/dashboard/institute/students", label: "Students", icon: GraduationCap },
];

export const adminNavItems: NavItem[] = [
  { href: "/dashboard/admin", label: "Dashboard", icon: LayoutGrid },
  { href: "/dashboard/admin/institutes", label: "Institutes", icon: Building2 },
  { href: "/dashboard/admin/professors", label: "Professors", icon: Users },
  { href: "/dashboard/admin/students", label: "Students", icon: GraduationCap },
  { href: "/dashboard/admin/settings", label: "Settings", icon: SlidersHorizontal },
];

export function getNavItemsForRole(role?: string): NavItem[] {
  if (role === "ADMIN") return adminNavItems;
  if (role === "INSTITUTE") return instituteNavItems;
  if (role === "STUDENT") return studentNavItems;
  return researcherNavItems;
}
