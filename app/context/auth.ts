import { createContext } from "react-router";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@database-types";

export type AppRole = Database["public"]["Enums"]["app_role"] | null;
export interface AuthUser {
    id: string,
    email: string,
    username: string,
    role: AppRole
}
export const supabaseContext = createContext<SupabaseClient<Database>>();

export const authContext = createContext<AuthUser | null>(null);
