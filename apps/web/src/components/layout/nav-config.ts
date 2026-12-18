import {
  LayoutDashboard,
  UserPlus,
  Users,
  Building2,
  Briefcase,
  Kanban,
  Activity,
  CheckSquare,
  Workflow,
  Upload,
  BarChart3,
  TrendingUp,
  Sparkles,
  Settings,
  LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    title: "Workspace",
    items: [
      { label: "Overview", href: "/", icon: LayoutDashboard },
    ],
  },
  {
    title: "CRM",
    items: [
      { label: "Leads", href: "/leads", icon: UserPlus },
      { label: "Contacts", href: "/contacts", icon: Users },
      { label: "Companies", href: "/companies", icon: Building2 },
      { label: "Opportunities", href: "/opportunities", icon: Briefcase },
      { label: "Sales Pipeline", href: "/pipeline", icon: Kanban },
    ],
  },
  {
    title: "Engagement",
    items: [
      { label: "Activities", href: "/activities", icon: Activity },
      { label: "Tasks", href: "/tasks", icon: CheckSquare },
    ],
  },
  {
    title: "Operations & Intelligence",
    items: [
      { label: "Automation", href: "/automation", icon: Workflow },
      { label: "Imports", href: "/imports", icon: Upload },
      { label: "Reports", href: "/reports", icon: BarChart3 },
      { label: "Forecasting", href: "/forecasting", icon: TrendingUp },
      { label: "AI Assistant", href: "/ai-assistant", icon: Sparkles },
    ],
  },
  {
    title: "System",
    items: [
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];
