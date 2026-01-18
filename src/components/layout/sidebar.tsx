'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  CheckSquare2,
  Calendar,
  BookOpen,
  BrainCircuit,
  User,
  LogOut,
  University,
  Star,
  LineChart,
  Package,
  Folder,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/tasks', icon: CheckSquare2, label: 'Tasks' },
  { href: '/calendar', icon: Star, label: 'Calendar' },
  { 
    href: '/study-tools', 
    icon: Package, 
    label: 'Study Tools',
    subItems: [
        { href: '/study-tools/pomodoro', label: 'Pomodoro Timer' },
        { href: '/study-tools/flashcards', label: 'Flashcards' },
        { href: '/study-tools/library', label: 'Personal Library' },
        { href: '/study-tools/exams', label: 'Exam Countdown' },
    ]
  },
  { href: '/progress', icon: LineChart, label: 'Progress'},
  { href: '/ai-assistant', icon: BrainCircuit, label: 'AI Assistant' },
];

const bottomNavItems = [
    { href: '/profile', icon: User, label: 'Profile/Settings' },
]

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <aside className="fixed inset-y-0 left-0 z-10 hidden w-64 flex-col border-r bg-card text-card-foreground sm:flex">
      <div className="flex h-20 items-center border-b px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <University className="h-8 w-8 text-primary" />
          <span className="text-xl">CampusMatrix</span>
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto p-4">
        <Accordion type="multiple" defaultValue={navItems.filter(item => item.subItems && pathname.startsWith(item.href)).map(item => item.href)} className="w-full">
          {navItems.map((item) => (
            item.subItems ? (
                 <AccordionItem value={item.href} key={item.href} className="border-b-0">
                    <AccordionTrigger 
                        className={cn('flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10 hover:no-underline',
                         pathname.startsWith(item.href) && 'bg-primary/10 text-primary font-medium'
                        )}
                    >
                         <item.icon className={cn("h-5 w-5", pathname.startsWith(item.href) && "fill-primary")} />
                        <span>{item.label}</span>
                    </AccordionTrigger>
                    <AccordionContent className="pl-8 pt-1 pb-0">
                        <div className="flex flex-col gap-1">
                        {item.subItems.map(subItem => (
                             <Link
                                key={subItem.href}
                                href={subItem.href}
                                className={cn(
                                    'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10 text-sm',
                                    pathname === subItem.href ? 'bg-primary/5 text-primary font-medium' : ''
                                )}
                                >
                                <span>{subItem.label}</span>
                            </Link>
                        ))}
                        </div>
                    </AccordionContent>
                </AccordionItem>
            ) : (
                <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10',
                        pathname.startsWith(item.href) ? 'bg-primary/10 text-primary font-medium' : ''
                    )}
                    >
                    <item.icon className={cn("h-5 w-5", pathname.startsWith(item.href) && "fill-primary")} />
                    <span>{item.label}</span>
                </Link>
            )
          ))}
        </Accordion>
      </nav>
      <nav className="p-4 mt-auto border-t">
        <div className="flex flex-col gap-2">
            {bottomNavItems.map((item) => (
                <Link
                key={item.href}
                href={item.href}
                className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10',
                    pathname === item.href ? 'bg-primary/10 text-primary font-medium' : ''
                )}
                >
                <item.icon className="h-5 w-5" />
                <span>{item.label}</span>
                </Link>
            ))}
             <button
                onClick={() => router.push('/')}
                className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10'
                )}
                >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
            </button>
        </div>
      </nav>
    </aside>
  );
}
