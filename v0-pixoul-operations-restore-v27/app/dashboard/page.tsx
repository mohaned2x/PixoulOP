import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { MainLayout } from "@/components/layout/main-layout"
import { StatsCard } from "@/components/dashboard/stats-cards"
import { ProjectProgressChart } from "@/components/dashboard/project-progress-chart"
import { RecentActivity } from "@/components/dashboard/recent-activity"
import { TaskDistributionChart } from "@/components/dashboard/task-distribution-chart"
import { TeamWorkload } from "@/components/dashboard/team-workload"
import { UpcomingDeadlines } from "@/components/dashboard/upcoming-deadlines"
import { BackLink } from "@/components/navigation/back-link"
import {
  getDashboardStats,
  getProjectsWithProgress,
  getTasksWithDetails,
  getTeamWorkload,
  getTaskDistribution,
} from "@/lib/dashboard-data"
import { FolderOpen, CheckSquare, Users, TrendingUp } from "lucide-react"
import type { Profile } from "@/lib/types"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) {
    redirect("/auth/login")
  }

  // Get user profile
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  // Get dashboard data
  const [dashboardStats, projectsWithProgress, tasksWithDetails, teamWorkload, taskDistribution] = await Promise.all([
    getDashboardStats(),
    getProjectsWithProgress(),
    getTasksWithDetails(),
    getTeamWorkload(),
    getTaskDistribution(),
  ])

  // Calculate completion rate
  const completionRate =
    dashboardStats.total_tasks > 0 ? Math.round((dashboardStats.completed_tasks / dashboardStats.total_tasks) * 100) : 0

  return (
    <MainLayout user={profile as Profile}>
      <div className="p-6 space-y-6">
        <BackLink />
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl heading mb-2">Operations Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {profile?.first_name}. Here's what's happening with your operations.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Active Tasks"
            value={dashboardStats.total_tasks - dashboardStats.completed_tasks}
            change={{
              value: 2,
              period: "from last month",
              trend: "up",
            }}
            icon={<FolderOpen className="w-4 h-4" />}
          />

          <StatsCard
            title="Pending Maintenance"
            value={0}
            change={{
              value: -5,
              period: "from yesterday",
              trend: "down",
            }}
            icon={<CheckSquare className="w-4 h-4" />}
          />

          <StatsCard
            title="Team Members"
            value={dashboardStats.team_members}
            change={{
              value: 0,
              period: "all active",
              trend: "neutral",
            }}
            icon={<Users className="w-4 h-4" />}
          />

          <StatsCard
            title="Checklist Completion%"
            value={`${completionRate}%`}
            change={{
              value: 3,
              period: "this week",
              trend: "up",
            }}
            icon={<TrendingUp className="w-4 h-4" />}
          />
        </div>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            <ProjectProgressChart projects={projectsWithProgress} />
            <TaskDistributionChart data={taskDistribution} />
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <RecentActivity activities={dashboardStats.recent_activity} />
            <UpcomingDeadlines tasks={tasksWithDetails} />
          </div>
        </div>

        {/* Team Workload */}
        <div className="grid grid-cols-1 xl:grid-cols-1 gap-6">
          <TeamWorkload teamWorkload={teamWorkload} />
        </div>
      </div>
    </MainLayout>
  )
}
