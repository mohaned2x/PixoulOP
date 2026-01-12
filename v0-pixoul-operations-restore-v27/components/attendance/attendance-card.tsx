"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, MapPin, Calendar } from "lucide-react"
import { format } from "date-fns"

interface AttendanceRecord {
  id: string
  user_id: string
  clock_in: string
  clock_out?: string
  break_duration?: number
  location?: string
  notes?: string
  status: "present" | "absent" | "late" | "on_break"
  user: {
    full_name: string
    email: string
  }
}

interface AttendanceCardProps {
  record: AttendanceRecord
  onClockOut?: (id: string) => void
  onStartBreak?: (id: string) => void
  onEndBreak?: (id: string) => void
}

export function AttendanceCard({ record, onClockOut, onStartBreak, onEndBreak }: AttendanceCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "present":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "absent":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      case "late":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      case "on_break":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20"
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
    }
  }

  const calculateHours = () => {
    if (!record.clock_out) return "In Progress"
    const clockIn = new Date(record.clock_in)
    const clockOut = new Date(record.clock_out)
    const hours = (clockOut.getTime() - clockIn.getTime()) / (1000 * 60 * 60)
    return `${hours.toFixed(1)} hours`
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-foreground">{record.user.full_name}</CardTitle>
          <Badge className={getStatusColor(record.status)}>{record.status.replace("_", " ")}</Badge>
        </div>
        <p className="text-xs text-muted-foreground">{record.user.email}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <span className="text-foreground">
            {format(new Date(record.clock_in), "h:mm a")}
            {record.clock_out && ` - ${format(new Date(record.clock_out), "h:mm a")}`}
          </span>
        </div>

        {record.location && (
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">{record.location}</span>
          </div>
        )}

        <div className="flex items-center gap-2 text-sm">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">{calculateHours()}</span>
        </div>

        {record.notes && <p className="text-xs text-muted-foreground bg-muted/50 p-2 rounded">{record.notes}</p>}

        {!record.clock_out && (
          <div className="flex gap-2 pt-2">
            {record.status === "on_break" ? (
              <Button size="sm" variant="outline" onClick={() => onEndBreak?.(record.id)} className="flex-1">
                End Break
              </Button>
            ) : (
              <Button size="sm" variant="outline" onClick={() => onStartBreak?.(record.id)} className="flex-1">
                Start Break
              </Button>
            )}
            <Button size="sm" onClick={() => onClockOut?.(record.id)} className="flex-1">
              Clock Out
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
