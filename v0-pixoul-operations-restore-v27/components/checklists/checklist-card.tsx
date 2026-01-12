"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { MoreHorizontal, CheckSquare, Copy, Play } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import type { Checklist } from "@/lib/types"

interface ChecklistCardProps {
  checklist: Checklist & { completionRate?: number; totalItems?: number }
  onEdit?: (checklist: Checklist) => void
  onDelete?: (checklist: Checklist) => void
  onDuplicate?: (checklist: Checklist) => void
  onUse?: (checklist: Checklist) => void
}

export function ChecklistCard({ checklist, onEdit, onDelete, onDuplicate, onUse }: ChecklistCardProps) {
  const getCategoryColor = (category?: string) => {
    if (!category) return "bg-gray-500"

    const colors: Record<string, string> = {
      "Project Management": "bg-blue-500",
      Development: "bg-green-500",
      DevOps: "bg-purple-500",
      Sales: "bg-orange-500",
      Security: "bg-red-500",
      HR: "bg-pink-500",
      Operations: "bg-indigo-500",
    }

    return colors[category] || "bg-gray-500"
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-semibold text-foreground line-clamp-1">{checklist.name}</h3>
              {checklist.is_template && (
                <Badge variant="secondary" className="text-xs">
                  Template
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2">{checklist.description}</p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onUse?.(checklist)}>
                <Play className="mr-2 h-4 w-4" />
                Use Checklist
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDuplicate?.(checklist)}>
                <Copy className="mr-2 h-4 w-4" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit?.(checklist)}>Edit Checklist</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete?.(checklist)} className="text-destructive">
                Delete Checklist
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Category */}
        {checklist.category && (
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${getCategoryColor(checklist.category)}`} />
            <span className="text-sm text-muted-foreground">{checklist.category}</span>
          </div>
        )}

        {/* Progress (if available) */}
        {typeof checklist.completionRate === "number" && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Completion Rate</span>
              <span className="font-medium">{checklist.completionRate}%</span>
            </div>
            <Progress value={checklist.completionRate} className="h-2" />
          </div>
        )}

        {/* Items count */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CheckSquare className="h-4 w-4" />
          <span>{checklist.totalItems || checklist.items?.length || 0} items</span>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button size="sm" onClick={() => onUse?.(checklist)} className="flex-1">
            <Play className="w-4 h-4 mr-2" />
            Use Checklist
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
