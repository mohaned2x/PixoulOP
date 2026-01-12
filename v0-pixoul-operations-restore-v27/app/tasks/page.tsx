"use client"

import { useState, useEffect } from "react"
import { redirect } from "next/navigation"
import { MainLayout } from "@/components/layout/main-layout"
import { TaskCard } from "@/components/tasks/task-card"
import { TaskForm } from "@/components/tasks/task-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Search } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { getAccessMap } from "@/lib/access"
import { canViewItem } from "@/lib/utils"
import type { Task, Project, Profile } from "@/lib/types"
import { BackLink } from "@/components/navigation/back-link"

export default function TasksPage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [users, setUsers] = useState<Profile[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | undefined>()
  const [searchTerm, setSearchTerm] = useState("")
  const [projectFilter, setProjectFilter] = useState("all")
  const [assigneeFilter, setAssigneeFilter] = useState("all")
  const [activeTab, setActiveTab] = useState("all")

  useEffect(() => {
    checkUser()
    loadData()
  }, [])

  const checkUser = async () => {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      redirect("/auth/login")
      return
    }

    setUser(user)

    const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

    setProfile(profile as Profile)
  }

  const loadData = async () => {
    const supabase = createClient()

    // Load tasks with related data
    const { data: tasksData } = await supabase
      .from("tasks")
      .select(`
        *,
        project:projects(*),
        assignee:profiles!tasks_assigned_to_fkey(*),
        creator:profiles!tasks_created_by_fkey(*)
      `)
      .order("created_at", { ascending: false })
    let list = (tasksData as Task[]) || []
    // Attach access metadata if available
    const ids = list.map(t => t.id)
    const accessMap = await getAccessMap(supabase, "task", ids)
    list = list.map(t => ({ ...t, access: accessMap[t.id] }))
    setTasks(list)

    // Load projects
    const { data: projectsData } = await supabase.from("projects").select("*").order("name")

    setProjects((projectsData as Project[]) || [])

    // Load users
    const { data: usersData } = await supabase.from("profiles").select("*").eq("is_active", true).order("first_name")

    setUsers((usersData as Profile[]) || [])
    setIsLoading(false)
  }

  const handleCreateTask = () => {
    setEditingTask(undefined)
    setShowForm(true)
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setShowForm(true)
  }

  const handleDeleteTask = async (task: Task) => {
    if (!confirm("Are you sure you want to delete this task?")) return

    const supabase = createClient()
    const { error } = await supabase.from("tasks").delete().eq("id", task.id)

    if (!error) {
      loadData()
    }
  }

  const handleStatusChange = async (task: Task, status: string) => {
    const supabase = createClient()
    const { error } = await supabase.from("tasks").update({ status }).eq("id", task.id)

    if (!error) {
      loadData()
    }
  }

  const handleFormSuccess = () => {
    loadData()
  }

  const getFilteredTasks = (statusFilter?: string) => {
    // Enforce per-item visibility
    const visible = tasks.filter((t) => canViewItem(profile, { type: 'task', item: { assigned_to: t.assigned_to, access: t.access } as any }))
    return visible.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesProject = projectFilter === "all" || task.project_id === projectFilter
      const matchesAssignee = assigneeFilter === "all" || task.assigned_to === assigneeFilter
      const matchesStatus = !statusFilter || task.status === statusFilter

      return matchesSearch && matchesProject && matchesAssignee && matchesStatus
    })
  }

  // Tab buckets
  const allTasks = getFilteredTasks()
  const todoTasks = getFilteredTasks('todo')
  const inProgressTasks = getFilteredTasks('in_progress')
  const reviewTasks = getFilteredTasks('review')
  const completedTasks = getFilteredTasks('completed')

  

  if (isLoading) {
    return (
      <MainLayout user={profile}>
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-48 bg-muted rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </MainLayout>
    )
  }

  const TaskGrid = ({ tasks }: { tasks: Task[] }) => (
    <>
      {tasks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={handleEditTask}
              onDelete={handleDeleteTask}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">No tasks found.</p>
          <Button onClick={handleCreateTask}>
            <Plus className="w-4 h-4 mr-2" />
            Create Your First Task
          </Button>
        </div>
      )}
    </>
  )

  return (
    <MainLayout user={profile}>
      <div className="p-6 space-y-6">
        <BackLink />
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Tasks</h1>
            <p className="text-muted-foreground">Track and manage tasks across all projects.</p>
          </div>
          <Button onClick={handleCreateTask}>
            <Plus className="w-4 h-4 mr-2" />
            New Task
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={projectFilter} onValueChange={setProjectFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Filter by project" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Projects</SelectItem>
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Filter by assignee" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Assignees</SelectItem>
              {users.map((user) => (
                <SelectItem key={user.id} value={user.id}>
                  {user.first_name} {user.last_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Task Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="all">All ({allTasks.length})</TabsTrigger>
            <TabsTrigger value="todo">Todo ({todoTasks.length})</TabsTrigger>
            <TabsTrigger value="in_progress">In Progress ({inProgressTasks.length})</TabsTrigger>
            <TabsTrigger value="review">Review ({reviewTasks.length})</TabsTrigger>
            <TabsTrigger value="completed">Completed ({completedTasks.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6">
            <TaskGrid tasks={allTasks} />
          </TabsContent>

          <TabsContent value="todo" className="mt-6">
            <TaskGrid tasks={todoTasks} />
          </TabsContent>

          <TabsContent value="in_progress" className="mt-6">
            <TaskGrid tasks={inProgressTasks} />
          </TabsContent>

          <TabsContent value="review" className="mt-6">
            <TaskGrid tasks={reviewTasks} />
          </TabsContent>

          <TabsContent value="completed" className="mt-6">
            <TaskGrid tasks={completedTasks} />
          </TabsContent>
        </Tabs>

        {/* Task Form */}
        <TaskForm
          task={editingTask}
          isOpen={showForm}
          onClose={() => setShowForm(false)}
          onSuccess={handleFormSuccess}
          projects={projects}
          users={users}
        />
      </div>
    </MainLayout>
  )
}
