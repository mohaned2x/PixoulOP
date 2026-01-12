"use client"

import { cn } from "@/lib/utils"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import type { Project } from "@/lib/types"

interface ProjectProgressChartProps {
  projects: (Project & { progress: number })[]
}

export function ProjectProgressChart({ projects }: ProjectProgressChartProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-blue-500"
      case "completed":
        return "bg-green-500"
      case "on_hold":
        return "bg-yellow-500"
      case "planning":
        return "bg-purple-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "active":
        return "Active"
      case "completed":
        return "Completed"
      case "on_hold":
        return "On Hold"
      case "planning":
        return "Planning"
      case "cancelled":
        return "Cancelled"
      default:
        return status
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Project Progress</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {projects.slice(0, 5).map((project) => (
          <div key={project.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-medium text-foreground">{project.name}</h4>
                <Badge variant="secondary" className={cn("text-xs", getStatusColor(project.status))}>
                  {getStatusLabel(project.status)}
                </Badge>
              </div>
              <span className="text-sm text-muted-foreground">{project.progress}%</span>
            </div>
            <Progress value={project.progress} className="h-2" />
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
