import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { MainLayout } from "@/components/layout/main-layout"
import type { Profile } from "@/lib/types"
import { AssetCard } from "@/components/assets/asset-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, CheckCircle, AlertTriangle, Wrench, Plus } from "lucide-react"

export default async function AssetsPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  const { data: assets } = await supabase
    .from("assets")
    .select(`
      *,
      user:profiles(full_name, email)
    `)
    .order("created_at", { ascending: false })

  const totalAssets = assets?.length || 0
  const availableAssets = assets?.filter((asset) => asset.status === "available").length || 0
  const checkedOutAssets = assets?.filter((asset) => asset.status === "checked_out").length || 0
  const maintenanceAssets = assets?.filter((asset) => asset.status === "maintenance").length || 0

  const availableAssetsList = assets?.filter((asset) => asset.status === "available") || []
  const checkedOutAssetsList = assets?.filter((asset) => asset.status === "checked_out") || []
  const maintenanceAssetsList = assets?.filter((asset) => asset.status === "maintenance") || []
  const retiredAssetsList = assets?.filter((asset) => asset.status === "retired") || []

  return (
    <MainLayout user={profile as Profile}>
      <div className="p-6">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Assets</h1>
            <p className="text-muted-foreground">Manage equipment and inventory assets.</p>
          </div>
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add Asset
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Assets</CardTitle>
              <Package className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{totalAssets}</div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Available</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{availableAssets}</div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Checked Out</CardTitle>
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{checkedOutAssets}</div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Maintenance</CardTitle>
              <Wrench className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{maintenanceAssets}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="bg-muted">
            <TabsTrigger value="all">All Assets</TabsTrigger>
            <TabsTrigger value="available">Available ({availableAssets})</TabsTrigger>
            <TabsTrigger value="checked-out">Checked Out ({checkedOutAssets})</TabsTrigger>
            <TabsTrigger value="maintenance">Maintenance ({maintenanceAssets})</TabsTrigger>
            <TabsTrigger value="retired">Retired</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <Input placeholder="Search assets..." className="bg-background border-border text-foreground max-w-sm" />
              <Select>
                <SelectTrigger className="bg-background border-border text-foreground w-[180px]">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="laptop">Laptop</SelectItem>
                  <SelectItem value="desktop">Desktop</SelectItem>
                  <SelectItem value="monitor">Monitor</SelectItem>
                  <SelectItem value="phone">Phone</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {assets?.map((asset) => (
                <AssetCard
                  key={asset.id}
                  asset={asset}
                  onCheckOut={(id) => console.log("[v0] Check out asset:", id)}
                  onCheckIn={(id) => console.log("[v0] Check in asset:", id)}
                  onEdit={(asset) => console.log("[v0] Edit asset:", asset)}
                />
              ))}
            </div>

            {!assets?.length && (
              <div className="text-center py-12">
                <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No assets found</h3>
                <p className="text-muted-foreground">Start by adding your first asset to the system.</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="available" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableAssetsList.map((asset) => (
                <AssetCard
                  key={asset.id}
                  asset={asset}
                  onCheckOut={(id) => console.log("[v0] Check out asset:", id)}
                  onEdit={(asset) => console.log("[v0] Edit asset:", asset)}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="checked-out" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {checkedOutAssetsList.map((asset) => (
                <AssetCard
                  key={asset.id}
                  asset={asset}
                  onCheckIn={(id) => console.log("[v0] Check in asset:", id)}
                  onEdit={(asset) => console.log("[v0] Edit asset:", asset)}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="maintenance" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {maintenanceAssetsList.map((asset) => (
                <AssetCard key={asset.id} asset={asset} onEdit={(asset) => console.log("[v0] Edit asset:", asset)} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="retired" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {retiredAssetsList.map((asset) => (
                <AssetCard key={asset.id} asset={asset} onEdit={(asset) => console.log("[v0] Edit asset:", asset)} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  )
}
