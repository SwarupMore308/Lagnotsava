import "server-only";

/** Supabase's secret key. The second name is the older key, which Supabase is retiring. */
export const supabaseSecret = () => process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
