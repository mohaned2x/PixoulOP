"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, FileText, Eye, Edit } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import type { Form } from "@/lib/types"

interface FormCardProps {
  form: Form & { submissionCount?: number }
  onEdit?: (form: Form) => void
  onDelete?: (form: Form) => void
  onView?: (form: Form) => void
  onViewSubmissions?: (form: Form) => void
}

export function FormCard({ form, onEdit, onDelete, onView, onViewSubmissions }: FormCardProps) {
  const getCategoryColor = (category?: string) => {
    if (!category) return "bg-gray-500"

    const colors: Record<string, string> = {
      Safety: "bg-red-500",
      Operations: "bg-blue-500",
      HR: "bg-green-500",
      Finance: "bg-purple-500",
      IT: "bg-orange-500",
      Quality: "bg-pink-500",
    }

    return colors[category] || "bg-gray-500"
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-semibold text-foreground line-clamp-1">{form.name}</h3>
              <Badge variant={form.is_active ? "default" : "secondary"}>{form.is_active ? "Active" : "Inactive"}</Badge>
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2">{form.description}</p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView?.(form)}>
                <Eye className="mr-2 h-4 w-4" />
                Preview Form
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onViewSubmissions?.(form)}>
                <FileText className="mr-2 h-4 w-4" />
                View Submissions ({form.submissionCount || 0})
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit?.(form)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit Form
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete?.(form)} className="text-destructive">
                Delete Form
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Category */}
        {form.category && (
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${getCategoryColor(form.category)}`} />
            <span className="text-sm text-muted-foreground">{form.category}</span>
          </div>
        )}

        {/* Field count */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <FileText className="h-4 w-4" />
          <span>{form.fields.length} fields</span>
        </div>

        {/* Submission count */}
        {typeof form.submissionCount === "number" && (
          <div className="text-sm text-muted-foreground">{form.submissionCount} submissions</div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button size="sm" onClick={() => onView?.(form)} className="flex-1">
            <Eye className="w-4 h-4 mr-2" />
            Preview
          </Button>
          <Button size="sm" variant="outline" onClick={() => onViewSubmissions?.(form)}>
            <FileText className="w-4 h-4 mr-2" />
            Submissions
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
