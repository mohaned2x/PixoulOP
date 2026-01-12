"use client"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  BarChart3,
  CheckSquare,
  Clock,
  HardDrive,
  Home,
  Settings,
  Users,
  ClipboardList,
  Building,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { Profile } from "@/lib/types"

interface SidebarProps {
  user?: Profile
}

const navigationItems = [
  {
    title: "Overview",
    items: [
      {
        title: "Dashboard",
        href: "/dashboard",
        icon: Home,
        description: "Operations overview and metrics",
      },
    ],
  },
  {
    title: "Operations",
    items: [
      {
        title: "Tasks",
        href: "/tasks",
        icon: CheckSquare,
        description: "Track and assign tasks",
      },
      {
        title: "Checklists",
        href: "/checklists",
        icon: ClipboardList,
        description: "Standard operating procedures",
      },
    ],
  },
  {
    title: "Workforce",
    items: [
      {
        title: "Attendance",
        href: "/attendance",
        icon: Clock,
        description: "Time tracking and attendance",
      },
      {
        title: "Team",
        href: "/team",
        icon: Users,
        description: "Team members and roles",
      },
    ],
  },
  {
    title: "Resources",
    items: [
      {
        title: "Documents & Forms",
        href: "/documents",
        icon: HardDrive,
        description: "Files and form submissions",
      },
    ],
  },
  {
    title: "Insights",
    items: [
      {
        title: "Reports",
        href: "/reports",
        icon: BarChart3,
        description: "Analytics and reporting",
      },
    ],
  },
]

const adminItems = [
  {
    title: "Administration",
    items: [
      {
        title: "Company",
        href: "/admin/company",
        icon: Building,
        description: "Company settings and configuration",
      },
      {
        title: "Settings",
        href: "/admin/settings",
        icon: Settings,
        description: "System configuration",
      },
    ],
  },
]

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname()
  const isAdmin = user?.role === "admin"

  const allItems = [...navigationItems, ...(isAdmin ? adminItems : [])]

  return (
    <div className="w-64 border-r border-border bg-sidebar/50 backdrop-blur supports-[backdrop-filter]:bg-sidebar/50">
      <ScrollArea className="h-full py-6">
        <div className="px-3 space-y-6">
          {allItems.map((section) => (
            <div key={section.title}>
              <h3 className="mb-2 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {section.title}
              </h3>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
                  return (
                    <Link key={item.href} href={item.href}>
                      <Button
                        variant={isActive ? "secondary" : "ghost"}
                        className={cn(
                          "w-full justify-start gap-3 px-3 py-2 h-auto transition-all duration-200",
                          isActive &&
                            "bg-sidebar-accent text-sidebar-accent-foreground border-l-2 border-primary font-semibold shadow-sm",
                          !isActive && "hover:bg-sidebar-accent/50",
                        )}
                      >
                        <item.icon className={cn("w-4 h-4 shrink-0 transition-colors", isActive && "text-primary")} />
                        <div className="flex-1 text-left">
                          <div className={cn("text-sm", isActive ? "font-semibold" : "font-medium")}>{item.title}</div>
                          <div className="text-xs text-muted-foreground">{item.description}</div>
                        </div>
                      </Button>
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
