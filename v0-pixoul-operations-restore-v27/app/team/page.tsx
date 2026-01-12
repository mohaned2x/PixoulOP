import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { MainLayout } from "@/components/layout/main-layout"
import type { Profile } from "@/lib/types"
import { BackLink } from "@/components/navigation/back-link"

export default async function TeamPage() {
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
      <div className="p-6">
        <BackLink />
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Team</h1>
          <p className="text-muted-foreground">Manage team members and their roles.</p>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-muted-foreground">Team management will be implemented in upcoming tasks.</p>
        </div>
      </div>
    </MainLayout>
  )
}
