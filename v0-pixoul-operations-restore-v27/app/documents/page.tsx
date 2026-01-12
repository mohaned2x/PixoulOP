import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { MainLayout } from "@/components/layout/main-layout"
import type { Profile } from "@/lib/types"
import { BackLink } from "@/components/navigation/back-link"
import Link from "next/link"

export default async function DocumentsPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  const departments = [
    { key: "hr", label: "HR", color: "from-pink-500/10 to-pink-500/0" },
    { key: "sales", label: "Sales", color: "from-orange-500/10 to-orange-500/0" },
    { key: "finance", label: "Finance", color: "from-emerald-500/10 to-emerald-500/0" },
    { key: "management", label: "Management", color: "from-indigo-500/10 to-indigo-500/0" },
    { key: "contracts", label: "Contracts", color: "from-sky-500/10 to-sky-500/0" },
  ] as const

  return (
    <MainLayout user={profile as Profile}>
      <div className="p-6">
        <BackLink />
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Documents & Forms</h1>
          <p className="text-muted-foreground">Choose a department to manage files.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.map((d) => (
            <Link key={d.key} href={`/documents/${d.key}`} className="group">
              <div className={`relative overflow-hidden rounded-xl border bg-gradient-to-b ${d.color} p-6 transition transform group-hover:scale-[1.01] group-hover:shadow-lg group-hover:border-primary/30`}> 
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-semibold text-foreground">{d.label}</div>
                    <div className="text-sm text-muted-foreground mt-1">Click to view and upload</div>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-primary/10 group-hover:bg-primary/20 transition" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </MainLayout>
  )
}
