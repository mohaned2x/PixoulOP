-- Migration: Item-level access lists, notification preferences, and audit helpers

-- 1) Extend roles to include maintenance and staff (keep existing roles)
DO $$ BEGIN
  ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'maintenance';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'staff';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2) Item access tables (generic across entities)
CREATE TABLE IF NOT EXISTS public.item_access (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  item_type TEXT NOT NULL, -- 'task' | 'document' | 'ticket' | 'attendance_day' | 'checklist_run'
  item_id UUID NOT NULL,
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(item_type, item_id)
);

CREATE TABLE IF NOT EXISTS public.item_access_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  access_id UUID NOT NULL REFERENCES public.item_access(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  can_edit BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(access_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.item_access_roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  access_id UUID NOT NULL REFERENCES public.item_access(id) ON DELETE CASCADE,
  role user_role NOT NULL,
  can_edit BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(access_id, role)
);

CREATE INDEX IF NOT EXISTS idx_item_access_item ON public.item_access(item_type, item_id);
CREATE INDEX IF NOT EXISTS idx_item_access_owner ON public.item_access(owner_id);
CREATE INDEX IF NOT EXISTS idx_item_access_users_user ON public.item_access_users(user_id);
CREATE INDEX IF NOT EXISTS idx_item_access_roles_role ON public.item_access_roles(role);

-- 3) Notification preferences per user
CREATE TABLE IF NOT EXISTS public.notification_preferences (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  email_task_assigned BOOLEAN DEFAULT true,
  email_ticket_assigned BOOLEAN DEFAULT true,
  email_item_comment BOOLEAN DEFAULT true,
  email_checklist_created BOOLEAN DEFAULT true,
  email_attendance_cleared BOOLEAN DEFAULT true,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TRIGGER update_notification_prefs_updated_at
  BEFORE UPDATE ON public.notification_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 4) RLS for new tables
ALTER TABLE public.item_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.item_access_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.item_access_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

-- Owners and admins can manage access rows
CREATE POLICY IF NOT EXISTS "access_owner_admin_select" ON public.item_access FOR SELECT USING (
  owner_id = auth.uid() OR get_user_role(auth.uid()) = 'admin'
);
CREATE POLICY IF NOT EXISTS "access_owner_admin_all" ON public.item_access FOR ALL USING (
  owner_id = auth.uid() OR get_user_role(auth.uid()) = 'admin'
) WITH CHECK (
  owner_id = auth.uid() OR get_user_role(auth.uid()) = 'admin'
);

CREATE POLICY IF NOT EXISTS "access_users_owner_admin_all" ON public.item_access_users FOR ALL USING (
  EXISTS (SELECT 1 FROM public.item_access a WHERE a.id = access_id AND (a.owner_id = auth.uid() OR get_user_role(auth.uid()) = 'admin'))
) WITH CHECK (
  EXISTS (SELECT 1 FROM public.item_access a WHERE a.id = access_id AND (a.owner_id = auth.uid() OR get_user_role(auth.uid()) = 'admin'))
);

CREATE POLICY IF NOT EXISTS "access_roles_owner_admin_all" ON public.item_access_roles FOR ALL USING (
  EXISTS (SELECT 1 FROM public.item_access a WHERE a.id = access_id AND (a.owner_id = auth.uid() OR get_user_role(auth.uid()) = 'admin'))
) WITH CHECK (
  EXISTS (SELECT 1 FROM public.item_access a WHERE a.id = access_id AND (a.owner_id = auth.uid() OR get_user_role(auth.uid()) = 'admin'))
);

CREATE POLICY IF NOT EXISTS "notif_prefs_self_admin_select" ON public.notification_preferences FOR SELECT USING (
  user_id = auth.uid() OR get_user_role(auth.uid()) = 'admin'
);
CREATE POLICY IF NOT EXISTS "notif_prefs_self_admin_all" ON public.notification_preferences FOR ALL USING (
  user_id = auth.uid() OR get_user_role(auth.uid()) = 'admin'
) WITH CHECK (
  user_id = auth.uid() OR get_user_role(auth.uid()) = 'admin'
);

-- 5) Audit helpers for documents and tasks (create simple triggers to log insert/delete)
CREATE OR REPLACE FUNCTION public.audit_task_changes()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM public.log_activity(auth.uid(), 'task_created', 'task', NEW.id, jsonb_build_object('title', NEW.title));
  ELSIF TG_OP = 'DELETE' THEN
    PERFORM public.log_activity(auth.uid(), 'task_deleted', 'task', OLD.id, jsonb_build_object('title', OLD.title));
  END IF;
  RETURN COALESCE(NEW, OLD);
END;$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS audit_task_changes_trigger_ins ON public.tasks;
CREATE TRIGGER audit_task_changes_trigger_ins
  AFTER INSERT ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.audit_task_changes();

DROP TRIGGER IF EXISTS audit_task_changes_trigger_del ON public.tasks;
CREATE TRIGGER audit_task_changes_trigger_del
  AFTER DELETE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.audit_task_changes();

CREATE OR REPLACE FUNCTION public.audit_document_changes()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM public.log_activity(auth.uid(), 'document_uploaded', 'document', NEW.id, jsonb_build_object('name', NEW.name));
  ELSIF TG_OP = 'DELETE' THEN
    PERFORM public.log_activity(auth.uid(), 'document_deleted', 'document', OLD.id, jsonb_build_object('name', OLD.name));
  END IF;
  RETURN COALESCE(NEW, OLD);
END;$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS audit_document_changes_trigger_ins ON public.documents;
CREATE TRIGGER audit_document_changes_trigger_ins
  AFTER INSERT ON public.documents
  FOR EACH ROW EXECUTE FUNCTION public.audit_document_changes();

DROP TRIGGER IF EXISTS audit_document_changes_trigger_del ON public.documents;
CREATE TRIGGER audit_document_changes_trigger_del
  AFTER DELETE ON public.documents
  FOR EACH ROW EXECUTE FUNCTION public.audit_document_changes();


