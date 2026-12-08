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
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function normalizeUsername(value: unknown) {
  return String(value ?? "").trim().toLowerCase();
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "طريقة الطلب غير مدعومة." });

  const origin = req.headers.get("origin");
  if (origin && origin !== allowedOrigin) return json(403, { error: "المصدر غير مسموح." });

  const projectUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const authorization = req.headers.get("authorization");
  if (!projectUrl || !anonKey || !serviceRoleKey || !authorization) {
    return json(500, { error: "إعدادات الخدمة غير مكتملة." });
  }

  const caller = createClient(projectUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: callerData, error: callerError } = await caller.auth.getUser();
  if (callerError || !callerData.user) return json(401, { error: "سجّل الدخول بحساب المسؤول أولًا." });
  const { data: isAdmin, error: roleError } = await caller.rpc("is_powerzone_admin");
  if (roleError || isAdmin !== true) return json(403, { error: "إدارة حسابات العاملين متاحة للمسؤول فقط." });

  const admin = createClient(projectUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "بيانات الطلب غير صالحة." });
  }

  const action = String(body.action ?? "");
  if (action === "list") {
    const { data, error } = await admin
      .from("powerzone_staff_accounts")
      .select("id,username,active,created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) return json(500, { error: "تعذر تحميل حسابات العاملين." });
    return json(200, { accounts: data ?? [] });
  }

  if (action === "create") {
    const username = normalizeUsername(body.username);
    const password = typeof body.password === "string" ? body.password : "";
    if (!/^[a-z0-9][a-z0-9_-]{2,31}$/.test(username)) {
      return json(400, { error: "اسم المستخدم يجب أن يكون من 3 إلى 32 حرفًا إنجليزيًا صغيرًا أو رقمًا أو _ أو -." });
    }
    if (password.length < 12 || password.length > 128) {
      return json(400, { error: "كلمة المرور يجب أن تكون من 12 إلى 128 حرفًا." });
    }

    const email = `pz${crypto.randomUUID()}@staff.powerzone.invalid`;
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { account_type: "powerzone_staff", username },
    });
    if (createError || !created.user) {
      return json(409, { error: "تعذر إنشاء الحساب. ربما اسم المستخدم مستخدم بالفعل." });
    }

    const { error: insertError } = await admin.from("powerzone_staff_accounts").insert({
      auth_user_id: created.user.id,
      username,
      auth_email: email,
      active: true,
      created_by: callerData.user.id,
    });
    if (insertError) {
      await admin.auth.admin.deleteUser(created.user.id);
      return json(409, { error: "تعذر حفظ حساب العامل. راجع اسم المستخدم وحاول مرة أخرى." });
    }
    return json(201, { account: { id: created.user.id, username, active: true } });
  }

  if (action === "set-active") {
    const id = String(body.id ?? "");
    const active = body.active === true;
    if (!/^[0-9a-f-]{36}$/i.test(id)) return json(400, { error: "معرّف الحساب غير صالح." });
    const { data, error } = await admin
      .from("powerzone_staff_accounts")
      .update({ active })
      .eq("id", id)
      .select("id,username,active")
      .maybeSingle();
    if (error || !data) return json(404, { error: "لم يتم العثور على حساب العامل." });
    return json(200, { account: data });
  }

  if (action === "set-password") {
    const id = String(body.id ?? "");
    const password = typeof body.password === "string" ? body.password : "";
    if (!/^[0-9a-f-]{36}$/i.test(id)) return json(400, { error: "معرّف الحساب غير صالح." });
    if (password.length < 12 || password.length > 128) {
      return json(400, { error: "كلمة المرور يجب أن تكون من 12 إلى 128 حرفًا." });
    }
    const { data: account, error: findError } = await admin
      .from("powerzone_staff_accounts")
      .select("auth_user_id")
      .eq("id", id)
      .limit(1)
      .maybeSingle();
    if (findError || !account) return json(404, { error: "لم يتم العثور على حساب العامل." });
    const { error } = await admin.auth.admin.updateUserById(account.auth_user_id, { password });
    if (error) return json(500, { error: "تعذر تغيير كلمة مرور العامل." });
    return json(200, { success: true });
  }

  return json(400, { error: "الإجراء المطلوب غير معروف." });
});
