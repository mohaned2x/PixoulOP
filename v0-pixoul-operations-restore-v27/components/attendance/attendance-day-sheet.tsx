"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ShareModal } from "@/components/shared/share-modal"
import type { AttendanceDay, Profile } from "@/lib/types"

interface AttendanceDaySheetProps {
  currentUser?: Profile | null
  today: string
  initial?: { rows: Array<{ user: string; start?: string; end?: string; breakMin?: number }> }
  access: AttendanceDay["access"]
  onSave?: (rows: AttendanceDaySheetProps["initial"]) => Promise<void> | void
  onClear?: () => Promise<void> | void
  onShareSave?: (access: AttendanceDay["access"]) => Promise<void> | void
}

export function AttendanceDaySheet({ currentUser, today, initial = { rows: [] }, access, onSave, onClear, onShareSave }: AttendanceDaySheetProps) {
  const [rows, setRows] = React.useState(initial.rows)
  const [shareOpen, setShareOpen] = React.useState(false)
  const [saving, setSaving] = React.useState(false)

  function updateRow(index: number, key: "start" | "end" | "breakMin", value: string) {
    setRows(prev => prev.map((r, i) => (i === index ? { ...r, [key]: key === "breakMin" ? Number(value) : value } : r)))
  }

  async function handleSave() {
    setSaving(true)
    try {
      await onSave?.({ rows })
    } finally {
      setSaving(false)
    }
  }

  async function handleClear() {
    if (!confirm("Clear today's sheet? This cannot be undone.")) return
    await onClear?.()
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">Attendance · {today}</CardTitle>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setShareOpen(true)}>Share</Button>
          <Button variant="outline" onClick={handleClear}>Clear</Button>
          <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-2">
          <div className="grid grid-cols-4 text-xs text-muted-foreground">
            <div>Employee</div>
            <div>Start Time</div>
            <div>End Time</div>
            <div>Break (min)</div>
          </div>
          {rows.map((r, i) => (
            <div key={i} className="grid grid-cols-4 items-center gap-2">
              <div className="text-sm">{r.user}</div>
              <input type="time" className="px-2 py-1 rounded-md bg-background border border-border" value={r.start ?? ''} onChange={e => updateRow(i, 'start', e.target.value)} />
              <input type="time" className="px-2 py-1 rounded-md bg-background border border-border" value={r.end ?? ''} onChange={e => updateRow(i, 'end', e.target.value)} />
              <input type="number" className="px-2 py-1 rounded-md bg-background border border-border" value={r.breakMin ?? 0} onChange={e => updateRow(i, 'breakMin', e.target.value)} />
            </div>
          ))}
          {rows.length === 0 && (
            <div className="text-sm text-muted-foreground">No rows. Add employees by clocking in or seeding data.</div>
          )}
        </div>
      </CardContent>
      <ShareModal open={shareOpen} onOpenChange={setShareOpen} access={access} onSave={onShareSave ?? (async () => {})} />
    </Card>
  )
}


