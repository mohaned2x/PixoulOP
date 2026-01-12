"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Package, User, Calendar, MapPin, AlertTriangle } from "lucide-react"
import { format } from "date-fns"

interface Asset {
  id: string
  name: string
  asset_tag: string
  category: string
  status: "available" | "checked_out" | "maintenance" | "retired"
  location?: string
  purchase_date?: string
  warranty_expiry?: string
  assigned_to?: string
  notes?: string
  user?: {
    full_name: string
    email: string
  }
}

interface AssetCardProps {
  asset: Asset
  onCheckOut?: (id: string) => void
  onCheckIn?: (id: string) => void
  onEdit?: (asset: Asset) => void
}

export function AssetCard({ asset, onCheckOut, onCheckIn, onEdit }: AssetCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "checked_out":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20"
      case "maintenance":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      case "retired":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
    }
  }

  const isWarrantyExpiring = () => {
    if (!asset.warranty_expiry) return false
    const expiryDate = new Date(asset.warranty_expiry)
    const thirtyDaysFromNow = new Date()
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)
    return expiryDate <= thirtyDaysFromNow
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
              <Package className="h-4 w-4" />
              {asset.name}
            </CardTitle>
            <p className="text-xs text-muted-foreground">#{asset.asset_tag}</p>
          </div>
          <div className="flex items-center gap-2">
            {isWarrantyExpiring() && <AlertTriangle className="h-4 w-4 text-yellow-500" />}
            <Badge className={getStatusColor(asset.status)}>{asset.status.replace("_", " ")}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-sm">
          <span className="text-muted-foreground">Category: </span>
          <span className="text-foreground">{asset.category}</span>
        </div>

        {asset.location && (
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">{asset.location}</span>
          </div>
        )}

        {asset.user && (
          <div className="flex items-center gap-2 text-sm">
            <User className="h-4 w-4 text-muted-foreground" />
            <div>
              <span className="text-foreground">{asset.user.full_name}</span>
              <p className="text-xs text-muted-foreground">{asset.user.email}</p>
            </div>
          </div>
        )}

        {asset.warranty_expiry && (
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className={`${isWarrantyExpiring() ? "text-yellow-500" : "text-muted-foreground"}`}>
              Warranty: {format(new Date(asset.warranty_expiry), "MMM dd, yyyy")}
            </span>
          </div>
        )}

        {asset.notes && <p className="text-xs text-muted-foreground bg-muted/50 p-2 rounded">{asset.notes}</p>}

        <div className="flex gap-2 pt-2">
          <Button size="sm" variant="outline" onClick={() => onEdit?.(asset)} className="flex-1">
            Edit
          </Button>
          {asset.status === "available" ? (
            <Button size="sm" onClick={() => onCheckOut?.(asset.id)} className="flex-1">
              Check Out
            </Button>
          ) : asset.status === "checked_out" ? (
            <Button size="sm" variant="secondary" onClick={() => onCheckIn?.(asset.id)} className="flex-1">
              Check In
            </Button>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}
