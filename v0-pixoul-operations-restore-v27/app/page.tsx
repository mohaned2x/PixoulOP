import { redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { MainLayout } from "@/components/layout/main-layout"
import { Card, CardDescription, CardTitle } from "@/components/ui/card"
import type { Profile } from "@/lib/types"
import {
  Home,
  CheckSquare,
  ClipboardList,
  Clock,
  Users,
  HardDrive,
  BarChart3,
} from "lucide-react"

export default async function HomePage() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  const sections = [
    {
      title: "Dashboard",
      href: "/dashboard",
      icon: Home,
      description: "Operations overview and metrics",
    },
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
    {
      title: "Documents & Forms",
      href: "/documents",
      icon: HardDrive,
      description: "Files and form submissions",
    },
    {
      title: "Reports",
      href: "/reports",
      icon: BarChart3,
      description: "Analytics and reporting",
    },
  ]

  return (
    <MainLayout user={profile as Profile}>
      <div className="max-w-6xl mx-auto p-6 space-y-8">
        <div>
          <h1 className="text-3xl heading mb-2 text-center sm:text-left">Welcome to Pixoul Ops HQ</h1>
          <p className="text-muted-foreground">Choose where to go to get started.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sections.map((item) => (
            <Link key={item.href} href={item.href} className="group focus:outline-none">
              <Card className="h-full transition-transform duration-200 ease-out hover:scale-[1.03] hover:ring-1 hover:ring-[--ring] pixoul-glow-hover">
                <div className="flex items-start gap-4 px-6">
                  <div className="rounded-lg p-2 text-white pixoul-gradient transition-all duration-200 group-hover:shadow-[0_0_20px_#38C2D955]">
                    <item.icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-lg heading">{item.title}</CardTitle>
                    <CardDescription>{item.description}</CardDescription>
                  </div>
                </div>
                {/* clickable area embellishment */}
                <div className="px-6 pt-2 text-right text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                  Click to open
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </MainLayout>
  )
}
