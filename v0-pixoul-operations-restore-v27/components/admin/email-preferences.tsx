"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import type { NotificationPreferences, Profile } from "@/lib/types"

interface EmailPreferencesProps {
  currentUser?: Profile | null
  initial?: Partial<NotificationPreferences>
  onSave?: (prefs: NotificationPreferences) => Promise<void> | void
}

export function EmailPreferences({ currentUser, initial, onSave }: EmailPreferencesProps) {
  const [prefs, setPrefs] = React.useState<NotificationPreferences>({
    user_id: currentUser?.id || "",
    email_task_assigned: initial?.email_task_assigned ?? true,
    email_ticket_assigned: initial?.email_ticket_assigned ?? true,
    email_item_comment: initial?.email_item_comment ?? true,
    email_checklist_created: initial?.email_checklist_created ?? true,
    email_attendance_cleared: initial?.email_attendance_cleared ?? true,
  })
  const [saving, setSaving] = React.useState(false)

  const toggle = (key: keyof NotificationPreferences) => (value: boolean | "indeterminate") => {
    if (typeof value === "boolean") setPrefs(prev => ({ ...prev, [key]: value }))
  }

  async function handleSave() {
    setSaving(true)
    try {
      await onSave?.(prefs)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Email Notifications</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3">
          <label className="flex items-center justify-between gap-4">
            <div>
              <div className="font-medium text-sm">Task assigned to me</div>
              <div className="text-xs text-muted-foreground">Receive an email when you are assigned a task.</div>
            </div>
            <Checkbox checked={prefs.email_task_assigned} onCheckedChange={toggle('email_task_assigned')} />
          </label>
          <label className="flex items-center justify-between gap-4">
            <div>
              <div className="font-medium text-sm">Maintenance ticket assigned to me</div>
              <div className="text-xs text-muted-foreground">Get notified when a ticket is assigned.</div>
            </div>
            <Checkbox checked={prefs.email_ticket_assigned} onCheckedChange={toggle('email_ticket_assigned')} />
          </label>
          <label className="flex items-center justify-between gap-4">
            <div>
              <div className="font-medium text-sm">New comment on items</div>
              <div className="text-xs text-muted-foreground">Comments on tasks, tickets, and documents you can access.</div>
            </div>
            <Checkbox checked={prefs.email_item_comment} onCheckedChange={toggle('email_item_comment')} />
          </label>
          <label className="flex items-center justify-between gap-4">
            <div>
              <div className="font-medium text-sm">Daily cleaning checklist created</div>
              <div className="text-xs text-muted-foreground">Maintenance team can opt in.</div>
            </div>
            <Checkbox checked={prefs.email_checklist_created} onCheckedChange={toggle('email_checklist_created')} />
          </label>
          <label className="flex items-center justify-between gap-4">
            <div>
              <div className="font-medium text-sm">Attendance sheet cleared</div>
              <div className="text-xs text-muted-foreground">Notify Admin/Manager when today's sheet is cleared.</div>
            </div>
            <Checkbox checked={prefs.email_attendance_cleared} onCheckedChange={toggle('email_attendance_cleared')} />
          </label>
        </div>

        <button className="inline-flex items-center rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save Preferences'}
        </button>
      </CardContent>
    </Card>
  )
}


