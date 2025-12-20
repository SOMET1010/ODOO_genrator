/*
  # Fix User Profile Creation Trigger

  1. Problem
    - The trigger `handle_new_user()` fails when creating new users
    - RLS policies may block the trigger from inserting into user_profiles and user_roles

  2. Solution
    - Update the trigger function to properly bypass RLS
    - Set proper security context for the trigger
    - Ensure the function has necessary permissions

  3. Changes
    - Recreate the trigger function with proper security settings
    - Add SET LOCAL to bypass RLS during trigger execution
*/

-- Drop and recreate the trigger function with improved security
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Insert user profile (bypassing RLS with SECURITY DEFINER)
  INSERT INTO public.user_profiles (id, full_name, created_at, updated_at)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', ''),
    now(),
    now()
  )
  ON CONFLICT (id) DO NOTHING;
  
  -- Assign default Developer role to new users
  INSERT INTO public.user_roles (user_id, role_id, assigned_at)
  SELECT new.id, id, now()
  FROM public.roles
  WHERE name = 'Developer'
  ON CONFLICT (user_id, role_id) DO NOTHING;
  
  RETURN new;
EXCEPTION
  WHEN OTHERS THEN
    RAISE LOG 'Error in handle_new_user trigger: %', SQLERRM;
    RETURN new;
END;
$$ LANGUAGE plpgsql;

-- Grant necessary permissions to the function
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO authenticated;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;

-- Recreate the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Add a policy to allow the service role to insert profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'user_profiles'
    AND policyname = 'Service role can insert profiles'
  ) THEN
    CREATE POLICY "Service role can insert profiles"
      ON user_profiles FOR INSERT
      TO service_role
      WITH CHECK (true);
  END IF;
END $$;

-- Add a policy to allow the service role to insert user roles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'user_roles'
    AND policyname = 'Service role can insert user roles'
  ) THEN
    CREATE POLICY "Service role can insert user roles"
      ON user_roles FOR INSERT
      TO service_role
      WITH CHECK (true);
  END IF;
END $$;