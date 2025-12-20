import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Database {
  public: {
    Tables: {
      projects: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          technical_name: string;
          spec: any;
          custom_files: any | null;
          is_imported: boolean;
          original_zip_url: string | null;
          last_edit_mode: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          technical_name: string;
          spec: any;
          custom_files?: any;
          is_imported?: boolean;
          original_zip_url?: string | null;
          last_edit_mode?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          technical_name?: string;
          spec?: any;
          custom_files?: any;
          is_imported?: boolean;
          original_zip_url?: string | null;
          last_edit_mode?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      project_versions: {
        Row: {
          id: string;
          project_id: string;
          spec: any;
          version_number: number;
          change_description: string | null;
          change_type: string;
          change_summary: any;
          impact_score: number;
          custom_files: any;
          is_automatic: boolean;
          tags: string[];
          notes: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          spec: any;
          version_number: number;
          change_description?: string | null;
          change_type?: string;
          change_summary?: any;
          impact_score?: number;
          custom_files?: any;
          is_automatic?: boolean;
          tags?: string[];
          notes?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          spec?: any;
          version_number?: number;
          change_description?: string | null;
          change_type?: string;
          change_summary?: any;
          impact_score?: number;
          custom_files?: any;
          is_automatic?: boolean;
          tags?: string[];
          notes?: string;
          created_at?: string;
        };
      };
    };
  };
}
