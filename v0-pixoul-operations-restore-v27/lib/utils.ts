import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { AccessControl, Profile, Task, MaintenanceTicket, Document as Doc, AttendanceDay, UserRole } from './types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Access control helpers
function isAdmin(profile?: Profile | null) {
  return profile?.role === 'admin'
}

function isOwner(profile: Profile | null | undefined, ownerId?: string) {
  if (!profile || !ownerId) return false
  return profile.id === ownerId
}

function isUserExplicitlyShared(profile: Profile | null | undefined, access?: AccessControl | null) {
  if (!profile || !access) return false
  return access.shared_users?.some(e => e.user_id === profile.id) ?? false
}

function isRoleShared(profile: Profile | null | undefined, access?: AccessControl | null) {
  if (!profile || !access) return false
  return access.shared_roles?.some(r => r.role === profile.role) ?? false
}

export function canViewItem(
  profile: Profile | null | undefined,
  opts:
    | { type: 'task'; item: Pick<Task, 'assigned_to' | 'access'> & { access?: AccessControl | null } }
    | { type: 'ticket'; item: Pick<MaintenanceTicket, 'assignee_id' | 'access'> & { access?: AccessControl | null } }
    | { type: 'document'; item: Pick<Doc, 'access'> & { access?: AccessControl | null } }
    | { type: 'attendance_day'; item: Pick<AttendanceDay, 'access'> & { access: AccessControl } }
    | { type: 'checklist_run'; item: { access?: AccessControl | null } },
) {
  if (!opts) return false
  const access = (opts.item as any).access as AccessControl | undefined | null
  if (isAdmin(profile)) return true
  if (isOwner(profile, access?.owner_id)) return true
  if (isUserExplicitlyShared(profile, access)) return true
  if (isRoleShared(profile, access)) return true

  if (opts.type === 'task') {
    return !!profile && !!opts.item.assigned_to && opts.item.assigned_to === profile.id
  }
  if (opts.type === 'ticket') {
    return !!profile && !!opts.item.assignee_id && opts.item.assignee_id === profile.id
  }
  return false
}

export function canEditItem(
  profile: Profile | null | undefined,
  ownerId?: string,
  access?: AccessControl | null,
) {
  if (isAdmin(profile)) return true
  if (isOwner(profile, ownerId)) return true
  if (profile && access?.shared_users?.some(u => u.user_id === profile.id && u.can_edit)) return true
  if (profile && access?.shared_roles?.some(r => r.can_edit && r.role === profile.role)) return true
  return false
}

export function rolesToLabels(roles: UserRole[]) {
  const labels: Record<UserRole, string> = {
    admin: 'Admin',
    manager: 'Manager',
    maintenance: 'Maintenance',
    staff: 'Staff',
  }
  return roles.map(r => labels[r])
}
