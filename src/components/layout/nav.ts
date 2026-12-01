import {
  BarChart3,
  BrainCircuit,
  Bot,
  Brain,
  CalendarDays,
  CheckCircle2,
  Clapperboard,
  FlaskConical,
  FolderOpen,
  KanbanSquare,
  LayoutDashboard,
  Lightbulb,
  Settings,
  Star,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: 'Run',
    items: [
      { href: '/', label: 'Command Center', icon: LayoutDashboard },
      { href: '/brain', label: 'Brain', icon: BrainCircuit },
      { href: '/approvals', label: 'Approvals', icon: CheckCircle2 },
      { href: '/calendar', label: 'Calendar', icon: CalendarDays },
    ],
  },
  {
    label: 'Create',
    items: [
      { href: '/log', label: 'The Log', icon: FlaskConical },
      { href: '/ideas', label: 'Idea Bank', icon: Lightbulb },
      { href: '/pipeline', label: 'Pipeline', icon: KanbanSquare },
      { href: '/studio', label: 'Studio', icon: FolderOpen },
      { href: '/brand', label: 'Brand Brain', icon: Brain },
    ],
  },
  {
    label: 'Grow',
    items: [
      { href: '/analytics', label: 'Analytics', icon: BarChart3 },
      { href: '/agents', label: 'Agents', icon: Bot },
      { href: '/portfolio', label: 'Portfolio', icon: Star },
    ],
  },
  { label: 'System', items: [{ href: '/settings', label: 'Settings', icon: Settings }] },
];

export const ALL_NAV: NavItem[] = [
  ...NAV_GROUPS.flatMap((g) => g.items),
  { href: '/p', label: 'Public portfolio', icon: Clapperboard },
];

export function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}
