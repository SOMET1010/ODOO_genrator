/*
  # User Management Helper Functions

  1. New Functions
    - `get_all_users_with_roles()` - Returns all users with their profiles and assigned roles
      - Returns: email, full_name, created_at, and array of roles for each user
      - Only accessible to admin users

  2. Security
    - Function is SECURITY DEFINER to access auth.users table
    - Internal check ensures only admins can call this function
*/

-- Function to get all users with their roles
CREATE OR REPLACE FUNCTION get_all_users_with_roles()
RETURNS TABLE(
  id uuid,
  email text,
  full_name text,
  created_at timestamptz,
  roles jsonb
) AS $$
BEGIN
  -- Check if caller is admin
  IF NOT is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Only administrators can view all users';
  END IF;

  RETURN QUERY
  SELECT 
    up.id,
    au.email::text,
    up.full_name,
    up.created_at,
    COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'id', r.id,
          'name', r.name,
          'description', r.description
        )
      ) FILTER (WHERE r.id IS NOT NULL),
      '[]'::jsonb
    ) as roles
  FROM user_profiles up
  JOIN auth.users au ON au.id = up.id
  LEFT JOIN user_roles ur ON ur.user_id = up.id
  LEFT JOIN roles r ON r.id = ur.role_id
  GROUP BY up.id, au.email, up.full_name, up.created_at
  ORDER BY up.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;