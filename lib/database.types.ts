// Auto-generate this file from Supabase by running:
//   npx supabase gen types typescript --project-id YOUR_PROJECT_ID > lib/database.types.ts
//
// This is a hand-written stub to unblock development until the Supabase project is created.
// Once the project exists, replace this file with the generated output.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          display_name: string;
          avatar_url: string | null;
          default_servings: number;
          instacart_access_token: string | null;
          instacart_refresh_token: string | null;
          instacart_connected_at: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          display_name: string;
          avatar_url?: string | null;
          default_servings?: number;
          instacart_access_token?: string | null;
          instacart_refresh_token?: string | null;
          instacart_connected_at?: string | null;
          created_at?: string;
        };
        Update: {
          display_name?: string;
          avatar_url?: string | null;
          default_servings?: number;
          instacart_access_token?: string | null;
          instacart_refresh_token?: string | null;
          instacart_connected_at?: string | null;
        };
        Relationships: [];
      };
      recipes: {
        Row: {
          id: string;
          user_id: string;
          dish_name: string;
          cuisine_type: string | null;
          ai_confidence: number | null;
          photo_url: string | null;
          servings: number;
          ingredients: Json;
          steps: Json;
          not_found_on_instacart: string[] | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          dish_name: string;
          cuisine_type?: string | null;
          ai_confidence?: number | null;
          photo_url?: string | null;
          servings?: number;
          ingredients?: Json;
          steps?: Json;
          not_found_on_instacart?: string[] | null;
          created_at?: string;
        };
        Update: {
          dish_name?: string;
          cuisine_type?: string | null;
          ai_confidence?: number | null;
          photo_url?: string | null;
          servings?: number;
          ingredients?: Json;
          steps?: Json;
          not_found_on_instacart?: string[] | null;
        };
        Relationships: [];
      };
      collections: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          created_at?: string;
        };
        Update: {
          name?: string;
        };
        Relationships: [];
      };
      recipe_collections: {
        Row: {
          recipe_id: string;
          collection_id: string;
        };
        Insert: {
          recipe_id: string;
          collection_id: string;
        };
        Update: {
          recipe_id?: string;
          collection_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

// Convenience type aliases
export type UserRow = Database['public']['Tables']['users']['Row'];
export type RecipeRow = Database['public']['Tables']['recipes']['Row'];
export type CollectionRow = Database['public']['Tables']['collections']['Row'];
