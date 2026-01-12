import { createClient } from "@/lib/supabase/server"
import type { DashboardStats } from "@/lib/types"

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient()

  // Get project counts
  const { data: projects } = await supabase.from("projects").select("id, status")

  const totalProjects = projects?.length || 0
  const activeProjects = projects?.filter((p) => p.status === "active").length || 0

  // Get task counts
  const { data: tasks } = await supabase.from("tasks").select("id, status")

  const totalTasks = tasks?.length || 0
  const completedTasks = tasks?.filter((t) => t.status === "completed").length || 0

  // Get team member count
  const { data: profiles } = await supabase.from("profiles").select("id").eq("is_active", true)

  const teamMembers = profiles?.length || 0

  // Get recent activity
  const { data: recentActivity } = await supabase
    .from("activity_logs")
    .select(`
      *,
      user:profiles(*)
    `)
    .order("created_at", { ascending: false })
    .limit(10)

  return {
    total_projects: totalProjects,
    active_projects: activeProjects,
    total_tasks: totalTasks,
    completed_tasks: completedTasks,
    team_members: teamMembers,
    recent_activity: (recentActivity as any[]) || [],
  }
}

export async function getProjectsWithProgress() {
  const supabase = await createClient()

  const { data: projects } = await supabase
    .from("projects")
    .select(`
      *,
      manager:profiles!projects_manager_id_fkey(*)
    `)
    .order("created_at", { ascending: false })

  if (!projects) return []

  // Calculate progress for each project
  const projectsWithProgress = await Promise.all(
    projects.map(async (project) => {
      const { data: progressData } = await supabase.rpc("get_project_progress", { project_id: project.id })

      const progress = progressData?.[0]?.progress_percentage || 0

      return {
        ...project,
        progress: Math.round(progress),
      }
    }),
  )

  return projectsWithProgress
}

export async function getTasksWithDetails() {
  const supabase = await createClient()

  const { data: tasks } = await supabase
    .from("tasks")
    .select(`
      *,
      project:projects(*),
      assignee:profiles!tasks_assigned_to_fkey(*),
      creator:profiles!tasks_created_by_fkey(*)
    `)
    .order("created_at", { ascending: false })

  return (tasks as any[]) || []
}

export async function getTeamWorkload() {
  const supabase = await createClient()

  const { data: profiles } = await supabase.from("profiles").select("*").eq("is_active", true)

  if (!profiles) return []

  const teamWorkload = await Promise.all(
    profiles.map(async (profile) => {
      const { data: workloadData } = await supabase.rpc("get_user_workload", { user_id: profile.id })

      const workload = workloadData?.[0] || {
        active_tasks: 0,
        overdue_tasks: 0,
        completed_this_week: 0,
      }

      // Calculate workload percentage (simple formula based on active tasks)
      const workloadPercentage = Math.min(100, workload.active_tasks * 10 + workload.overdue_tasks * 20)

      return {
        user: profile,
        activeTasks: workload.active_tasks,
        completedThisWeek: workload.completed_this_week,
        overdueTasks: workload.overdue_tasks,
        workloadPercentage,
      }
    }),
  )

  return teamWorkload.sort((a, b) => b.workloadPercentage - a.workloadPercentage)
}

export async function getTaskDistribution() {
  const supabase = await createClient()

  const { data: tasks } = await supabase.from("tasks").select("status")

  if (!tasks) return []

  const statusCounts = tasks.reduce(
    (acc, task) => {
      acc[task.status] = (acc[task.status] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  const colors = {
    todo: "#6366f1",
    in_progress: "#f59e0b",
    review: "#8b5cf6",
    completed: "#10b981",
  }

  return Object.entries(statusCounts).map(([status, count]) => ({
    name: status.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase()),
    value: count,
    color: colors[status as keyof typeof colors] || "#6b7280",
  }))
}
