import "server-only";
import { supabaseSecret } from "../env";
import { localStore } from "./local";
import { supabaseStore } from "./supabase";
import type { Store } from "./types";

let cached: Store | undefined;

export function usingLocalStore() {
  return !process.env.NEXT_PUBLIC_SUPABASE_URL;
}

export function store(): Store {
  if (cached) return cached;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
  const key = supabaseSecret();
  if (url) {
    if (!key) throw new Error("SUPABASE_SECRET_KEY is missing. See README.md, step 2.");
    return (cached = supabaseStore(url, key));
  }
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_LOCAL_STORE !== "1") {
    throw new Error("Supabase is not configured. Set the variables from .env.example. See README.md.");
  }
  return (cached = localStore());
}
