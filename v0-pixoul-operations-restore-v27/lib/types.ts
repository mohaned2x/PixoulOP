// TypeScript types for Ops HQ application

export type UserRole = "admin" | "manager" | "maintenance" | "staff"
export type ProjectStatus = "planning" | "active" | "on_hold" | "completed" | "cancelled"
export type TaskPriority = "low" | "medium" | "high" | "urgent"
export type TaskStatus = "todo" | "in_progress" | "review" | "completed"
export type AttendanceStatus = "present" | "absent" | "late" | "half_day" | "sick" | "vacation"
export type AssetStatus = "available" | "in_use" | "maintenance" | "retired"

export interface Profile {
  id: string
  email: string
  first_name?: string
  last_name?: string
  role: UserRole
  department?: string
  position?: string
  phone?: string
  avatar_url?: string
  hire_date?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

// Access control model (per-item sharing)
export type ItemType =
  | "task"
  | "document"
  | "ticket"
  | "attendance_day"
  | "checklist_run"

export interface AccessEntryUser {
  user_id: string
  can_edit?: boolean
}

export interface AccessEntryRole {
  role: UserRole
  can_edit?: boolean
}

export interface AccessControl {
  owner_id: string
  shared_users: AccessEntryUser[]
  shared_roles: AccessEntryRole[]
}

export interface Project {
  id: string
  name: string
  description?: string
  status: ProjectStatus
  priority: TaskPriority
  start_date?: string
  end_date?: string
  budget?: number
  manager_id?: string
  client_name?: string
  created_by?: string
  created_at: string
  updated_at: string
  manager?: Profile
}

export interface Task {
  id: string
  title: string
  description?: string
  status: TaskStatus
  priority: TaskPriority
  project_id?: string
  assigned_to?: string
  created_by?: string
  due_date?: string
  estimated_hours?: number
  actual_hours?: number
  completed_at?: string
  created_at: string
  updated_at: string
  project?: Project
  assignee?: Profile
  creator?: Profile
  access?: AccessControl
}

export interface Checklist {
  id: string
  name: string
  description?: string
  category?: string
  is_template: boolean
  created_by?: string
  created_at: string
  updated_at: string
  creator?: Profile
  items?: ChecklistItem[]
}

export interface ChecklistItem {
  id: string
  checklist_id: string
  title: string
  description?: string
  is_required: boolean
  order_index: number
  created_at: string
}

export interface ChecklistInstance {
  id: string
  checklist_id: string
  project_id?: string
  task_id?: string
  assigned_to?: string
  completed_by?: string
  completed_at?: string
  created_at: string
  checklist?: Checklist
  project?: Project
  task?: Task
  assignee?: Profile
}

export interface Attendance {
  id: string
  user_id: string
  date: string
  status: AttendanceStatus
  check_in_time?: string
  check_out_time?: string
  break_duration: number
  notes?: string
  approved_by?: string
  created_at: string
  updated_at: string
  user?: Profile
}

// Daily attendance sheet (day-level visibility & sharing)
export interface AttendanceDay {
  id: string
  date: string
  created_by: string
  created_at: string
  access: AccessControl
}

export interface Asset {
  id: string
  name: string
  description?: string
  category?: string
  serial_number?: string
  purchase_date?: string
  purchase_price?: number
  current_value?: number
  status: AssetStatus
  location?: string
  assigned_to?: string
  created_by?: string
  created_at: string
  updated_at: string
  assignee?: Profile
}

export interface FormField {
  name: string
  type: "text" | "textarea" | "number" | "date" | "time" | "select" | "checkbox"
  label: string
  required: boolean
  options?: string[]
}

export interface Form {
  id: string
  name: string
  description?: string
  category?: string
  fields: FormField[]
  is_active: boolean
  created_by?: string
  created_at: string
  updated_at: string
}

export interface FormSubmission {
  id: string
  form_id: string
  submitted_by?: string
  data: Record<string, any>
  project_id?: string
  task_id?: string
  submitted_at: string
  form?: Form
  submitter?: Profile
}

export interface Document {
  id: string
  name: string
  file_path: string
  file_size?: number
  mime_type?: string
  project_id?: string
  task_id?: string
  uploaded_by?: string
  is_public: boolean
  created_at: string
  project?: Project
  task?: Task
  uploader?: Profile
  access?: AccessControl
}

// Maintenance domain
export interface Machine {
  id: string
  name: string
  location?: string
  created_at: string
}

export type TicketStatus = "open" | "in_progress" | "blocked" | "resolved" | "closed"

export interface MaintenanceTicket {
  id: string
  machine_id?: string
  title: string
  description?: string
  status: TicketStatus
  assignee_id?: string
  created_by: string
  created_at: string
  updated_at: string
  access: AccessControl
}

export interface ActivityLog {
  id: string
  user_id?: string
  action: string
  entity_type: string
  entity_id: string
  details?: Record<string, any>
  created_at: string
  user?: Profile
}

export interface Notification {
  id: string
  user_id?: string
  title: string
  message: string
  type: "info" | "warning" | "error" | "success"
  is_read: boolean
  entity_type?: string
  entity_id?: string
  created_at: string
}

export interface NotificationPreferences {
  user_id: string
  email_task_assigned: boolean
  email_ticket_assigned: boolean
  email_item_comment: boolean
  email_checklist_created: boolean
  email_attendance_cleared: boolean
}

// Dashboard data types
export interface ProjectProgress {
  total_tasks: number
  completed_tasks: number
  progress_percentage: number
}

export interface UserWorkload {
  active_tasks: number
  overdue_tasks: number
  completed_this_week: number
}

export interface DashboardStats {
  total_projects: number
  active_projects: number
  total_tasks: number
  completed_tasks: number
  team_members: number
  recent_activity: ActivityLog[]
}
