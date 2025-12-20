/*
  # Fix get_all_users_with_roles Function

  Fix the function to correctly retrieve user email from auth.users instead of user_profiles.

  ## Changes
  - Drop and recreate the `get_all_users_with_roles` function
  - Join with `auth.users` to get the email field
  - Properly return all user data with roles
*/

-- Drop the existing function
DROP FUNCTION IF EXISTS get_all_users_with_roles();

-- Recreate the function with correct schema
CREATE OR REPLACE FUNCTION get_all_users_with_roles()
RETURNS TABLE (
  id uuid,
  email text,
  full_name text,
  avatar_url text,
  roles jsonb,
  created_at timestamptz
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    up.id,
    au.email,
    up.full_name,
    up.avatar_url,
    COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'id', r.id,
          'name', r.name,
          'description', r.description
        )
      ) FILTER (WHERE r.id IS NOT NULL),
      '[]'::jsonb
    ) as roles,
    up.created_at
  FROM public.user_profiles up
  INNER JOIN auth.users au ON up.id = au.id
  LEFT JOIN public.user_roles ur ON up.id = ur.user_id
  LEFT JOIN public.roles r ON ur.role_id = r.id
  GROUP BY up.id, au.email, up.full_name, up.avatar_url, up.created_at
  ORDER BY up.created_at DESC;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION get_all_users_with_roles() TO authenticated;
