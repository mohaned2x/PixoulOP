import { createClient as createSupabaseClient } from "@/lib/supabase/client"
import type { AccessControl, AccessEntryRole, AccessEntryUser, ItemType } from "@/lib/types"

type SupabaseClient = ReturnType<typeof createSupabaseClient>

// Load AccessControl for a given item. Returns minimal default if none.
export async function getItemAccess(
  supabase: SupabaseClient,
  itemType: ItemType,
  itemId: string,
): Promise<AccessControl> {
  // Find the access record
  const { data: accessRow } = await supabase
    .from("item_access")
    .select("id, owner_id")
    .eq("item_type", itemType)
    .eq("item_id", itemId)
    .single()

  if (!accessRow) {
    return { owner_id: "", shared_users: [], shared_roles: [] }
  }

  const accessId = accessRow.id as string

  const [{ data: users }, { data: roles }] = await Promise.all([
    supabase.from("item_access_users").select("user_id, can_edit").eq("access_id", accessId),
    supabase.from("item_access_roles").select("role, can_edit").eq("access_id", accessId),
  ])

  return {
    owner_id: accessRow.owner_id as string,
    shared_users: (users || []) as AccessEntryUser[],
    shared_roles: (roles || []) as AccessEntryRole[],
  }
}

// Upsert access settings for an item. Creates container row if missing, then replaces user/role lists transactionally.
export async function setItemAccess(
  supabase: SupabaseClient,
  itemType: ItemType,
  itemId: string,
  access: AccessControl,
): Promise<void> {
  // Ensure an item_access row exists
  let { data: existing } = await supabase
    .from("item_access")
    .select("id")
    .eq("item_type", itemType)
    .eq("item_id", itemId)
    .single()

  if (!existing) {
    const { data: created, error: insertErr } = await supabase
      .from("item_access")
      .insert([{ item_type: itemType, item_id: itemId, owner_id: access.owner_id }])
      .select("id")
      .single()
    if (insertErr) throw insertErr
    existing = created
  } else {
    // Update owner if changed
    await supabase
      .from("item_access")
      .update({ owner_id: access.owner_id })
      .eq("id", existing.id)
  }

  const accessId = existing.id as string

  // Replace users and roles lists by deleting then inserting current selections
  await supabase.from("item_access_users").delete().eq("access_id", accessId)
  await supabase.from("item_access_roles").delete().eq("access_id", accessId)

  if (access.shared_users?.length) {
    await supabase.from("item_access_users").insert(
      access.shared_users.map(u => ({ access_id: accessId, user_id: u.user_id, can_edit: !!u.can_edit }))
    )
  }
  if (access.shared_roles?.length) {
    await supabase.from("item_access_roles").insert(
      access.shared_roles.map(r => ({ access_id: accessId, role: r.role, can_edit: !!r.can_edit }))
    )
  }
}

// Bulk load access for multiple items of a type. Returns a map keyed by itemId.
export async function getAccessMap(
  supabase: SupabaseClient,
  itemType: ItemType,
  itemIds: string[],
): Promise<Record<string, AccessControl>> {
  if (itemIds.length === 0) return {}

  const { data: accessRows } = await supabase
    .from("item_access")
    .select("id, item_id, owner_id")
    .eq("item_type", itemType)
    .in("item_id", itemIds)

  const map: Record<string, AccessControl> = {}
  if (!accessRows || accessRows.length === 0) return map

  const byAccessId = new Map<string, { item_id: string; owner_id: string }>()
  for (const row of accessRows as any[]) {
    byAccessId.set(row.id, { item_id: row.item_id, owner_id: row.owner_id })
  }

  const accessIds = Array.from(byAccessId.keys())

  const [{ data: users }, { data: roles }] = await Promise.all([
    supabase.from("item_access_users").select("access_id, user_id, can_edit").in("access_id", accessIds),
    supabase.from("item_access_roles").select("access_id, role, can_edit").in("access_id", accessIds),
  ])

  const userGroups = new Map<string, AccessEntryUser[]>()
  const roleGroups = new Map<string, AccessEntryRole[]>()
  for (const u of (users || []) as any[]) {
    const arr = userGroups.get(u.access_id) || []
    arr.push({ user_id: u.user_id, can_edit: u.can_edit })
    userGroups.set(u.access_id, arr)
  }
  for (const r of (roles || []) as any[]) {
    const arr = roleGroups.get(r.access_id) || []
    arr.push({ role: r.role, can_edit: r.can_edit })
    roleGroups.set(r.access_id, arr)
  }

  for (const [accessId, meta] of byAccessId.entries()) {
    map[meta.item_id] = {
      owner_id: meta.owner_id,
      shared_users: userGroups.get(accessId) || [],
      shared_roles: roleGroups.get(accessId) || [],
    }
  }

  return map
}

