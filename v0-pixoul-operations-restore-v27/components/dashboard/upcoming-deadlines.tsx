import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, AlertTriangle } from "lucide-react"
import { formatDistanceToNow, isBefore, addDays } from "date-fns"
import type { Task } from "@/lib/types"

interface UpcomingDeadlinesProps {
  tasks: Task[]
}

export function UpcomingDeadlines({ tasks }: UpcomingDeadlinesProps) {
  const now = new Date()
  const upcomingTasks = tasks
    .filter((task) => task.due_date && task.status !== "completed")
    .sort((a, b) => new Date(a.due_date!).getTime() - new Date(b.due_date!).getTime())
    .slice(0, 8)

  const getUrgencyLevel = (dueDate: string) => {
    const due = new Date(dueDate)
    if (isBefore(due, now)) return "overdue"
    if (isBefore(due, addDays(now, 1))) return "urgent"
    if (isBefore(due, addDays(now, 3))) return "soon"
    return "normal"
  }

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "overdue":
        return "text-red-500 bg-red-500/10"
      case "urgent":
        return "text-orange-500 bg-orange-500/10"
      case "soon":
        return "text-yellow-500 bg-yellow-500/10"
      default:
        return "text-blue-500 bg-blue-500/10"
    }
  }

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency) {
      case "overdue":
        return <AlertTriangle className="w-3 h-3" />
      case "urgent":
        return <Clock className="w-3 h-3" />
      default:
        return <Calendar className="w-3 h-3" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-500"
      case "high":
        return "bg-orange-500"
      case "medium":
        return "bg-yellow-500"
      default:
        return "bg-green-500"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Deadlines</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {upcomingTasks.map((task) => {
          const urgency = getUrgencyLevel(task.due_date!)
          return (
            <div key={task.id} className="flex items-start gap-3 p-3 rounded-lg border border-border/50">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${getPriorityColor(task.priority)}`} />
                <Badge variant="outline" className={getUrgencyColor(urgency)}>
                  {getUrgencyIcon(urgency)}
                  <span className="ml-1 capitalize">{urgency}</span>
                </Badge>
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-medium text-foreground">{task.title}</h4>
                <p className="text-xs text-muted-foreground">
                  Due {formatDistanceToNow(new Date(task.due_date!), { addSuffix: true })}
                </p>
                {task.assignee && (
                  <p className="text-xs text-muted-foreground">
                    Assigned to {task.assignee.first_name} {task.assignee.last_name}
                  </p>
                )}
              </div>
            </div>
          )
        })}
        {upcomingTasks.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">No upcoming deadlines</p>
        )}
      </CardContent>
    </Card>
  )
}
