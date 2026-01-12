import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { formatDistanceToNow } from "date-fns"
import type { ActivityLog, Profile } from "@/lib/types"

interface RecentActivityProps {
  activities: (ActivityLog & { user?: Profile })[]
}

export function RecentActivity({ activities }: RecentActivityProps) {
  const getActionColor = (action: string) => {
    if (action.includes("completed")) return "text-green-500"
    if (action.includes("created")) return "text-blue-500"
    if (action.includes("updated")) return "text-yellow-500"
    if (action.includes("deleted")) return "text-red-500"
    return "text-muted-foreground"
  }

  const getActionLabel = (action: string) => {
    return action.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {activities.slice(0, 8).map((activity) => (
          <div key={activity.id} className="flex items-start gap-3">
            <Avatar className="w-8 h-8">
              <AvatarImage src={activity.user?.avatar_url || "/placeholder.svg"} />
              <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                {activity.user?.first_name?.[0]}
                {activity.user?.last_name?.[0]}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-foreground">
                  {activity.user?.first_name} {activity.user?.last_name}
                </span>
                <Badge variant="outline" className={getActionColor(activity.action)}>
                  {getActionLabel(activity.action)}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {activity.entity_type} • {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
              </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
