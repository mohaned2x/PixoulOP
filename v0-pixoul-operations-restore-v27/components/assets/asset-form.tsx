"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface Asset {
  id?: string
  name: string
  asset_tag: string
  category: string
  status: "available" | "checked_out" | "maintenance" | "retired"
  location?: string
  purchase_date?: string
  warranty_expiry?: string
  assigned_to?: string
  notes?: string
}

interface AssetFormProps {
  asset?: Asset
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: Omit<Asset, "id">) => void
  isLoading?: boolean
}

const categories = [
  "Laptop",
  "Desktop",
  "Monitor",
  "Phone",
  "Tablet",
  "Printer",
  "Camera",
  "Vehicle",
  "Furniture",
  "Other",
]

const statuses = [
  { value: "available", label: "Available" },
  { value: "checked_out", label: "Checked Out" },
  { value: "maintenance", label: "Maintenance" },
  { value: "retired", label: "Retired" },
]

export function AssetForm({ asset, isOpen, onClose, onSubmit, isLoading }: AssetFormProps) {
  const [formData, setFormData] = useState<Omit<Asset, "id">>({
    name: "",
    asset_tag: "",
    category: "",
    status: "available",
    location: "",
    purchase_date: "",
    warranty_expiry: "",
    assigned_to: "",
    notes: "",
  })

  useEffect(() => {
    if (asset) {
      setFormData({
        name: asset.name,
        asset_tag: asset.asset_tag,
        category: asset.category,
        status: asset.status,
        location: asset.location || "",
        purchase_date: asset.purchase_date || "",
        warranty_expiry: asset.warranty_expiry || "",
        assigned_to: asset.assigned_to || "",
        notes: asset.notes || "",
      })
    } else {
      setFormData({
        name: "",
        asset_tag: "",
        category: "",
        status: "available",
        location: "",
        purchase_date: "",
        warranty_expiry: "",
        assigned_to: "",
        notes: "",
      })
    }
  }, [asset, isOpen])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  const handleChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-card border-border max-w-md">
        <DialogHeader>
          <DialogTitle className="text-foreground">{asset ? "Edit Asset" : "Add New Asset"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground">
                Asset Name *
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="MacBook Pro"
                required
                className="bg-background border-border text-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="asset_tag" className="text-foreground">
                Asset Tag *
              </Label>
              <Input
                id="asset_tag"
                value={formData.asset_tag}
                onChange={(e) => handleChange("asset_tag", e.target.value)}
                placeholder="LAPTOP001"
                required
                className="bg-background border-border text-foreground"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category" className="text-foreground">
                Category *
              </Label>
              <Select value={formData.category} onValueChange={(value) => handleChange("category", value)}>
                <SelectTrigger className="bg-background border-border text-foreground">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status" className="text-foreground">
                Status
              </Label>
              <Select
                value={formData.status}
                onValueChange={(value) => handleChange("status", value as Asset["status"])}
              >
                <SelectTrigger className="bg-background border-border text-foreground">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statuses.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location" className="text-foreground">
              Location
            </Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => handleChange("location", e.target.value)}
              placeholder="Office Floor 2, Desk 15"
              className="bg-background border-border text-foreground"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="purchase_date" className="text-foreground">
                Purchase Date
              </Label>
              <Input
                id="purchase_date"
                type="date"
                value={formData.purchase_date}
                onChange={(e) => handleChange("purchase_date", e.target.value)}
                className="bg-background border-border text-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="warranty_expiry" className="text-foreground">
                Warranty Expiry
              </Label>
              <Input
                id="warranty_expiry"
                type="date"
                value={formData.warranty_expiry}
                onChange={(e) => handleChange("warranty_expiry", e.target.value)}
                className="bg-background border-border text-foreground"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes" className="text-foreground">
              Notes
            </Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
              placeholder="Additional notes about this asset..."
              className="bg-background border-border text-foreground"
              rows={3}
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? "Saving..." : asset ? "Update Asset" : "Add Asset"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
