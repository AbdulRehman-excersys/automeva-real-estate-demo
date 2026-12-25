import {
  Building2,
  CalendarDays,
  LayoutDashboard,
  MessagesSquare,
  Settings,
  Users,
  Workflow,
} from "lucide-react";

export const NAV_GROUPS = [
  {
    label: "Sales",
    items: [
      { href: "/", label: "Overview", icon: LayoutDashboard },
      { href: "/leads", label: "Leads", icon: Users },
      { href: "/conversations", label: "Conversations", icon: MessagesSquare },
      { href: "/appointments", label: "Viewings", icon: CalendarDays },
    ],
  },
  {
    label: "Business",
    items: [
      { href: "/properties", label: "Properties", icon: Building2 },
      { href: "/automations", label: "Automations", icon: Workflow },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

export const NAV = NAV_GROUPS.flatMap((g) => g.items);

export const sectionFor = (pathname: string) =>
  NAV.find((n) => (n.href === "/" ? pathname === "/" : pathname.startsWith(n.href)));
