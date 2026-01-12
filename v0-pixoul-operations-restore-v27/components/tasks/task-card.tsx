"use client"

import * as React from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { MoreHorizontal, Calendar, Clock, User } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { ShareModal } from "@/components/shared/share-modal"
import { format, isBefore } from "date-fns"
import type { AccessControl, Task } from "@/lib/types"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase/client"
import { setItemAccess } from "@/lib/access"

interface TaskCardProps {
  task: Task
  onEdit?: (task: Task) => void
  onDelete?: (task: Task) => void
  onStatusChange?: (task: Task, status: string) => void
}

export function TaskCard({ task, onEdit, onDelete, onStatusChange }: TaskCardProps) {
  const [shareOpen, setShareOpen] = React.useState(false)
  const defaultAccess: AccessControl = React.useMemo(() => ({
    owner_id: task.created_by || "",
    shared_users: [],
    shared_roles: [],
  }), [task.created_by])
  const [showDetails, setShowDetails] = React.useState(false)
  const getStatusColor = (status: string) => {
    switch (status) {
      case "todo":
        return "bg-gray-500 text-white"
      case "in_progress":
        return "bg-blue-500 text-white"
      case "review":
        return "bg-purple-500 text-white"
      case "completed":
        return "bg-green-500 text-white"
      default:
        return "bg-gray-500 text-white"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "border-l-red-500"
      case "high":
        return "border-l-orange-500"
      case "medium":
        return "border-l-yellow-500"
      case "low":
        return "border-l-green-500"
      default:
        return "border-l-gray-500"
    }
  }

  const getStatusLabel = (status: string) => {
    return status.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())
  }

  const isOverdue = task.due_date && isBefore(new Date(task.due_date), new Date()) && task.status !== "completed"

  return (
    <Card className={cn("hover:shadow-md transition-shadow border-l-4", getPriorityColor(task.priority))}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-foreground mb-1 line-clamp-1">{task.title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2">{task.description}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={getStatusColor(task.status)}>{getStatusLabel(task.status)}</Badge>
            {isOverdue && <Badge variant="destructive">Overdue</Badge>}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onStatusChange?.(task, "todo")}>Mark as Todo</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onStatusChange?.(task, "in_progress")}>
                  Mark as In Progress
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onStatusChange?.(task, "review")}>Mark as Review</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onStatusChange?.(task, "completed")}>
                  Mark as Completed
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShowDetails(true)}>View Details</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit?.(task)}>Edit Task</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShareOpen(true)}>Share...</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onDelete?.(task)} className="text-destructive">
                  Delete Task
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Task Details */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          {task.due_date && (
            <div className={cn("flex items-center gap-2", isOverdue ? "text-red-500" : "text-muted-foreground")}>
              <Calendar className="h-4 w-4" />
              <span>{format(new Date(task.due_date), "MMM dd, yyyy")}</span>
            </div>
          )}
          {task.estimated_hours && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>{task.estimated_hours}h estimated</span>
            </div>
          )}
          {task.assignee && (
            <div className="flex items-center gap-2 text-muted-foreground col-span-2">
              <User className="h-4 w-4" />
              <Avatar className="h-5 w-5">
                <AvatarImage src={task.assignee.avatar_url || "/placeholder.svg"} />
                <AvatarFallback className="text-xs">
                  {task.assignee.first_name?.[0]}
                  {task.assignee.last_name?.[0]}
                </AvatarFallback>
              </Avatar>
              <span>
                {task.assignee.first_name} {task.assignee.last_name}
              </span>
            </div>
          )}
        </div>

        {task.project && (
          <div className="pt-2 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Project: <span className="font-medium text-foreground">{task.project.name}</span>
            </p>
          </div>
        )}
      </CardContent>
      <ShareModal
        open={shareOpen}
        onOpenChange={setShareOpen}
        access={task.access || defaultAccess}
        onSave={async (updated) => {
          const supabase = createClient()
          await setItemAccess(supabase, "task", task.id, updated)
        }}
      />
      {showDetails && (
        <div className="px-6 pb-6">
          <div className="rounded-lg border border-border p-4 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-foreground">{task.title}</h4>
              <button className="text-sm text-muted-foreground hover:underline" onClick={() => setShowDetails(false)}>Close</button>
            </div>
            <p className="text-sm text-muted-foreground">{task.description || "No description."}</p>
            <div className="text-xs text-muted-foreground">Due: {task.due_date ? new Date(task.due_date).toLocaleString() : "—"}</div>
            <div className="text-xs text-muted-foreground">Status: {task.status}</div>
            <div className="text-xs text-muted-foreground">Assignees: {task.assignee ? `${task.assignee.first_name} ${task.assignee.last_name}` : "Unassigned"}</div>
          </div>
        </div>
      )}
    </Card>
  )
}
