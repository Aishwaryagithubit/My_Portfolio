export const SUPABASE_URL: string = import.meta.env.VITE_SUPABASE_URL || '';
export const SUPABASE_ANON_KEY: string = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
/** When false the site runs from the built-in starter content (src/lib/seed.ts). */
export const hasSupabase = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
export const BUCKET = 'media';
/** Web3Forms access key: contact form messages go to the email it was created with. Safe to be public. */
export const WEB3FORMS_KEY: string = '041bbc57-74ee-424d-8568-54fbbbfb1419';
