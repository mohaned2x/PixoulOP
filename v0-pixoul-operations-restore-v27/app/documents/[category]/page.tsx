import { redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { MainLayout } from "@/components/layout/main-layout"
import type { Profile } from "@/lib/types"
import { DocumentUploader } from "@/components/documents/document-uploader"
import { BackLink } from "@/components/navigation/back-link"

const allowed = ["hr", "sales", "finance", "management", "contracts"] as const
type Dept = typeof allowed[number]

export default async function DepartmentDocumentsPage({ params }: { params: { category: string } }) {
  const category = (params.category || "").toLowerCase()
  if (!allowed.includes(category as Dept)) {
    redirect("/documents")
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user!.id).single()

  const label = category.toUpperCase()

  // Load documents for this department (by path prefix)
  const { data: docs } = await supabase
    .from("documents")
    .select("id, name, file_path, file_size, mime_type, created_at, uploaded_by")
    .ilike("file_path", `${category}/%`)
    .order("created_at", { ascending: false })

  return (
    <MainLayout user={profile as Profile}>
      <div className="p-6 space-y-6">
        <BackLink />
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">{label} Documents</h1>
            <p className="text-muted-foreground">Drag and drop files or click to browse. Add a title before uploading.</p>
          </div>
          <Link href="/documents" className="text-sm text-primary hover:underline">All Departments</Link>
        </div>

        <div className="space-y-6">
          <DocumentUploader currentUser={profile as Profile} initialCategory={category as Dept} lockCategory />
          <div className="text-sm text-muted-foreground">Uploaded {label} documents:</div>
          <div className="rounded-md border divide-y">
            {(docs || []).length === 0 && (
              <div className="p-4 text-sm text-muted-foreground">No documents yet.</div>
            )}
            {(docs || []).map((d) => (
              <div key={d.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-medium text-foreground">{d.name || d.file_path}</div>
                  <div className="text-xs text-muted-foreground">{d.file_path} • {new Date(d.created_at as string).toLocaleString()}</div>
                </div>
                <div className="text-xs text-muted-foreground">{d.mime_type} {d.file_size ? `• ${(d.file_size/1024).toFixed(1)} KB` : ""}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
