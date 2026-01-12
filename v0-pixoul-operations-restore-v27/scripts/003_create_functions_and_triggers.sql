-- Functions and Triggers for Ops HQ
-- This adds business logic and automation to the database

-- Function to create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, first_name, last_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'first_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'last_name', '')
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN NEW;
END;
$$;

-- Trigger to create profile on user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Function to log activity
CREATE OR REPLACE FUNCTION public.log_activity(
  p_user_id UUID,
  p_action TEXT,
  p_entity_type TEXT,
  p_entity_id UUID,
  p_details JSONB DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.activity_logs (user_id, action, entity_type, entity_id, details)
  VALUES (p_user_id, p_action, p_entity_type, p_entity_id, p_details);
END;
$$;

-- Function to create notification
CREATE OR REPLACE FUNCTION public.create_notification(
  p_user_id UUID,
  p_title TEXT,
  p_message TEXT,
  p_type TEXT DEFAULT 'info',
  p_entity_type TEXT DEFAULT NULL,
  p_entity_id UUID DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, title, message, type, entity_type, entity_id)
  VALUES (p_user_id, p_title, p_message, p_type, p_entity_type, p_entity_id);
END;
$$;

-- Function to get project progress
CREATE OR REPLACE FUNCTION public.get_project_progress(project_id UUID)
RETURNS TABLE (
  total_tasks INTEGER,
  completed_tasks INTEGER,
  progress_percentage DECIMAL
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*)::INTEGER as total_tasks,
    COUNT(CASE WHEN status = 'completed' THEN 1 END)::INTEGER as completed_tasks,
    CASE 
      WHEN COUNT(*) = 0 THEN 0::DECIMAL
      ELSE ROUND((COUNT(CASE WHEN status = 'completed' THEN 1 END)::DECIMAL / COUNT(*)::DECIMAL) * 100, 2)
    END as progress_percentage
  FROM public.tasks
  WHERE tasks.project_id = get_project_progress.project_id;
END;
$$;

-- Function to get user workload
CREATE OR REPLACE FUNCTION public.get_user_workload(user_id UUID)
RETURNS TABLE (
  active_tasks INTEGER,
  overdue_tasks INTEGER,
  completed_this_week INTEGER
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(CASE WHEN status IN ('todo', 'in_progress') THEN 1 END)::INTEGER as active_tasks,
    COUNT(CASE WHEN status IN ('todo', 'in_progress') AND due_date < NOW() THEN 1 END)::INTEGER as overdue_tasks,
    COUNT(CASE WHEN status = 'completed' AND completed_at >= DATE_TRUNC('week', NOW()) THEN 1 END)::INTEGER as completed_this_week
  FROM public.tasks
  WHERE assigned_to = get_user_workload.user_id;
END;
$$;

-- Trigger function for task status changes
CREATE OR REPLACE FUNCTION public.handle_task_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  -- Log the status change
  PERFORM public.log_activity(
    auth.uid(),
    'task_status_changed',
    'task',
    NEW.id,
    jsonb_build_object(
      'old_status', OLD.status,
      'new_status', NEW.status,
      'task_title', NEW.title
    )
  );
  
  -- Set completed_at when task is completed
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    NEW.completed_at = NOW();
    
    -- Notify task creator if different from assignee
    IF NEW.created_by != NEW.assigned_to AND NEW.created_by IS NOT NULL THEN
      PERFORM public.create_notification(
        NEW.created_by,
        'Task Completed',
        'Task "' || NEW.title || '" has been completed',
        'success',
        'task',
        NEW.id
      );
    END IF;
  END IF;
  
  -- Clear completed_at if task is reopened
  IF NEW.status != 'completed' AND OLD.status = 'completed' THEN
    NEW.completed_at = NULL;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger for task status changes
DROP TRIGGER IF EXISTS task_status_change_trigger ON public.tasks;
CREATE TRIGGER task_status_change_trigger
  BEFORE UPDATE ON public.tasks
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION public.handle_task_status_change();

-- Trigger function for new task assignments
CREATE OR REPLACE FUNCTION public.handle_task_assignment()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  -- Notify assigned user about new task
  IF NEW.assigned_to IS NOT NULL AND (OLD.assigned_to IS NULL OR OLD.assigned_to != NEW.assigned_to) THEN
    PERFORM public.create_notification(
      NEW.assigned_to,
      'New Task Assigned',
      'You have been assigned task: "' || NEW.title || '"',
      'info',
      'task',
      NEW.id
    );
    
    -- Log the assignment
    PERFORM public.log_activity(
      COALESCE(auth.uid(), NEW.created_by),
      'task_assigned',
      'task',
      NEW.id,
      jsonb_build_object(
        'assigned_to', NEW.assigned_to,
        'task_title', NEW.title
      )
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger for task assignments
DROP TRIGGER IF EXISTS task_assignment_trigger ON public.tasks;
CREATE TRIGGER task_assignment_trigger
  AFTER INSERT OR UPDATE ON public.tasks
  FOR EACH ROW
  WHEN (NEW.assigned_to IS NOT NULL)
  EXECUTE FUNCTION public.handle_task_assignment();
