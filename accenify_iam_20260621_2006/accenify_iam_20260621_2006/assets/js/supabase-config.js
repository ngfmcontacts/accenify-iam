// =============================================
// ACCENIFY IAM — SUPABASE CONFIGURATION
// =============================================
// 1. Go to https://supabase.com → your project
// 2. Settings → API
// 3. Copy "Project URL" and "anon public" key
// 4. Paste them below and save this file
// =============================================

const SUPABASE_URL  = 'https://YOUR_PROJECT_ID.supabase.co';
const SUPABASE_ANON = 'YOUR_ANON_PUBLIC_KEY_HERE';

// Do NOT use the service_role key here — anon key only.
// Row Level Security handles access control.
