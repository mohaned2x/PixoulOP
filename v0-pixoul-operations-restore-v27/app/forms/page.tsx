"use client"

import { useState, useEffect } from "react"
import { redirect } from "next/navigation"
import { MainLayout } from "@/components/layout/main-layout"
import { FormCard } from "@/components/forms/form-card"
import { FormBuilder } from "@/components/forms/form-builder"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import type { Form, Profile } from "@/lib/types"
import { BackLink } from "@/components/navigation/back-link"

export default function FormsPage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [forms, setForms] = useState<(Form & { submissionCount: number })[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showBuilder, setShowBuilder] = useState(false)
  const [editingForm, setEditingForm] = useState<Form | undefined>()
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")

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

    // Load forms
    const { data: formsData } = await supabase.from("forms").select("*").order("created_at", { ascending: false })

    if (formsData) {
      // Get submission counts for each form
      const formsWithCounts = await Promise.all(
        formsData.map(async (form) => {
          const { count } = await supabase
            .from("form_submissions")
            .select("*", { count: "exact", head: true })
            .eq("form_id", form.id)

          return {
            ...form,
            submissionCount: count || 0,
          }
        }),
      )

      setForms(formsWithCounts as any)
    }

    setIsLoading(false)
  }

  const handleCreateForm = () => {
    setEditingForm(undefined)
    setShowBuilder(true)
  }

  const handleEditForm = (form: Form) => {
    setEditingForm(form)
    setShowBuilder(true)
  }

  const handleDeleteForm = async (form: Form) => {
    if (!confirm("Are you sure you want to delete this form?")) return

    const supabase = createClient()
    const { error } = await supabase.from("forms").delete().eq("id", form.id)

    if (!error) {
      loadData()
    }
  }

  const handleViewForm = (form: Form) => {
    // This would show a preview of the form
    alert(`Previewing form: ${form.name}`)
  }

  const handleViewSubmissions = (form: Form) => {
    // This would show form submissions
    alert(`Viewing submissions for: ${form.name}`)
  }

  const handleBuilderSuccess = () => {
    loadData()
  }

  const filteredForms = forms.filter((form) => {
    const matchesSearch =
      form.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      form.description?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = categoryFilter === "all" || form.category === categoryFilter
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && form.is_active) ||
      (statusFilter === "inactive" && !form.is_active)

    return matchesSearch && matchesCategory && matchesStatus
  })

  const categories = Array.from(new Set(forms.map((f) => f.category).filter(Boolean)))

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
            <h1 className="text-3xl font-bold text-foreground mb-2">Forms</h1>
            <p className="text-muted-foreground">Custom forms and data collection.</p>
          </div>
          <Button onClick={handleCreateForm}>
            <Plus className="w-4 h-4 mr-2" />
            New Form
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search forms..."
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
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Forms</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Forms Grid */}
        {filteredForms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredForms.map((form) => (
              <FormCard
                key={form.id}
                form={form}
                onEdit={handleEditForm}
                onDelete={handleDeleteForm}
                onView={handleViewForm}
                onViewSubmissions={handleViewSubmissions}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              {searchTerm || categoryFilter !== "all" || statusFilter !== "all"
                ? "No forms match your filters."
                : "No forms yet."}
            </p>
            <Button onClick={handleCreateForm}>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Form
            </Button>
          </div>
        )}

        {/* Form Builder */}
        <FormBuilder
          form={editingForm}
          isOpen={showBuilder}
          onClose={() => setShowBuilder(false)}
          onSuccess={handleBuilderSuccess}
        />
      </div>
    </MainLayout>
  )
}
