import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import type { Profile } from "@/lib/types"

interface TeamMemberWorkload {
  user: Profile
  activeTasks: number
  completedThisWeek: number
  overdueTasks: number
  workloadPercentage: number
}

interface TeamWorkloadProps {
  teamWorkload: TeamMemberWorkload[]
}

export function TeamWorkload({ teamWorkload }: TeamWorkloadProps) {
  const getWorkloadColor = (percentage: number) => {
    if (percentage >= 90) return "text-red-500"
    if (percentage >= 70) return "text-yellow-500"
    return "text-green-500"
  }

  const getWorkloadLabel = (percentage: number) => {
    if (percentage >= 90) return "Overloaded"
    if (percentage >= 70) return "Busy"
    return "Available"
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Team Workload</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {teamWorkload.slice(0, 6).map((member) => (
          <div key={member.user.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={member.user.avatar_url || "/placeholder.svg"} />
                  <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                    {member.user.first_name?.[0]}
                    {member.user.last_name?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {member.user.first_name} {member.user.last_name}
                  </p>
                  <p className="text-xs text-muted-foreground capitalize">
                    {member.user.role} • {member.user.department}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={getWorkloadColor(member.workloadPercentage)}>
                  {getWorkloadLabel(member.workloadPercentage)}
                </Badge>
                <span className="text-sm text-muted-foreground">{member.workloadPercentage}%</span>
              </div>
            </div>
            <Progress value={member.workloadPercentage} className="h-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{member.activeTasks} active</span>
              <span>{member.completedThisWeek} completed this week</span>
              {member.overdueTasks > 0 && <span className="text-red-500">{member.overdueTasks} overdue</span>}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
