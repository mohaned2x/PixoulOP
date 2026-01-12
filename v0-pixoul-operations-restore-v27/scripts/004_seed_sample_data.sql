-- Sample data for Ops HQ development and testing
-- This creates realistic sample data for development

-- Insert sample admin user (this will be created when first user signs up)
-- The trigger will handle profile creation

-- Insert sample projects
INSERT INTO public.projects (id, name, description, status, priority, start_date, end_date, budget, client_name) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', 'Website Redesign', 'Complete redesign of company website with modern UI/UX', 'active', 'high', '2024-01-15', '2024-03-15', 25000.00, 'TechCorp Inc'),
  ('550e8400-e29b-41d4-a716-446655440002', 'Mobile App Development', 'Native mobile app for iOS and Android platforms', 'planning', 'medium', '2024-02-01', '2024-06-01', 45000.00, 'StartupXYZ'),
  ('550e8400-e29b-41d4-a716-446655440003', 'Database Migration', 'Migrate legacy database to modern cloud infrastructure', 'active', 'urgent', '2024-01-01', '2024-02-28', 15000.00, 'Enterprise Solutions'),
  ('550e8400-e29b-41d4-a716-446655440004', 'Security Audit', 'Comprehensive security audit and penetration testing', 'completed', 'high', '2023-11-01', '2023-12-15', 8000.00, 'SecureBank'),
  ('550e8400-e29b-41d4-a716-446655440005', 'Training Program', 'Employee training program for new software systems', 'on_hold', 'low', '2024-03-01', '2024-04-30', 5000.00, 'Internal');

-- Insert sample checklists
INSERT INTO public.checklists (id, name, description, category, is_template) VALUES
  ('660e8400-e29b-41d4-a716-446655440001', 'Project Kickoff Checklist', 'Standard checklist for starting new projects', 'Project Management', true),
  ('660e8400-e29b-41d4-a716-446655440002', 'Code Review Checklist', 'Checklist for code review process', 'Development', true),
  ('660e8400-e29b-41d4-a716-446655440003', 'Deployment Checklist', 'Pre-deployment verification checklist', 'DevOps', true),
  ('660e8400-e29b-41d4-a716-446655440004', 'Client Onboarding', 'Steps for onboarding new clients', 'Sales', true),
  ('660e8400-e29b-41d4-a716-446655440005', 'Security Review', 'Security checklist for applications', 'Security', true);

-- Insert checklist items
INSERT INTO public.checklist_items (checklist_id, title, description, is_required, order_index) VALUES
  -- Project Kickoff Checklist items
  ('660e8400-e29b-41d4-a716-446655440001', 'Define project scope', 'Clearly define what is included and excluded from the project', true, 1),
  ('660e8400-e29b-41d4-a716-446655440001', 'Identify stakeholders', 'List all project stakeholders and their roles', true, 2),
  ('660e8400-e29b-41d4-a716-446655440001', 'Set up project repository', 'Create version control repository and access permissions', true, 3),
  ('660e8400-e29b-41d4-a716-446655440001', 'Schedule kickoff meeting', 'Organize meeting with all team members', false, 4),
  ('660e8400-e29b-41d4-a716-446655440001', 'Create project timeline', 'Develop detailed project timeline with milestones', true, 5),
  
  -- Code Review Checklist items
  ('660e8400-e29b-41d4-a716-446655440002', 'Check code formatting', 'Ensure code follows established formatting standards', true, 1),
  ('660e8400-e29b-41d4-a716-446655440002', 'Verify functionality', 'Test that code works as expected', true, 2),
  ('660e8400-e29b-41d4-a716-446655440002', 'Review security implications', 'Check for potential security vulnerabilities', true, 3),
  ('660e8400-e29b-41d4-a716-446655440002', 'Validate error handling', 'Ensure proper error handling is implemented', true, 4),
  ('660e8400-e29b-41d4-a716-446655440002', 'Check documentation', 'Verify code is properly documented', false, 5),
  
  -- Deployment Checklist items
  ('660e8400-e29b-41d4-a716-446655440003', 'Run all tests', 'Execute full test suite and verify all tests pass', true, 1),
  ('660e8400-e29b-41d4-a716-446655440003', 'Update environment variables', 'Ensure all environment variables are properly configured', true, 2),
  ('660e8400-e29b-41d4-a716-446655440003', 'Backup current version', 'Create backup of current production version', true, 3),
  ('660e8400-e29b-41d4-a716-446655440003', 'Notify stakeholders', 'Inform relevant parties about upcoming deployment', false, 4),
  ('660e8400-e29b-41d4-a716-446655440003', 'Monitor post-deployment', 'Set up monitoring for post-deployment issues', true, 5);

-- Insert sample assets
INSERT INTO public.assets (id, name, description, category, serial_number, purchase_date, purchase_price, current_value, status, location) VALUES
  ('770e8400-e29b-41d4-a716-446655440001', 'MacBook Pro 16"', 'Development laptop for senior developers', 'Computer', 'MBP-2023-001', '2023-06-15', 2499.00, 2000.00, 'in_use', 'Office - Desk 12'),
  ('770e8400-e29b-41d4-a716-446655440002', 'Dell Monitor 27"', '4K monitor for development workstation', 'Monitor', 'DELL-MON-001', '2023-07-01', 399.00, 350.00, 'in_use', 'Office - Desk 12'),
  ('770e8400-e29b-41d4-a716-446655440003', 'iPhone 14 Pro', 'Company phone for testing mobile apps', 'Mobile Device', 'IPH-14-PRO-001', '2023-09-20', 999.00, 800.00, 'available', 'Storage Room A'),
  ('770e8400-e29b-41d4-a716-446655440004', 'Conference Room Camera', 'HD camera for video conferences', 'AV Equipment', 'CAM-HD-001', '2023-05-10', 299.00, 250.00, 'in_use', 'Conference Room B'),
  ('770e8400-e29b-41d4-a716-446655440005', 'Network Switch', '24-port gigabit network switch', 'Network Equipment', 'SW-24P-001', '2023-04-01', 199.00, 180.00, 'in_use', 'Server Room');

-- Insert sample forms
INSERT INTO public.forms (id, name, description, category, fields, is_active) VALUES
  ('880e8400-e29b-41d4-a716-446655440001', 'Incident Report', 'Form for reporting workplace incidents', 'Safety', 
   '[
     {"name": "incident_date", "type": "date", "label": "Incident Date", "required": true},
     {"name": "incident_time", "type": "time", "label": "Incident Time", "required": true},
     {"name": "location", "type": "text", "label": "Location", "required": true},
     {"name": "description", "type": "textarea", "label": "Description of Incident", "required": true},
     {"name": "witnesses", "type": "text", "label": "Witnesses", "required": false},
     {"name": "injuries", "type": "select", "label": "Any Injuries?", "options": ["None", "Minor", "Major"], "required": true},
     {"name": "immediate_action", "type": "textarea", "label": "Immediate Action Taken", "required": false}
   ]'::jsonb, true),
   
  ('880e8400-e29b-41d4-a716-446655440002', 'Equipment Request', 'Form for requesting new equipment', 'Operations',
   '[
     {"name": "equipment_type", "type": "select", "label": "Equipment Type", "options": ["Computer", "Monitor", "Phone", "Other"], "required": true},
     {"name": "justification", "type": "textarea", "label": "Business Justification", "required": true},
     {"name": "estimated_cost", "type": "number", "label": "Estimated Cost", "required": false},
     {"name": "urgency", "type": "select", "label": "Urgency", "options": ["Low", "Medium", "High", "Urgent"], "required": true},
     {"name": "preferred_vendor", "type": "text", "label": "Preferred Vendor", "required": false}
   ]'::jsonb, true),
   
  ('880e8400-e29b-41d4-a716-446655440003', 'Time Off Request', 'Form for requesting time off', 'HR',
   '[
     {"name": "start_date", "type": "date", "label": "Start Date", "required": true},
     {"name": "end_date", "type": "date", "label": "End Date", "required": true},
     {"name": "type", "type": "select", "label": "Type of Leave", "options": ["Vacation", "Sick", "Personal", "Emergency"], "required": true},
     {"name": "reason", "type": "textarea", "label": "Reason (if applicable)", "required": false},
     {"name": "coverage_arranged", "type": "checkbox", "label": "Work coverage arranged", "required": true}
   ]'::jsonb, true);
