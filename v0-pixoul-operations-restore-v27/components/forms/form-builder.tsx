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
import type { Form, FormField } from "@/lib/types"

interface FormBuilderProps {
  form?: Form
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function FormBuilder({ form, isOpen, onClose, onSuccess }: FormBuilderProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: form?.name || "",
    description: form?.description || "",
    category: form?.category || "",
    is_active: form?.is_active ?? true,
  })
  const [fields, setFields] = useState<FormField[]>(
    form?.fields || [{ name: "field_1", type: "text", label: "Sample Field", required: false }],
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
      const formDataToSave = {
        name: formData.name,
        description: formData.description || null,
        category: formData.category || null,
        fields: fields.filter((field) => field.name && field.label),
        is_active: formData.is_active,
        created_by: user.id,
      }

      if (form) {
        // Update existing form
        const { error } = await supabase.from("forms").update(formDataToSave).eq("id", form.id)
        if (error) throw error
      } else {
        // Create new form
        const { error } = await supabase.from("forms").insert([formDataToSave])
        if (error) throw error
      }

      onSuccess()
      onClose()
    } catch (error) {
      console.error("Error saving form:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const addField = () => {
    const fieldNumber = fields.length + 1
    setFields((prev) => [
      ...prev,
      {
        name: `field_${fieldNumber}`,
        type: "text",
        label: `Field ${fieldNumber}`,
        required: false,
      },
    ])
  }

  const removeField = (index: number) => {
    setFields((prev) => prev.filter((_, i) => i !== index))
  }

  const updateField = (index: number, field: string, value: string | boolean | string[]) => {
    setFields((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
  }

  const fieldTypes = [
    { value: "text", label: "Text" },
    { value: "textarea", label: "Textarea" },
    { value: "number", label: "Number" },
    { value: "date", label: "Date" },
    { value: "time", label: "Time" },
    { value: "select", label: "Select" },
    { value: "checkbox", label: "Checkbox" },
  ]

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{form ? "Edit Form" : "Create New Form"}</DialogTitle>
          <DialogDescription>
            {form ? "Update the form details and fields below." : "Build a custom form for data collection."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label htmlFor="name">Form Name *</Label>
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
                  <SelectItem value="Safety">Safety</SelectItem>
                  <SelectItem value="Operations">Operations</SelectItem>
                  <SelectItem value="HR">HR</SelectItem>
                  <SelectItem value="Finance">Finance</SelectItem>
                  <SelectItem value="IT">IT</SelectItem>
                  <SelectItem value="Quality">Quality</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => handleInputChange("is_active", checked as boolean)}
              />
              <Label htmlFor="is_active">Form is active</Label>
            </div>
          </div>

          {/* Form Fields */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Form Fields</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {fields.map((field, index) => (
                <div key={index} className="border border-border rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <GripVertical className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-muted-foreground">Field {index + 1}</span>
                    <div className="flex-1" />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeField(index)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label>Field Name *</Label>
                      <Input
                        value={field.name}
                        onChange={(e) => updateField(index, "name", e.target.value.replace(/\s+/g, "_").toLowerCase())}
                        placeholder="field_name"
                        required
                      />
                    </div>

                    <div>
                      <Label>Field Type *</Label>
                      <Select value={field.type} onValueChange={(value) => updateField(index, "type", value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {fieldTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Label *</Label>
                      <Input
                        value={field.label}
                        onChange={(e) => updateField(index, "label", e.target.value)}
                        placeholder="Field Label"
                        required
                      />
                    </div>

                    {field.type === "select" && (
                      <div className="col-span-3">
                        <Label>Options (one per line)</Label>
                        <Textarea
                          value={field.options?.join("\n") || ""}
                          onChange={(e) => updateField(index, "options", e.target.value.split("\n").filter(Boolean))}
                          placeholder="Option 1&#10;Option 2&#10;Option 3"
                          rows={3}
                        />
                      </div>
                    )}

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        checked={field.required}
                        onCheckedChange={(checked) => updateField(index, "required", checked as boolean)}
                      />
                      <Label>Required field</Label>
                    </div>
                  </div>
                </div>
              ))}

              <Button type="button" variant="outline" onClick={addField} className="w-full bg-transparent">
                <Plus className="w-4 h-4 mr-2" />
                Add Field
              </Button>
            </CardContent>
          </Card>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : form ? "Update Form" : "Create Form"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
