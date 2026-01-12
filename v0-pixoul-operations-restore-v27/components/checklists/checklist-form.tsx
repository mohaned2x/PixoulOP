"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Trash2, GripVertical } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import type { Checklist } from "@/lib/types"

interface ChecklistFormProps {
  checklist?: Checklist
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

interface ChecklistItemForm {
  id?: string
  title: string
  description: string
  is_required: boolean
  order_index: number
}

export function ChecklistForm({ checklist, isOpen, onClose, onSuccess }: ChecklistFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: checklist?.name || "",
    description: checklist?.description || "",
    category: checklist?.category || "",
    is_template: checklist?.is_template || true,
  })
  const [items, setItems] = useState<ChecklistItemForm[]>(
    checklist?.items?.map((item, index) => ({
      id: item.id,
      title: item.title,
      description: item.description || "",
      is_required: item.is_required,
      order_index: index,
    })) || [{ title: "", description: "", is_required: false, order_index: 0 }],
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return

    try {
      const checklistData = {
        name: formData.name,
        description: formData.description || null,
        category: formData.category || null,
        is_template: formData.is_template,
        created_by: user.id,
      }

      let checklistId: string

      if (checklist) {
        // Update existing checklist
        const { error } = await supabase.from("checklists").update(checklistData).eq("id", checklist.id)
        if (error) throw error
        checklistId = checklist.id

        // Delete existing items
        await supabase.from("checklist_items").delete().eq("checklist_id", checklist.id)
      } else {
        // Create new checklist
        const { data, error } = await supabase.from("checklists").insert([checklistData]).select().single()
        if (error) throw error
        checklistId = data.id
      }

      // Insert checklist items
      const itemsData = items
        .filter((item) => item.title.trim())
        .map((item, index) => ({
          checklist_id: checklistId,
          title: item.title,
          description: item.description || null,
          is_required: item.is_required,
          order_index: index,
        }))

      if (itemsData.length > 0) {
        const { error } = await supabase.from("checklist_items").insert(itemsData)
        if (error) throw error
      }

      onSuccess()
      onClose()
    } catch (error) {
      console.error("Error saving checklist:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const addItem = () => {
    setItems((prev) => [...prev, { title: "", description: "", is_required: false, order_index: prev.length }])
  }

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  const updateItem = (index: number, field: string, value: string | boolean) => {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{checklist ? "Edit Checklist" : "Create New Checklist"}</DialogTitle>
          <DialogDescription>
            {checklist ? "Update the checklist details and items below." : "Create a reusable checklist template."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label htmlFor="name">Checklist Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                required
              />
            </div>

            <div className="col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="category">Category</Label>
              <Select value={formData.category} onValueChange={(value) => handleInputChange("category", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Project Management">Project Management</SelectItem>
                  <SelectItem value="Development">Development</SelectItem>
                  <SelectItem value="DevOps">DevOps</SelectItem>
                  <SelectItem value="Sales">Sales</SelectItem>
                  <SelectItem value="Security">Security</SelectItem>
                  <SelectItem value="HR">HR</SelectItem>
                  <SelectItem value="Operations">Operations</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="is_template"
                checked={formData.is_template}
                onCheckedChange={(checked) => handleInputChange("is_template", checked as boolean)}
              />
              <Label htmlFor="is_template">Save as template</Label>
            </div>
          </div>

          {/* Checklist Items */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Checklist Items</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {items.map((item, index) => (
                <div key={index} className="border border-border rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <GripVertical className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-muted-foreground">Item {index + 1}</span>
                    <div className="flex-1" />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeItem(index)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <Label>Title *</Label>
                      <Input
                        value={item.title}
                        onChange={(e) => updateItem(index, "title", e.target.value)}
                        placeholder="Enter item title"
                        required
                      />
                    </div>

                    <div className="col-span-2">
                      <Label>Description</Label>
                      <Textarea
                        value={item.description}
                        onChange={(e) => updateItem(index, "description", e.target.value)}
                        placeholder="Optional description or instructions"
                        rows={2}
                      />
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        checked={item.is_required}
                        onCheckedChange={(checked) => updateItem(index, "is_required", checked as boolean)}
                      />
                      <Label>Required item</Label>
                    </div>
                  </div>
                </div>
              ))}

              <Button type="button" variant="outline" onClick={addItem} className="w-full bg-transparent">
                <Plus className="w-4 h-4 mr-2" />
                Add Item
              </Button>
            </CardContent>
          </Card>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : checklist ? "Update Checklist" : "Create Checklist"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
