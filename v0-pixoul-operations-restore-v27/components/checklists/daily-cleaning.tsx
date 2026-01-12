"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ShareModal } from "@/components/shared/share-modal"
import type { AccessControl, Profile } from "@/lib/types"

interface DailyCleaningProps {
  currentUser?: Profile | null
  date: string
  machines: Array<{ id: string; name: string }>
  access: AccessControl
  onSave?: (rows: Array<{ machineId: string; cleaned: boolean; by?: string; time?: string }>) => Promise<void> | void
  onShareSave?: (access: AccessControl) => Promise<void> | void
}

export function DailyCleaning({ currentUser, date, machines, access, onSave, onShareSave }: DailyCleaningProps) {
  const [rows, setRows] = React.useState(machines.map(m => ({ machineId: m.id, cleaned: false, by: "", time: "" })))
  const [shareOpen, setShareOpen] = React.useState(false)
  const [saving, setSaving] = React.useState(false)

  function toggleCleaned(index: number) {
    setRows(prev => prev.map((r, i) => (i === index ? { ...r, cleaned: !r.cleaned, by: currentUser?.id ?? r.by, time: new Date().toISOString() } : r)))
  }

  async function handleSave() {
    setSaving(true)
    try {
      await onSave?.(rows)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle>Machine Cleaning · {date}</CardTitle>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setShareOpen(true)}>Share</Button>
          <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-4 text-xs text-muted-foreground">
          <div>Machine</div>
          <div>Cleaned</div>
          <div>By</div>
          <div>Time</div>
        </div>
        {rows.map((r, i) => (
          <div key={r.machineId} className="grid grid-cols-4 items-center gap-2">
            <div className="text-sm">{machines.find(m => m.id === r.machineId)?.name}</div>
            <input type="checkbox" checked={r.cleaned} onChange={() => toggleCleaned(i)} />
            <div className="text-xs text-muted-foreground break-all">{r.by || '—'}</div>
            <div className="text-xs text-muted-foreground">{r.time ? new Date(r.time).toLocaleString() : '—'}</div>
          </div>
        ))}
      </CardContent>
      <ShareModal open={shareOpen} onOpenChange={setShareOpen} access={access} onSave={onShareSave ?? (async () => {})} />
    </Card>
  )
}


