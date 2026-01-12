import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { MainLayout } from "@/components/layout/main-layout"
import type { Profile } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Wrench, Plus, Ticket, MessageSquare, Paperclip } from "lucide-react"
import { ShareModal } from "@/components/shared/share-modal"

export default async function MaintenancePage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  return (
    <MainLayout user={profile as Profile}>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Maintenance</h1>
            <p className="text-muted-foreground">Machines and tickets.</p>
          </div>
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Report Issue
          </Button>
        </div>

        <Tabs defaultValue="machines" className="space-y-6">
          <TabsList className="bg-muted">
            <TabsTrigger value="machines">Machines</TabsTrigger>
            <TabsTrigger value="tickets">Tickets</TabsTrigger>
          </TabsList>

          <TabsContent value="machines" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Machines</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-4">
                  <Input placeholder="Search machines..." className="max-w-sm" />
                  <Button variant="outline">Add Machine</Button>
                </div>
                <div className="text-sm text-muted-foreground">Machine list will appear here.</div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tickets" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Ticket className="h-4 w-4" /> Tickets</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-4">
                    <div className="rounded-lg border border-border p-4">
                      <div className="font-medium">Selected Ticket</div>
                      <div className="text-sm text-muted-foreground">Choose a ticket to see details, comments, and attachments.</div>
                    </div>
                    <div className="rounded-lg border border-border p-4 space-y-3">
                      <div className="font-medium flex items-center gap-2"><MessageSquare className="h-4 w-4" /> Comments</div>
                      <div className="text-sm text-muted-foreground">No comments yet.</div>
                    </div>
                    <div className="rounded-lg border border-border p-4 space-y-3">
                      <div className="font-medium flex items-center gap-2"><Paperclip className="h-4 w-4" /> Attachments</div>
                      <div className="text-sm text-muted-foreground">No attachments.</div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="rounded-lg border border-border p-4 space-y-2">
                      <div className="font-medium">Share</div>
                      {/* Placeholder ShareModal trigger */}
                      {/* This would open ShareModal for a selected ticket */}
                      <ShareModal open={false} onOpenChange={() => {}} access={{ owner_id: (profile as any)?.id, shared_users: [], shared_roles: [] }} onSave={async () => {}} />
                      <div className="text-xs text-muted-foreground">Use Share to grant access by user or role.</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  )
}


