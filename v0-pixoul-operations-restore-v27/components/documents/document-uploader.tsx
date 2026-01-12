"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ShareModal } from "@/components/shared/share-modal"
import { createClient } from "@/lib/supabase/client"
import { setItemAccess } from "@/lib/access"
import type { AccessControl, Document, Profile } from "@/lib/types"

interface DocumentUploaderProps {
  currentUser?: Profile | null
  onUpload?: (doc: Partial<Document> & { file: File; access: AccessControl }) => Promise<void> | void
  initialCategory?: "hr" | "sales" | "finance" | "management" | "contracts"
  lockCategory?: boolean
}

export function DocumentUploader({ currentUser, onUpload, initialCategory = "hr", lockCategory = false }: DocumentUploaderProps) {
  const [file, setFile] = React.useState<File | null>(null)
  const [name, setName] = React.useState("")
  const [notes, setNotes] = React.useState("")
  const [category, setCategory] = React.useState<string>(initialCategory)
  const [shareOpen, setShareOpen] = React.useState(false)
  const [access, setAccess] = React.useState<AccessControl>({ owner_id: currentUser?.id || "", shared_users: [], shared_roles: [] })
  const [uploading, setUploading] = React.useState(false)
  const [dragOver, setDragOver] = React.useState(false)

  React.useEffect(() => {
    setCategory(initialCategory)
  }, [initialCategory])

  function onDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    e.stopPropagation()
    setDragOver(false)
    const f = e.dataTransfer.files?.[0]
    if (f) setFile(f)
  }

  function onDragOverHandler(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    e.stopPropagation()
    setDragOver(true)
  }

  function onDragLeaveHandler(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    e.stopPropagation()
    setDragOver(false)
  }

  async function handleUpload() {
    if (!file) return
    setUploading(true)
    try {
      if (onUpload) {
        await onUpload({
          name,
          file,
          description: notes,
          access,
          project_id: null,
          task_id: null,
        } as any)
      } else {
        // Insert DB row first to get an ID
        const supabase = createClient()
        const { data: inserted, error: insertErr } = await supabase
          .from("documents")
          .insert([
            {
              name,
              file_path: "",
              file_size: file.size,
              mime_type: file.type,
              uploaded_by: currentUser?.id,
              is_public: false,
            },
          ])
          .select("id")
          .single()
        if (insertErr || !inserted?.id) throw insertErr

        const docId = inserted.id as string
        const storagePath = `${category}/${docId}/${file.name}`

        // Upload to Supabase Storage bucket "documents"
        const { error: uploadErr } = await supabase.storage.from("documents").upload(storagePath, file, {
          contentType: file.type,
          upsert: false,
        })
        if (uploadErr) throw uploadErr

        // Update document row with the final storage path
        const { error: updateErr } = await supabase
          .from("documents")
          .update({ file_path: storagePath })
          .eq("id", docId)
        if (updateErr) throw updateErr

        // Save per-item ACL
        await setItemAccess(supabase, "document", docId, access)
      }
      setFile(null)
      setName("")
      setNotes("")
    } finally {
      setUploading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Document</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="Document name" />
          </div>
          {!lockCategory ? (
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hr">HR</SelectItem>
                  <SelectItem value="sales">Sales</SelectItem>
                  <SelectItem value="finance">Finance</SelectItem>
                  <SelectItem value="management">Management</SelectItem>
                  <SelectItem value="contracts">Contracts</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ) : (
            <div className="space-y-2">
              <Label>Department</Label>
              <div className="h-10 flex items-center rounded-md border px-3 text-sm bg-muted/40">
                {category.toUpperCase()}
              </div>
            </div>
          )}
          <div className="space-y-2 md:col-span-2">
            <Label>File</Label>
            <div
              onDrop={onDrop}
              onDragOver={onDragOverHandler}
              onDragLeave={onDragLeaveHandler}
              className={`flex flex-col items-center justify-center rounded-md border border-dashed p-6 cursor-pointer transition ${dragOver ? "bg-muted" : "hover:bg-muted/50"}`}
              onClick={() => document.getElementById("doc-file-input")?.click()}
            >
              {!file ? (
                <>
                  <div className="text-sm text-muted-foreground">Drag & drop file here</div>
                  <div className="text-xs text-muted-foreground">or click to browse</div>
                </>
              ) : (
                <div className="text-sm text-foreground">Selected: {file.name}</div>
              )}
              <input id="doc-file-input" type="file" className="hidden" onChange={e => setFile(e.target.files?.[0] ?? null)} />
            </div>
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label>Notes</Label>
            <Input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional notes" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" onClick={() => setShareOpen(true)}>Share</Button>
          <Button type="button" onClick={handleUpload} disabled={!file || uploading}>{uploading ? 'Uploading…' : 'Upload'}</Button>
        </div>
        <ShareModal open={shareOpen} onOpenChange={setShareOpen} access={access} onSave={(updated) => setAccess(updated)} />
      </CardContent>
    </Card>
  )
}


