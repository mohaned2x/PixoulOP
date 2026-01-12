"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { createClient } from "@/lib/supabase/client"
import type { Task, Project, Profile } from "@/lib/types"

interface TaskFormProps {
  task?: Task
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  projects: Project[]
  users: Profile[]
}

export function TaskForm({ task, isOpen, onClose, onSuccess, projects, users }: TaskFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: task?.title || "",
    description: task?.description || "",
    status: task?.status || "todo",
    priority: task?.priority || "medium",
    project_id: task?.project_id || "",
    assigned_to: task?.assigned_to || "",
    due_date: task?.due_date ? task.due_date.split("T")[0] : "",
  })
  const [file, setFile] = useState<File | null>(null)
  const [dragOver, setDragOver] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return

    try {
      const taskData = {
        title: formData.title,
        description: formData.description || null,
        status: formData.status as any,
        priority: formData.priority as any,
        project_id: formData.project_id || null,
        assigned_to: formData.assigned_to || null,
        due_date: formData.due_date ? new Date(formData.due_date).toISOString() : null,
        created_by: user.id,
      }

      let taskId = task?.id

      if (task) {
        // Update existing task
        const { error } = await supabase.from("tasks").update(taskData).eq("id", task.id)
        if (error) throw error
        await supabase.from('activity_logs').insert([{ action: 'task_updated', entity_type: 'task', entity_id: task.id, user_id: user.id }])
        taskId = task.id
      } else {
        // Create new task
        const { data, error } = await supabase.from("tasks").insert([taskData]).select('id').single()
        if (error) throw error
        taskId = data.id
        await supabase.from('activity_logs').insert([{ action: 'task_created', entity_type: 'task', entity_id: taskId, user_id: user.id }])
      }

      // Optional: handle attachment upload if a file is selected
      if (file && taskId) {
        const storagePath = `tasks/${taskId}/${file.name}`

        // Insert a document record first to get an ID and track metadata
        const { data: inserted, error: insertErr } = await supabase
          .from('documents')
          .insert([
            {
              name: file.name,
              file_path: '',
              file_size: file.size,
              mime_type: file.type,
              uploaded_by: user.id,
              is_public: false,
              project_id: formData.project_id || null,
              task_id: taskId,
            },
          ])
          .select('id')
          .single()
        if (insertErr || !inserted?.id) throw insertErr

        // Upload to Supabase Storage bucket "documents"
        const { error: uploadErr } = await supabase.storage.from('documents').upload(storagePath, file, {
          contentType: file.type,
          upsert: false,
        })
        if (uploadErr) throw uploadErr

        // Update document row with final storage path
        const { error: updateErr } = await supabase
          .from('documents')
          .update({ file_path: storagePath })
          .eq('id', inserted.id)
        if (updateErr) throw updateErr
      }

      onSuccess()
      onClose()
    } catch (error) {
      console.error("Error saving task:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  function onDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    e.stopPropagation()
    setDragOver(false)
    const f = e.dataTransfer.files?.[0]
    if (f) setFile(f)
  }

  function onDragOverHandler(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    e.stopPropagation()
    setDragOver(true)
  }

  function onDragLeaveHandler(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    e.stopPropagation()
    setDragOver(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[720px]">
        <DialogHeader>
          <DialogTitle>{task ? "Edit Task" : "Create New Task"}</DialogTitle>
          <DialogDescription>
            {task ? "Update the task details below." : "Fill in the details to create a new task."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Primary Details */}
          <div className="space-y-4 rounded-lg border p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="title">Task Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  required
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  rows={4}
                />
              </div>

              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value) => handleInputChange("status", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todo">Todo</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="review">Review</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="priority">Priority</Label>
                <Select value={formData.priority} onValueChange={(value) => handleInputChange("priority", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="project_id">Project</Label>
                <Select value={formData.project_id} onValueChange={(value) => handleInputChange("project_id", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="assigned_to">Assigned To</Label>
                <Select value={formData.assigned_to} onValueChange={(value) => handleInputChange("assigned_to", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select assignee" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.first_name} {user.last_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="due_date">Due Date</Label>
                <Input
                  id="due_date"
                  type="date"
                  value={formData.due_date}
                  onChange={(e) => handleInputChange("due_date", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Attachments */}
          <div className="space-y-3 rounded-lg border p-4">
            <Label>Attachments</Label>
            <div
              onDrop={onDrop}
              onDragOver={onDragOverHandler}
              onDragLeave={onDragLeaveHandler}
              className={`flex flex-col items-center justify-center rounded-md border border-dashed p-6 cursor-pointer transition text-center ${dragOver ? "bg-muted" : "hover:bg-muted/50"}`}
              onClick={() => document.getElementById("task-file-input")?.click()}
            >
              {!file ? (
                <>
                  <div className="text-sm text-muted-foreground">Drag & drop file here</div>
                  <div className="text-xs text-muted-foreground">or click to browse</div>
                </>
              ) : (
                <div className="text-sm text-foreground">Selected: {file.name}</div>
              )}
              <input id="task-file-input" type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : task ? "Update Task" : "Create Task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
