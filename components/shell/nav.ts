import {
  Bell,
  Bookmark,
  ChartColumn,
  CircleCheck,
  CircleUser,
  Compass,
  Film,
  LayoutDashboard,
  Layers,
  MessageSquare,
  Settings,
  Shield,
  Sparkles,
  Tv,
  Users,
  Vote,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: "notifications";
  ownerOnly?: boolean;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const navSections: NavSection[] = [
  {
    title: "Watch",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/discover", label: "Discover", icon: Compass },
    ],
  },
  {
    title: "Library",
    items: [
      { href: "/movies", label: "Films", icon: Film },
      { href: "/series", label: "TV series", icon: Tv },
      { href: "/watchlist", label: "Watchlist", icon: Bookmark },
      { href: "/watched", label: "Watched", icon: CircleCheck },
      { href: "/collections", label: "Collections", icon: Layers },
    ],
  },
  {
    title: "The group",
    items: [
      { href: "/reviews", label: "Reviews", icon: MessageSquare },
      { href: "/recommendations", label: "Recommendations", icon: Sparkles },
      { href: "/polls", label: "Movie night", icon: Vote },
      { href: "/friends", label: "Friends", icon: Users },
      { href: "/stats", label: "Statistics", icon: ChartColumn },
    ],
  },
  {
    title: "You",
    items: [
      { href: "/profile", label: "Profile", icon: CircleUser },
      { href: "/notifications", label: "Notifications", icon: Bell, badge: "notifications" },
      { href: "/settings", label: "Settings", icon: Settings },
      { href: "/admin", label: "Administration", icon: Shield, ownerOnly: true },
    ],
  },
];

export function pageLabel(pathname: string): string {
  for (const section of navSections) {
    for (const item of section.items) {
      if (pathname === item.href || pathname.startsWith(`${item.href}/`)) return item.label;
    }
  }
  return "CineVerseX";
}
