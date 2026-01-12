-- Row Level Security (RLS) Setup for Ops HQ
-- This ensures data security and proper access control

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checklist_instances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checklist_instance_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.form_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Helper function to get user role
CREATE OR REPLACE FUNCTION get_user_role(user_id UUID)
RETURNS user_role AS $$
BEGIN
  RETURN (SELECT role FROM public.profiles WHERE id = user_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles policies
CREATE POLICY "Users can view all profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can update any profile" ON public.profiles FOR UPDATE USING (get_user_role(auth.uid()) = 'admin');
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Projects policies
CREATE POLICY "Users can view all projects" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Managers and admins can create projects" ON public.projects FOR INSERT WITH CHECK (
  get_user_role(auth.uid()) IN ('admin', 'manager')
);
CREATE POLICY "Project managers and admins can update projects" ON public.projects FOR UPDATE USING (
  manager_id = auth.uid() OR get_user_role(auth.uid()) = 'admin'
);
CREATE POLICY "Admins can delete projects" ON public.projects FOR DELETE USING (
  get_user_role(auth.uid()) = 'admin'
);

-- Tasks policies
CREATE POLICY "Users can view all tasks" ON public.tasks FOR SELECT USING (true);
CREATE POLICY "Users can create tasks" ON public.tasks FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Task assignees, creators, and admins can update tasks" ON public.tasks FOR UPDATE USING (
  assigned_to = auth.uid() OR created_by = auth.uid() OR get_user_role(auth.uid()) IN ('admin', 'manager')
);
CREATE POLICY "Creators and admins can delete tasks" ON public.tasks FOR DELETE USING (
  created_by = auth.uid() OR get_user_role(auth.uid()) = 'admin'
);

-- Checklists policies
CREATE POLICY "Users can view all checklists" ON public.checklists FOR SELECT USING (true);
CREATE POLICY "Users can create checklists" ON public.checklists FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Creators and admins can update checklists" ON public.checklists FOR UPDATE USING (
  created_by = auth.uid() OR get_user_role(auth.uid()) = 'admin'
);
CREATE POLICY "Creators and admins can delete checklists" ON public.checklists FOR DELETE USING (
  created_by = auth.uid() OR get_user_role(auth.uid()) = 'admin'
);

-- Checklist items policies
CREATE POLICY "Users can view checklist items" ON public.checklist_items FOR SELECT USING (true);
CREATE POLICY "Checklist creators and admins can manage items" ON public.checklist_items FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.checklists 
    WHERE id = checklist_id AND (created_by = auth.uid() OR get_user_role(auth.uid()) = 'admin')
  )
);

-- Checklist instances policies
CREATE POLICY "Users can view relevant checklist instances" ON public.checklist_instances FOR SELECT USING (
  assigned_to = auth.uid() OR completed_by = auth.uid() OR get_user_role(auth.uid()) IN ('admin', 'manager')
);
CREATE POLICY "Users can create checklist instances" ON public.checklist_instances FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Assignees and admins can update instances" ON public.checklist_instances FOR UPDATE USING (
  assigned_to = auth.uid() OR get_user_role(auth.uid()) IN ('admin', 'manager')
);

-- Checklist instance items policies
CREATE POLICY "Users can view instance items" ON public.checklist_instance_items FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.checklist_instances 
    WHERE id = instance_id AND (assigned_to = auth.uid() OR get_user_role(auth.uid()) IN ('admin', 'manager'))
  )
);
CREATE POLICY "Users can update assigned instance items" ON public.checklist_instance_items FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.checklist_instances 
    WHERE id = instance_id AND (assigned_to = auth.uid() OR get_user_role(auth.uid()) IN ('admin', 'manager'))
  )
);

-- Attendance policies
CREATE POLICY "Users can view own attendance" ON public.attendance FOR SELECT USING (
  user_id = auth.uid() OR get_user_role(auth.uid()) IN ('admin', 'manager')
);
CREATE POLICY "Users can insert own attendance" ON public.attendance FOR INSERT WITH CHECK (
  user_id = auth.uid() OR get_user_role(auth.uid()) IN ('admin', 'manager')
);
CREATE POLICY "Users can update own attendance" ON public.attendance FOR UPDATE USING (
  user_id = auth.uid() OR get_user_role(auth.uid()) IN ('admin', 'manager')
);

-- Assets policies
CREATE POLICY "Users can view all assets" ON public.assets FOR SELECT USING (true);
CREATE POLICY "Managers and admins can create assets" ON public.assets FOR INSERT WITH CHECK (
  get_user_role(auth.uid()) IN ('admin', 'manager')
);
CREATE POLICY "Managers and admins can update assets" ON public.assets FOR UPDATE USING (
  get_user_role(auth.uid()) IN ('admin', 'manager')
);
CREATE POLICY "Admins can delete assets" ON public.assets FOR DELETE USING (
  get_user_role(auth.uid()) = 'admin'
);

-- Forms policies
CREATE POLICY "Users can view active forms" ON public.forms FOR SELECT USING (is_active = true);
CREATE POLICY "Managers and admins can manage forms" ON public.forms FOR ALL USING (
  get_user_role(auth.uid()) IN ('admin', 'manager')
);

-- Form submissions policies
CREATE POLICY "Users can view own submissions" ON public.form_submissions FOR SELECT USING (
  submitted_by = auth.uid() OR get_user_role(auth.uid()) IN ('admin', 'manager')
);
CREATE POLICY "Users can create form submissions" ON public.form_submissions FOR INSERT WITH CHECK (
  submitted_by = auth.uid()
);

-- Documents policies
CREATE POLICY "Users can view public documents and own uploads" ON public.documents FOR SELECT USING (
  is_public = true OR uploaded_by = auth.uid() OR get_user_role(auth.uid()) IN ('admin', 'manager')
);
CREATE POLICY "Users can upload documents" ON public.documents FOR INSERT WITH CHECK (
  uploaded_by = auth.uid()
);
CREATE POLICY "Uploaders and admins can update documents" ON public.documents FOR UPDATE USING (
  uploaded_by = auth.uid() OR get_user_role(auth.uid()) = 'admin'
);
CREATE POLICY "Uploaders and admins can delete documents" ON public.documents FOR DELETE USING (
  uploaded_by = auth.uid() OR get_user_role(auth.uid()) = 'admin'
);

-- Activity logs policies
CREATE POLICY "Users can view own activity" ON public.activity_logs FOR SELECT USING (
  user_id = auth.uid() OR get_user_role(auth.uid()) IN ('admin', 'manager')
);
CREATE POLICY "System can insert activity logs" ON public.activity_logs FOR INSERT WITH CHECK (true);

-- Notifications policies
CREATE POLICY "Users can view own notifications" ON public.notifications FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "System can create notifications" ON public.notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update own notifications" ON public.notifications FOR UPDATE USING (user_id = auth.uid());
