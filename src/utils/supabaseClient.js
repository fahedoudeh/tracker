import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://ahgavcwhryddugwjtwcd.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFoZ2F2Y3docnlkZHVnd2p0d2NkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2OTMxNzUsImV4cCI6MjA3OTI2OTE3NX0.S6RvRPtWhdm4Ty-o7_HN8ULAzawjzuxmfqmbkQIhNDQ";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
