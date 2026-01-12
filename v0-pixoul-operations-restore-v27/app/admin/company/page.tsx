import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { MainLayout } from "@/components/layout/main-layout"
import type { Profile } from "@/lib/types"

export default async function CompanyPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  // Check if user is admin
  if (profile?.role !== "admin") {
    redirect("/dashboard")
  }

  return (
    <MainLayout user={profile as Profile}>
      <div className="p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Company Settings</h1>
          <p className="text-muted-foreground">Manage company-wide settings and configuration.</p>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-muted-foreground">Company administration will be implemented in upcoming tasks.</p>
        </div>
      </div>
    </MainLayout>
  )
}
