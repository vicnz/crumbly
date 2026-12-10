export {};

    import { Database } from "@database-types";
  import { JwtPayload } from "@supabase/supabase-js";

declare global {

  interface ClaimsObject extends JwtPayload {
    user_role: Database["public"]["Enums"]["app_role"];
    user_metadata?: JwtPayload["user_metadata"];
  }
  
  interface Window {
    BugDrop: {
      open: function;
      close: function;
      hide: function;
      show: function;
      isOpen: function;
      isButtonVisible: function;
      setTheme: function;
      registerVariant: function;
      registerFlow: function;
    };
  }
}

export type TypedFormData<T extends Record<string, string | Blob>> =
  FormData & {
    get<K extends keyof T & string>(name: K): T[K] | null;
    set<K extends keyof T & string>(name: K, value: T[K]): void;
    append<K extends keyof T & string>(name: K, value: T[K]): void;
  };
