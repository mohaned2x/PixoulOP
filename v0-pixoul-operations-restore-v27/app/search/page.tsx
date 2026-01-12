"use client"

import * as React from "react"
import { MainLayout } from "@/components/layout/main-layout"
import { useRouter } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { createClient } from "@/lib/supabase/client"
import type { Profile } from "@/lib/types"
import { canViewItem } from "@/lib/utils"

export default function SearchPage() {
  const router = useRouter()
  const [profile, setProfile] = React.useState<Profile | null>(null)
  const [q, setQ] = React.useState("")
  const [results, setResults] = React.useState<{ tasks: any[]; documents: any[]; tickets: any[] }>({ tasks: [], documents: [], tickets: [] })

  React.useEffect(() => {
    ;(async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth/login'); return }
      const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      setProfile(prof as any)
    })()
  }, [router])

  async function runSearch(value: string) {
    setQ(value)
    const supabase = createClient()
    const term = value.trim()
    if (!term) { setResults({ tasks: [], documents: [], tickets: [] }); return }

    const [{ data: tasks }, { data: docs }] = await Promise.all([
      supabase.from('tasks').select('*, project:projects(*), assignee:profiles!tasks_assigned_to_fkey(*), creator:profiles!tasks_created_by_fkey(*)').ilike('title', `%${term}%`).limit(20),
      supabase.from('documents').select('*').ilike('name', `%${term}%`).limit(20),
    ])

    const visibleTasks = (tasks || []).filter(t => canViewItem(profile, { type: 'task', item: { assigned_to: t.assigned_to, access: (t as any).access || null } }))
    const visibleDocs = (docs || []).filter(d => canViewItem(profile, { type: 'document', item: { access: (d as any).access || null } }))
    setResults({ tasks: visibleTasks, documents: visibleDocs, tickets: [] })
  }

  return (
    <MainLayout user={profile as any}>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Search</h1>
          <p className="text-muted-foreground">Results shown are filtered by your access.</p>
        </div>
        <Input placeholder="Search tasks, documents..." value={q} onChange={e => runSearch(e.target.value)} />
        <Tabs defaultValue="tasks" className="space-y-4">
          <TabsList>
            <TabsTrigger value="tasks">Tasks ({results.tasks.length})</TabsTrigger>
            <TabsTrigger value="documents">Documents ({results.documents.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="tasks" className="space-y-2">
            {results.tasks.map(t => (
              <div key={t.id} className="rounded-md border p-3">
                <div className="font-medium">{t.title}</div>
                <div className="text-sm text-muted-foreground line-clamp-2">{t.description}</div>
              </div>
            ))}
            {!results.tasks.length && <div className="text-sm text-muted-foreground">No matching tasks.</div>}
          </TabsContent>
          <TabsContent value="documents" className="space-y-2">
            {results.documents.map(d => (
              <div key={d.id} className="rounded-md border p-3">
                <div className="font-medium">{d.name}</div>
                <div className="text-sm text-muted-foreground">{d.file_path}</div>
              </div>
            ))}
            {!results.documents.length && <div className="text-sm text-muted-foreground">No matching documents.</div>}
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  )
}


