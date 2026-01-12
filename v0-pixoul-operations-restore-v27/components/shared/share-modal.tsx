"use client"

import * as React from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import type { AccessControl, AccessEntryRole, AccessEntryUser, Profile, UserRole } from "@/lib/types"
import { rolesToLabels } from "@/lib/utils"

export interface ShareModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentUser?: Profile | null
  access: AccessControl
  onSave: (updated: AccessControl) => Promise<void> | void
  availableUsers?: Array<Pick<Profile, "id" | "first_name" | "last_name" | "email">>
  availableRoles?: UserRole[]
  title?: string
}

export function ShareModal({ open, onOpenChange, currentUser, access, onSave, availableUsers = [], availableRoles = ["admin", "manager", "maintenance", "staff"], title = "Share access" }: ShareModalProps) {
  const [sharedUsers, setSharedUsers] = React.useState<AccessEntryUser[]>(access.shared_users || [])
  const [sharedRoles, setSharedRoles] = React.useState<AccessEntryRole[]>(access.shared_roles || [])
  const [query, setQuery] = React.useState("")
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    setSharedUsers(access.shared_users || [])
    setSharedRoles(access.shared_roles || [])
  }, [access])

  const filteredUsers = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return availableUsers
    return availableUsers.filter(u => `${u.first_name ?? ""} ${u.last_name ?? ""} ${u.email}`.toLowerCase().includes(q))
  }, [availableUsers, query])

  function toggleUser(userId: string) {
    setSharedUsers(prev => {
      const existing = prev.find(u => u.user_id === userId)
      if (existing) return prev.filter(u => u.user_id !== userId)
      return [...prev, { user_id: userId, can_edit: false }]
    })
  }

  function setUserEdit(userId: string, canEdit: boolean) {
    setSharedUsers(prev => prev.map(u => (u.user_id === userId ? { ...u, can_edit: canEdit } : u)))
  }

  function toggleRole(role: UserRole) {
    setSharedRoles(prev => {
      const existing = prev.find(r => r.role === role)
      if (existing) return prev.filter(r => r.role !== role)
      return [...prev, { role, can_edit: false }]
    })
  }

  function setRoleEdit(role: UserRole, canEdit: boolean) {
    setSharedRoles(prev => prev.map(r => (r.role === role ? { ...r, can_edit: canEdit } : r)))
  }

  async function handleSave() {
    setSaving(true)
    try {
      await onSave({ owner_id: access.owner_id, shared_users: sharedUsers, shared_roles: sharedRoles })
      onOpenChange(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div>
            <Label htmlFor="search">Search users</Label>
            <Input id="search" placeholder="Name or email" value={query} onChange={e => setQuery(e.target.value)} className="mt-2" />
            <div className="mt-3 max-h-48 overflow-auto space-y-2 pr-1">
              {filteredUsers.map(u => {
                const checked = !!sharedUsers.find(su => su.user_id === u.id)
                return (
                  <div key={u.id} className="flex items-center justify-between gap-3 rounded-md border p-2">
                    <label className="flex items-center gap-2 text-sm">
                      <Checkbox checked={checked} onCheckedChange={() => toggleUser(u.id)} />
                      <span>{u.first_name} {u.last_name} · {u.email}</span>
                    </label>
                    {checked && (
                      <label className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Checkbox checked={!!sharedUsers.find(su => su.user_id === u.id && su.can_edit)} onCheckedChange={v => setUserEdit(u.id, Boolean(v))} />
                        Can edit
                      </label>
                    )}
                  </div>
                )
              })}
              {filteredUsers.length === 0 && <p className="text-sm text-muted-foreground">No users found.</p>}
            </div>
          </div>

          <div>
            <Label>Share with roles</Label>
            <div className="mt-2 grid grid-cols-1 gap-2">
              {availableRoles.map(role => {
                const checked = !!sharedRoles.find(r => r.role === role)
                return (
                  <div key={role} className="flex items-center justify-between gap-3 rounded-md border p-2">
                    <label className="flex items-center gap-2 text-sm">
                      <Checkbox checked={checked} onCheckedChange={() => toggleRole(role)} />
                      <span>{rolesToLabels([role])[0]}</span>
                    </label>
                    {checked && (
                      <label className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Checkbox checked={!!sharedRoles.find(r => r.role === role && r.can_edit)} onCheckedChange={v => setRoleEdit(role, Boolean(v))} />
                        Can edit
                      </label>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <div className="rounded-md border p-3 text-sm">
            <div className="font-medium">Owner</div>
            <div className="text-muted-foreground mt-1 break-all">{access.owner_id}</div>
          </div>
        </div>

        <DialogFooter className="mt-6">
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}


