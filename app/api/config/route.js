// Public Supabase settings for the browser app (the publishable key is safe to expose; access is
// limited by the database functions). Never put the secret key here.
export const dynamic = 'force-dynamic';
export function GET() {
  return Response.json(
    { url: process.env.NEXT_PUBLIC_SUPABASE_URL || null, key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || null, vapid: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || null },
    { headers: { 'cache-control': 'no-store' } }
  );
}
