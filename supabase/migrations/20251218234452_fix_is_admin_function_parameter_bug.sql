/*
  # Fix is_admin Function Parameter Bug

  1. Problem
    - The `is_admin()` function was using `$1` placeholder instead of the parameter name
    - This caused a conflict with the column name `user_roles.user_id`
    - Function was returning false even when user had Admin role

  2. Solution
    - Update function to use explicit parameter qualification: `is_admin.user_id`
    - This eliminates ambiguity between parameter and column names

  3. Changes
    - Recreate `is_admin()` function with proper parameter reference
*/

-- Fix the is_admin function to use qualified parameter name
CREATE OR REPLACE FUNCTION is_admin(user_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM user_roles ur
    JOIN roles r ON ur.role_id = r.id
    WHERE ur.user_id = is_admin.user_id AND r.name = 'Admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
