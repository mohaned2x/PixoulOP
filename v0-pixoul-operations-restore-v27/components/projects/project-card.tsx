"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { MoreHorizontal, Calendar, DollarSign, User } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { format } from "date-fns"
import type { Project } from "@/lib/types"
import { cn } from "@/lib/utils"

interface ProjectCardProps {
  project: Project & { progress: number }
  onEdit?: (project: Project) => void
  onDelete?: (project: Project) => void
  onView?: (project: Project) => void
}

export function ProjectCard({ project, onEdit, onDelete, onView }: ProjectCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-blue-500 text-white"
      case "completed":
        return "bg-green-500 text-white"
      case "on_hold":
        return "bg-yellow-500 text-black"
      case "planning":
        return "bg-purple-500 text-white"
      case "cancelled":
        return "bg-red-500 text-white"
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

  return (
    <Card
      className={cn("hover:shadow-md transition-shadow cursor-pointer border-l-4", getPriorityColor(project.priority))}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-foreground mb-1 line-clamp-1">{project.name}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2">{project.description}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={getStatusColor(project.status)}>{getStatusLabel(project.status)}</Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onView?.(project)}>View Details</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit?.(project)}>Edit Project</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onDelete?.(project)} className="text-destructive">
                  Delete Project
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{project.progress}%</span>
          </div>
          <Progress value={project.progress} className="h-2" />
        </div>

        {/* Project Details */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          {project.start_date && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>{format(new Date(project.start_date), "MMM dd, yyyy")}</span>
            </div>
          )}
          {project.budget && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <DollarSign className="h-4 w-4" />
              <span>${project.budget.toLocaleString()}</span>
            </div>
          )}
          {project.manager && (
            <div className="flex items-center gap-2 text-muted-foreground col-span-2">
              <User className="h-4 w-4" />
              <Avatar className="h-5 w-5">
                <AvatarImage src={project.manager.avatar_url || "/placeholder.svg"} />
                <AvatarFallback className="text-xs">
                  {project.manager.first_name?.[0]}
                  {project.manager.last_name?.[0]}
                </AvatarFallback>
              </Avatar>
              <span>
                {project.manager.first_name} {project.manager.last_name}
              </span>
            </div>
          )}
        </div>

        {project.client_name && (
          <div className="pt-2 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Client: <span className="font-medium text-foreground">{project.client_name}</span>
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
