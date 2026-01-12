"use client"

import { useState, useEffect } from "react"
import { redirect } from "next/navigation"
import { MainLayout } from "@/components/layout/main-layout"
import { ChecklistCard } from "@/components/checklists/checklist-card"
import { ChecklistForm } from "@/components/checklists/checklist-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Search } from "lucide-react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import type { Checklist, Profile } from "@/lib/types"
import { DailyCleaning } from "@/components/checklists/daily-cleaning"
import { format } from "date-fns"
import { BackLink } from "@/components/navigation/back-link"

export default function ChecklistsPage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [checklists, setChecklists] = useState<Checklist[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingChecklist, setEditingChecklist] = useState<Checklist | undefined>()
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [activeTab, setActiveTab] = useState("templates")

  useEffect(() => {
    checkUser()
    loadData()
  }, [])

  const checkUser = async () => {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      redirect("/auth/login")
      return
    }

    setUser(user)

    const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

    setProfile(profile as Profile)
  }

  const loadData = async () => {
    const supabase = createClient()

    // Load checklists with items
    const { data: checklistsData } = await supabase
      .from("checklists")
      .select(`
        *,
        creator:profiles!checklists_created_by_fkey(*),
        items:checklist_items(*)
      `)
      .order("created_at", { ascending: false })

    setChecklists((checklistsData as any[]) || [])
    setIsLoading(false)
  }

  const handleCreateChecklist = () => {
    setEditingChecklist(undefined)
    setShowForm(true)
  }

  const handleEditChecklist = (checklist: Checklist) => {
    setEditingChecklist(checklist)
    setShowForm(true)
  }

  const handleDeleteChecklist = async (checklist: Checklist) => {
    if (!confirm("Are you sure you want to delete this checklist?")) return

    const supabase = createClient()
    const { error } = await supabase.from("checklists").delete().eq("id", checklist.id)

    if (!error) {
      loadData()
    }
  }

  const handleDuplicateChecklist = async (checklist: Checklist) => {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return

    try {
      // Create duplicate checklist
      const { data: newChecklist, error: checklistError } = await supabase
        .from("checklists")
        .insert([
          {
            name: `${checklist.name} (Copy)`,
            description: checklist.description,
            category: checklist.category,
            is_template: checklist.is_template,
            created_by: user.id,
          },
        ])
        .select()
        .single()

      if (checklistError) throw checklistError

      // Duplicate items
      if (checklist.items && checklist.items.length > 0) {
        const itemsData = checklist.items.map((item) => ({
          checklist_id: newChecklist.id,
          title: item.title,
          description: item.description,
          is_required: item.is_required,
          order_index: item.order_index,
        }))

        const { error: itemsError } = await supabase.from("checklist_items").insert(itemsData)

        if (itemsError) throw itemsError
      }

      loadData()
    } catch (error) {
      console.error("Error duplicating checklist:", error)
    }
  }

  const handleUseChecklist = (checklist: Checklist) => {
    // This would typically create a checklist instance
    // For now, we'll just show an alert
    alert(`Using checklist: ${checklist.name}. This would create a new checklist instance.`)
  }

  const handleFormSuccess = () => {
    loadData()
  }

  const filteredChecklists = checklists.filter((checklist) => {
    const matchesSearch =
      checklist.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      checklist.description?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = categoryFilter === "all" || checklist.category === categoryFilter
    const matchesTab =
      activeTab === "all" ||
      (activeTab === "templates" && checklist.is_template) ||
      (activeTab === "instances" && !checklist.is_template)

    return matchesSearch && matchesCategory && matchesTab
  })

  const categories = Array.from(new Set(checklists.map((c) => c.category).filter(Boolean)))

  if (isLoading) {
    return (
      <MainLayout user={profile}>
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-64 bg-muted rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout user={profile}>
      <div className="p-6 space-y-6">
        <BackLink />
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Checklists</h1>
            <p className="text-muted-foreground">Standard operating procedures and checklists.</p>
          </div>
          <Button onClick={handleCreateChecklist}>
            <Plus className="w-4 h-4 mr-2" />
            New Checklist
          </Button>
        </div>

        {/* Pixoul Parashift templates */}
        <div className="space-y-3">
          <div className="heading text-lg">Pixoul Parashift</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { title: 'Daily Opening Checklist – Parashift', slug: 'daily-opening-parashift' },
              { title: 'Daily Closing Checklist – Parashift', slug: 'daily-closing-parashift' },
              { title: 'Weekly Maintenance Checklist – Parashift', slug: 'weekly-maintenance-parashift' },
              { title: 'Monthly Maintenance Checklist – Parashift', slug: 'monthly-maintenance-parashift' },
              { title: 'Maintenance Issue Logbook – Parashift', slug: 'maintenance-issue-logbook-parashift' },
              { title: 'Daily Handover Logbook – Parashift', slug: 'daily-handover-logbook-parashift' },
            ].map(({ title, slug }) => (
              <Link key={slug} href={`/checklists/pixoul/${slug}`} className="group">
                <div className="rounded-xl border p-4 h-full bg-card hover:scale-[1.02] transition-transform pixoul-glow-hover">
                  <div className="text-white pixoul-gradient inline-block rounded-md px-2 py-1 text-xs mb-2">Parashift</div>
                  <div className="font-medium heading">{title}</div>
                  <div className="text-xs text-muted-foreground mt-1">Click to open</div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search checklists..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category!}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="templates">Templates</TabsTrigger>
            <TabsTrigger value="instances">Instances</TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            {filteredChecklists.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredChecklists.map((checklist) => (
                  <ChecklistCard
                    key={checklist.id}
                    checklist={checklist}
                    onEdit={handleEditChecklist}
                    onDelete={handleDeleteChecklist}
                    onDuplicate={handleDuplicateChecklist}
                    onUse={handleUseChecklist}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">
                  {searchTerm || categoryFilter !== "all" ? "No checklists match your filters." : "No checklists yet."}
                </p>
                <Button onClick={handleCreateChecklist}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Checklist
                </Button>
              </div>
            )}
          </TabsContent>

          <div className="mt-6 space-y-6">
            <DailyCleaning
              currentUser={profile as Profile}
              date={format(new Date(), "yyyy-MM-dd")}
              machines={[{ id: "m1", name: "CNC-01" }, { id: "m2", name: "Lathe-02" }]}
              access={{ owner_id: (profile as any)?.id, shared_users: [], shared_roles: [{ role: "maintenance", can_edit: true }] }}
            />
          </div>
        </Tabs>

        {/* Checklist Form */}
        <ChecklistForm
          checklist={editingChecklist}
          isOpen={showForm}
          onClose={() => setShowForm(false)}
          onSuccess={handleFormSuccess}
        />
      </div>
    </MainLayout>
  )
}
