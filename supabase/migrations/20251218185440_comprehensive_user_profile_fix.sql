/*
  # Comprehensive User Profile Creation Fix

  1. Problem
    - New users may not get their profile created automatically
    - Trigger might fail silently or not execute properly
    - Email confirmation issues may prevent proper user setup

  2. Solution
    - Improve trigger with better error handling
    - Add manual profile initialization function
    - Add policies to allow users to create their own profiles on first login
    - Ensure all necessary permissions are granted

  3. Changes
    - Enhanced trigger function with detailed logging
    - New `initialize_user_profile()` function for manual setup
    - Additional RLS policies for edge cases
    - Better error handling throughout
*/

-- Enhanced trigger function with better error handling
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  developer_role_id uuid;
BEGIN
  RAISE LOG 'handle_new_user triggered for user: %', new.id;
  
  -- Get developer role ID
  SELECT id INTO developer_role_id FROM public.roles WHERE name = 'Developer' LIMIT 1;
  
  IF developer_role_id IS NULL THEN
    RAISE WARNING 'Developer role not found, creating default roles';
    -- Ensure roles exist
    INSERT INTO public.roles (name, description) 
    VALUES ('Developer', 'Can create and manage Odoo modules')
    ON CONFLICT (name) DO NOTHING
    RETURNING id INTO developer_role_id;
  END IF;
  
  -- Insert user profile
  BEGIN
    INSERT INTO public.user_profiles (id, full_name, created_at, updated_at)
    VALUES (
      new.id,
      COALESCE(new.raw_user_meta_data->>'full_name', new.email, ''),
      now(),
      now()
    )
    ON CONFLICT (id) DO UPDATE
    SET full_name = COALESCE(EXCLUDED.full_name, user_profiles.full_name),
        updated_at = now();
    
    RAISE LOG 'User profile created/updated for user: %', new.id;
  EXCEPTION
    WHEN OTHERS THEN
      RAISE WARNING 'Failed to create user profile: %', SQLERRM;
  END;
  
  -- Assign default Developer role
  IF developer_role_id IS NOT NULL THEN
    BEGIN
      INSERT INTO public.user_roles (user_id, role_id, assigned_at)
      VALUES (new.id, developer_role_id, now())
      ON CONFLICT (user_id, role_id) DO NOTHING;
      
      RAISE LOG 'Developer role assigned to user: %', new.id;
    EXCEPTION
      WHEN OTHERS THEN
        RAISE WARNING 'Failed to assign role: %', SQLERRM;
    END;
  END IF;
  
  RETURN new;
END;
$$ LANGUAGE plpgsql;

-- Function for manual profile initialization (can be called from frontend)
CREATE OR REPLACE FUNCTION public.initialize_user_profile()
RETURNS jsonb
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_user_id uuid;
  developer_role_id uuid;
  profile_exists boolean;
  result jsonb;
BEGIN
  current_user_id := auth.uid();
  
  IF current_user_id IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Not authenticated'
    );
  END IF;
  
  -- Check if profile already exists
  SELECT EXISTS(SELECT 1 FROM public.user_profiles WHERE id = current_user_id) INTO profile_exists;
  
  IF NOT profile_exists THEN
    -- Create profile
    INSERT INTO public.user_profiles (id, full_name, created_at, updated_at)
    VALUES (
      current_user_id,
      COALESCE(
        (SELECT raw_user_meta_data->>'full_name' FROM auth.users WHERE id = current_user_id),
        (SELECT email FROM auth.users WHERE id = current_user_id),
        ''
      ),
      now(),
      now()
    )
    ON CONFLICT (id) DO NOTHING;
  END IF;
  
  -- Get developer role
  SELECT id INTO developer_role_id FROM public.roles WHERE name = 'Developer' LIMIT 1;
  
  -- Assign role if not already assigned
  IF developer_role_id IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role_id, assigned_at)
    VALUES (current_user_id, developer_role_id, now())
    ON CONFLICT (user_id, role_id) DO NOTHING;
  END IF;
  
  RETURN jsonb_build_object(
    'success', true,
    'profile_created', NOT profile_exists,
    'user_id', current_user_id
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM
    );
END;
$$ LANGUAGE plpgsql;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO postgres, authenticated, anon, service_role;
GRANT EXECUTE ON FUNCTION public.initialize_user_profile() TO authenticated;

-- Recreate trigger to ensure it's properly set up
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Ensure service_role policies exist (these allow the trigger to work)
DROP POLICY IF EXISTS "Service role can insert profiles" ON user_profiles;
CREATE POLICY "Service role can insert profiles"
  ON user_profiles FOR INSERT
  TO service_role
  WITH CHECK (true);

DROP POLICY IF EXISTS "Service role can update profiles" ON user_profiles;
CREATE POLICY "Service role can update profiles"
  ON user_profiles FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Service role can insert user roles" ON user_roles;
CREATE POLICY "Service role can insert user roles"
  ON user_roles FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Allow anon users to initialize their profile (for edge cases)
DROP POLICY IF EXISTS "Allow profile self-initialization" ON user_profiles;
CREATE POLICY "Allow profile self-initialization"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Ensure existing users have profiles (run once)
DO $$
DECLARE
  auth_user RECORD;
  developer_role_id uuid;
BEGIN
  -- Get developer role
  SELECT id INTO developer_role_id FROM public.roles WHERE name = 'Developer' LIMIT 1;
  
  -- Create profiles for existing users who don't have one
  FOR auth_user IN 
    SELECT au.id, au.email, au.raw_user_meta_data
    FROM auth.users au
    LEFT JOIN public.user_profiles up ON up.id = au.id
    WHERE up.id IS NULL
  LOOP
    BEGIN
      INSERT INTO public.user_profiles (id, full_name, created_at, updated_at)
      VALUES (
        auth_user.id,
        COALESCE(auth_user.raw_user_meta_data->>'full_name', auth_user.email, ''),
        now(),
        now()
      )
      ON CONFLICT (id) DO NOTHING;
      
      -- Assign role
      IF developer_role_id IS NOT NULL THEN
        INSERT INTO public.user_roles (user_id, role_id, assigned_at)
        VALUES (auth_user.id, developer_role_id, now())
        ON CONFLICT (user_id, role_id) DO NOTHING;
      END IF;
      
      RAISE LOG 'Created profile for existing user: %', auth_user.id;
    EXCEPTION
      WHEN OTHERS THEN
        RAISE WARNING 'Failed to create profile for user %: %', auth_user.id, SQLERRM;
    END;
  END LOOP;
END $$;