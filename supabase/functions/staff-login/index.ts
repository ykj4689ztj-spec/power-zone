import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigin = "https://ykj4689ztj-spec.github.io";
const corsHeaders = {
  "Access-Control-Allow-Origin": allowedOrigin,
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store, private" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "طريقة الطلب غير مدعومة." });
  const origin = req.headers.get("origin");
  if (origin && origin !== allowedOrigin) return json(403, { error: "المصدر غير مسموح." });

  const projectUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!projectUrl || !anonKey || !serviceRoleKey) return json(500, { error: "إعدادات الخدمة غير مكتملة." });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "بيانات تسجيل الدخول غير صالحة." });
  }
  const username = String(body.username ?? "").trim().toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  if (!/^[a-z0-9][a-z0-9_-]{2,31}$/.test(username) || password.length < 1 || password.length > 128) {
    return json(401, { error: "اسم المستخدم أو كلمة المرور غير صحيحة." });
  }

  const admin = createClient(projectUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: account, error: lookupError } = await admin
    .from("powerzone_staff_accounts")
    .select("auth_email,active")
    .eq("username", username)
    .limit(1)
    .maybeSingle();
  if (lookupError || !account || account.active !== true) {
    return json(401, { error: "اسم المستخدم أو كلمة المرور غير صحيحة." });
  }

  const authClient = createClient(projectUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await authClient.auth.signInWithPassword({ email: account.auth_email, password });
  if (error || !data.session) return json(401, { error: "اسم المستخدم أو كلمة المرور غير صحيحة." });
  return json(200, { session: data.session });
});
